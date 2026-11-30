import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uuidv4, type MenuItem } from '@pos/sync'

export interface SelectedModifier { groupId: string; optionId: string; name: string; priceDelta: number }
export interface TicketLine {
  /** item + chosen options. Identical combinations merge into one line. */
  key: string
  itemId: string
  name: string
  /** base price plus modifier deltas, per unit */
  unitPrice: number
  qty: number
  modifiers: SelectedModifier[]
  note?: string
}

interface TicketState {
  lines: TicketLine[]
  /** Idempotency key for the order this ticket will become. Created with the first item, kept until the order is saved. */
  orderKey: string | null
  add: (item: MenuItem, modifiers: SelectedModifier[], qty?: number) => void
  inc: (key: string) => void
  dec: (key: string) => void
  setNote: (key: string, note: string) => void
  clear: () => void
}

export const useTicket = create<TicketState>()(
  persist(
    (set) => ({
      lines: [],
      orderKey: null,
      add: (item, modifiers, qty = 1) =>
        set((s) => {
          const orderKey = s.orderKey ?? uuidv4()
          const key = `${item.id}|${modifiers.map((m) => m.optionId).sort().join(',')}`
          if (s.lines.some((l) => l.key === key)) {
            return { orderKey, lines: s.lines.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l)) }
          }
          const unitPrice = item.price + modifiers.reduce((n, m) => n + m.priceDelta, 0)
          return { orderKey, lines: [...s.lines, { key, itemId: item.id, name: item.name, unitPrice, qty, modifiers }] }
        }),
      inc: (key) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)) })),
      dec: (key) =>
        set((s) => {
          const lines = s.lines.flatMap((l) => (l.key !== key ? [l] : l.qty > 1 ? [{ ...l, qty: l.qty - 1 }] : []))
          return lines.length === 0 ? { lines, orderKey: null } : { lines }
        }),
      setNote: (key, note) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, note } : l)) })),
      clear: () => set({ lines: [], orderKey: null }),
    }),
    { name: 'pos-open-ticket' }, // the open ticket (and its key) survives a reload
  ),
)
