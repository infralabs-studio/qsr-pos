import { db, type Sale, type Shift } from '@pos/sync'
import { toDecimal, totals } from './money'
import { useTicket } from '../store/ticket'

export type PaymentInput =
  | { method: 'cash'; tendered: number }
  | { method: 'mpesa_manual'; phone: string; receipt: string }

/**
 * Turn the open ticket into a queued order + payment, using the Sprint 1 payload contracts.
 * Idempotency: the keys come from the ticket store and are only created once per ticket,
 * and rows are inserted only if their key is not already in the outbox. A double-click or a
 * retry therefore cannot create a second order or payment.
 * The ticket is cleared immediately: the cashier never waits on the network or on Daraja.
 */
export async function checkout(shift: Shift, taxRate: number, input: PaymentInput): Promise<Sale | null> {
  const ticket = useTicket.getState()
  if (ticket.lines.length === 0) return null

  const orderKey = ticket.ensureOrderKey()
  const paymentKey = ticket.ensurePaymentKey(input.method)
  const { lines } = useTicket.getState()
  const t = totals(lines, taxRate)
  const now = Date.now()

  const orderBody = {
    shift_id: shift.id,
    idempotency_key: orderKey,
    items: lines.map((l) => ({
      menu_item_id: l.itemId,
      quantity: l.qty,
      note: l.note ?? '',
      modifiers: l.modifiers.map((m) => ({ option_id: m.optionId })),
    })),
  }
  // order_id is filled in by the outbox flusher once the order has a server id.
  const paymentBody =
    input.method === 'cash'
      ? {
          order_id: null,
          method: 'cash',
          amount: toDecimal(t.total),
          tendered_amount: toDecimal(input.tendered),
          idempotency_key: paymentKey,
        }
      : {
          order_id: null,
          method: 'mpesa_manual',
          amount: toDecimal(t.total),
          phone_number: input.phone,
          mpesa_receipt_code: input.receipt,
          idempotency_key: paymentKey,
        }

  let sale: Sale | undefined
  await db.transaction('rw', db.outbox, db.sales, async () => {
    if (!(await db.outbox.get(orderKey))) {
      await db.outbox.add({ id: orderKey, kind: 'order', path: '/api/pos/orders/', body: orderBody, status: 'pending', attempts: 0, createdAt: now })
    }
    if (!(await db.outbox.get(paymentKey))) {
      await db.outbox.add({ id: paymentKey, kind: 'payment', path: '/api/pos/payments/', body: paymentBody, dependsOn: orderKey, status: 'pending', attempts: 0, createdAt: now + 1 })
    }
    sale = await db.sales.get(orderKey)
    if (!sale) {
      sale = {
        id: orderKey,
        number: (await db.sales.count()) + 1,
        shiftId: shift.id,
        cashier: shift.cashier,
        lines: lines.map((l) => ({
          itemId: l.itemId,
          categoryId: l.categoryId,
          name: l.name,
          qty: l.qty,
          unitPrice: l.unitPrice,
          note: l.note,
          modifiers: l.modifiers.map((m) => m.name),
        })),
        ...t,
        method: input.method,
        tendered: input.method === 'cash' ? input.tendered : undefined,
        change: input.method === 'cash' ? input.tendered - t.total : undefined,
        phone: input.method === 'mpesa_manual' ? input.phone : undefined,
        receipt: input.method === 'mpesa_manual' ? input.receipt : undefined,
        paymentKey,
        createdAt: now,
      }
      await db.sales.add(sale)
    }
  })

  useTicket.getState().clear()
  return sale ?? null
}
