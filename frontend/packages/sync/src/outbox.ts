import { db, type LocalOrderLine } from './db'
import {
  ApiError,
  toDecimal,
  type ApiClient,
  type CashPaymentRequest,
  type CreateOrderRequest,
  type CreatePaymentRequest,
  type MpesaManualPaymentRequest,
} from './contracts'

export interface OrderDraft {
  /** Idempotency key. Generate once per ticket with uuidv4(); reuse on every retry. */
  id: string
  shiftId: string
  lines: LocalOrderLine[]
  subtotal: number
  tax: number
  total: number
}
export type PaymentDraft = { id: string } & (
  | { method: 'cash'; tenderedAmount: number }
  | { method: 'mpesa_manual'; phoneNumber: string; mpesaReceiptCode: string }
)
type PaymentBody = Omit<CashPaymentRequest, 'order_id'> | Omit<MpesaManualPaymentRequest, 'order_id'>

function orderRequest(d: OrderDraft): CreateOrderRequest {
  return {
    shift_id: d.shiftId,
    idempotency_key: d.id,
    items: d.lines.map((l) => ({
      menu_item_id: l.menuItemId,
      quantity: l.qty,
      ...(l.note?.trim() ? { note: l.note.trim() } : {}),
      modifiers: l.modifiers.map((m) => ({ option_id: m.optionId })),
    })),
  }
}

function paymentBody(d: PaymentDraft, amount: number): PaymentBody {
  const base = { amount: toDecimal(amount), idempotency_key: d.id }
  return d.method === 'cash'
    ? { ...base, method: 'cash', tendered_amount: toDecimal(d.tenderedAmount) }
    : { ...base, method: 'mpesa_manual', phone_number: d.phoneNumber, mpesa_receipt_code: d.mpesaReceiptCode }
}

/* Writes are keyed by the idempotency key, so a double-click or a re-submit of
   the same ticket finds the existing row and does nothing. */
async function putOrder(d: OrderDraft) {
  if (await db.orders.get(d.id)) return
  const now = Date.now()
  await db.orders.add({
    id: d.id, shiftId: d.shiftId, number: (await db.orders.count()) + 1, createdAt: now,
    lines: d.lines, subtotal: d.subtotal, tax: d.tax, total: d.total,
    syncStatus: 'queued', paymentStatus: 'unpaid',
  })
  await db.outbox.add({ id: d.id, type: 'order.create', body: orderRequest(d), createdAt: now, attempts: 0, status: 'pending' })
}

async function putPayment(orderId: string, total: number, d: PaymentDraft) {
  if (await db.payments.get(d.id)) return
  const order = await db.orders.get(orderId)
  if (!order) throw new Error('Order not found on this device')
  if (order.paymentStatus !== 'unpaid') return // already has a payment
  const now = Date.now()
  await db.payments.add({
    id: d.id, orderId, method: d.method, amount: total, createdAt: now, status: 'queued',
    ...(d.method === 'cash' ? { tenderedAmount: d.tenderedAmount } : { phoneNumber: d.phoneNumber, mpesaReceiptCode: d.mpesaReceiptCode }),
  })
  // Optimistic: the cashier moves on immediately. The server answer corrects it later.
  await db.orders.update(orderId, { paymentStatus: d.method === 'cash' ? 'paid' : 'pending_verification' })
  await db.outbox.add({ id: d.id, type: 'payment.create', orderId, body: paymentBody(d, total), createdAt: now, attempts: 0, status: 'pending' })
}

/** Save an order (and optionally its payment) locally and queue both. Never touches the network. */
export function submitCheckout(order: OrderDraft, payment?: PaymentDraft) {
  return db.transaction('rw', [db.orders, db.payments, db.outbox], async () => {
    await putOrder(order)
    if (payment) await putPayment(order.id, order.total, payment)
  })
}

/** Take payment for an order that was placed earlier. */
export function submitPayment(orderId: string, total: number, payment: PaymentDraft) {
  return db.transaction('rw', [db.orders, db.payments, db.outbox], () => putPayment(orderId, total, payment))
}

export function retryFailed() {
  return db.outbox.where('status').equals('failed').modify({ status: 'pending', attempts: 0, lastError: undefined })
}

let running: Promise<void> | null = null
/** Send everything pending, oldest first. Safe to call from anywhere: overlapping calls share one run. */
export function flushOutbox(client: ApiClient): Promise<void> {
  running ??= doFlush(client).finally(() => { running = null })
  return running
}

async function doFlush(client: ApiClient) {
  const rows = (await db.outbox.where('status').equals('pending').toArray()).sort(
    (a, b) => a.createdAt - b.createdAt || (a.type === 'order.create' ? -1 : 1),
  )
  for (const row of rows) {
    try {
      if (row.type === 'order.create') {
        const res = await client.createOrder(row.body as CreateOrderRequest)
        await db.transaction('rw', [db.outbox, db.orders], async () => {
          await db.outbox.update(row.id, { status: 'synced', attempts: row.attempts + 1, lastError: undefined })
          await db.orders.update(row.id, { serverId: res.id, syncStatus: 'synced' })
        })
      } else {
        const order = row.orderId ? await db.orders.get(row.orderId) : undefined
        if (!order?.serverId) continue // its order has not reached the server yet
        const body = { ...(row.body as PaymentBody), order_id: order.serverId } as CreatePaymentRequest
        const res = await client.createPayment(body)
        const pending = res.status === 'pending_verification'
        await db.transaction('rw', [db.outbox, db.payments, db.orders], async () => {
          await db.outbox.update(row.id, { status: 'synced', attempts: row.attempts + 1, lastError: undefined })
          await db.payments.update(row.id, { serverId: res.id, status: pending ? 'pending_verification' : 'completed' })
          await db.orders.update(order.id, { paymentStatus: pending ? 'pending_verification' : 'paid' })
        })
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      if (err instanceof ApiError && !err.retryable) {
        // The server refused it for good (bad data). Park it so it stops blocking the queue.
        await db.outbox.update(row.id, { status: 'failed', attempts: row.attempts + 1, lastError: `${err.status}: ${message}` })
        if (row.type === 'order.create') await db.orders.update(row.id, { syncStatus: 'failed' })
        continue
      }
      // Network trouble: keep the row, stop here, try again later with the SAME key.
      await db.outbox.update(row.id, { attempts: row.attempts + 1, lastError: message })
      return
    }
  }
}
