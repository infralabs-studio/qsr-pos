import Dexie, { type Table } from 'dexie'
import type { MenuCategory, MenuItem, ModifierGroup } from './types'

export interface StoredMenuMeta { version: string; currency: string; taxRate: number; syncedAt: number }
export interface MetaRow { key: string; value: unknown }

export interface LocalOrderLine {
  menuItemId: string
  name: string
  qty: number
  unitPrice: number
  note?: string
  modifiers: { optionId: string; name: string; priceDelta: number }[]
}
export interface LocalOrder {
  /** The order's idempotency key (UUID v4). One key per order, forever. */
  id: string
  shiftId: string
  number: number
  createdAt: number
  lines: LocalOrderLine[]
  subtotal: number
  tax: number
  total: number
  serverId?: string
  syncStatus: 'queued' | 'synced' | 'failed'
  paymentStatus: 'unpaid' | 'paid' | 'pending_verification'
}
export interface LocalPayment {
  /** The payment's idempotency key (UUID v4). */
  id: string
  orderId: string
  method: 'cash' | 'mpesa_manual'
  amount: number
  tenderedAmount?: number
  phoneNumber?: string
  mpesaReceiptCode?: string
  createdAt: number
  status: 'queued' | 'completed' | 'pending_verification' | 'failed'
  serverId?: string
}
export interface Shift { id: string; cashier: string; openedAt: number; closedAt?: number }
export interface InventoryItem { id: string; name: string; unit: string; qty: number; reorderAt: number; updatedAt: number }
export interface OutboxRow {
  /** Same as the idempotency key of the request it carries. */
  id: string
  type: 'order.create' | 'payment.create'
  /** Exact request body. Payments get order_id filled in at send time. */
  body: unknown
  /** For payments: local id of the order they belong to. */
  orderId?: string
  createdAt: number
  attempts: number
  status: 'pending' | 'synced' | 'failed'
  lastError?: string
}

class PosDB extends Dexie {
  meta!: Table<MetaRow, string>
  categories!: Table<MenuCategory, string>
  items!: Table<MenuItem, string>
  modifierGroups!: Table<ModifierGroup, string>
  customItems!: Table<MenuItem, string>
  inventory!: Table<InventoryItem, string>
  shifts!: Table<Shift, string>
  orders!: Table<LocalOrder, string>
  payments!: Table<LocalPayment, string>
  outbox!: Table<OutboxRow, string>

  constructor() {
    super('pos-local')
    this.version(1).stores({
      meta: 'key',
      categories: 'id, sort',
      items: 'id, categoryId',
      modifierGroups: 'id',
      outbox: 'id, createdAt',
    })
    this.version(2)
      .stores({
        meta: 'key',
        categories: 'id, sort',
        items: 'id, categoryId',
        modifierGroups: 'id',
        customItems: 'id, categoryId',
        inventory: 'id',
        shifts: 'id, openedAt',
        orders: 'id, createdAt, paymentStatus, syncStatus',
        payments: 'id, orderId, createdAt, status',
        outbox: 'id, status, createdAt',
      })
      .upgrade((tx) =>
        tx.table('outbox').toCollection().modify((r) => {
          r.status = r.status ?? 'pending'
        }),
      )
  }
}

export const db = new PosDB()
