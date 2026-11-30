import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type StoredMenuMeta } from './db'

/** Live view of the cached menu plus items added on this device. */
export function useMenu() {
  const categories = useLiveQuery(() => db.categories.orderBy('sort').toArray(), [])
  const items = useLiveQuery(() => db.items.toArray(), [])
  const custom = useLiveQuery(() => db.customItems.toArray(), [])
  const groups = useLiveQuery(() => db.modifierGroups.toArray(), [])
  const metaRow = useLiveQuery(() => db.meta.get('menu'), [])
  const meta = metaRow?.value as StoredMenuMeta | undefined
  return {
    ready: Boolean(categories && items && custom && groups && meta),
    categories: categories ?? [],
    items: [...(items ?? []), ...(custom ?? [])],
    groups: groups ?? [],
    version: meta?.version,
    currency: meta?.currency ?? 'KES',
    taxRate: meta?.taxRate ?? 0,
    syncedAt: meta?.syncedAt,
  }
}

export const useOrders = () => useLiveQuery(() => db.orders.orderBy('createdAt').reverse().toArray(), []) ?? []
export const usePayments = () => useLiveQuery(() => db.payments.orderBy('createdAt').reverse().toArray(), []) ?? []
export const useShifts = () => useLiveQuery(() => db.shifts.orderBy('openedAt').reverse().toArray(), []) ?? []
export const useInventory = () =>
  [...(useLiveQuery(() => db.inventory.toArray(), []) ?? [])].sort((a, b) => a.name.localeCompare(b.name))
export const usePendingCount = () => useLiveQuery(() => db.outbox.where('status').equals('pending').count(), []) ?? 0
export const useOutboxIssues = () => useLiveQuery(() => db.outbox.where('status').equals('failed').toArray(), []) ?? []

/** Browser's online flag. Fast, but can say "online" behind a dead Wi-Fi. */
export function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])
  return online
}
