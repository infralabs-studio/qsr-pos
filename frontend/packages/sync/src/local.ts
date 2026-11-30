import { db, type InventoryItem, type Shift } from './db'
import type { MenuItem } from './types'
import { uuidv4 } from './uuid'

/** Clock in. Re-uses the cashier's open shift if the tablet restarted mid-shift. */
export async function openShift(cashier: string): Promise<Shift> {
  const open = await db.shifts.filter((s) => !s.closedAt && s.cashier === cashier).first()
  if (open) return open
  const shift: Shift = { id: uuidv4(), cashier, openedAt: Date.now() }
  await db.shifts.add(shift)
  return shift
}
export const closeShift = (id: string) => db.shifts.update(id, { closedAt: Date.now() })

export async function addCustomItem(input: { name: string; categoryId: string; price: number; imageUrl?: string }) {
  const item: MenuItem = { ...input, id: uuidv4(), available: true, modifierGroupIds: [], custom: true }
  await db.customItems.add(item)
  return item
}
export const removeCustomItem = (id: string) => db.customItems.delete(id)

export async function addInventoryItem(input: { name: string; unit: string; qty: number; reorderAt: number }) {
  await db.inventory.add({ ...input, id: uuidv4(), updatedAt: Date.now() })
}
export async function adjustInventory(id: string, delta: number) {
  await db.inventory.where('id').equals(id).modify((i) => {
    i.qty = Math.max(0, +(i.qty + delta).toFixed(2))
    i.updatedAt = Date.now()
  })
}
export const removeInventoryItem = (id: string) => db.inventory.delete(id)

/** Demo stock so the Inventory page is not empty on first run. */
export async function seedDemoInventory() {
  await db.transaction('rw', [db.meta, db.inventory], async () => {
    if (await db.meta.get('inventory-seeded')) return
    if ((await db.inventory.count()) === 0) {
      const now = Date.now()
      await db.inventory.bulkAdd(
        [
          ['Rice', 'kg', 25, 8], ['Beef', 'kg', 18, 6], ['Tilapia', 'kg', 12, 5], ['Maize flour', 'kg', 30, 10],
          ['Sukuma wiki', 'bunches', 14, 6], ['Cooking oil', 'L', 4, 5], ['Tea leaves', 'kg', 3, 2], ['Soda crates', 'crates', 9, 4],
        ].map(([name, unit, qty, reorderAt]) => ({
          id: uuidv4(), name: name as string, unit: unit as string, qty: qty as number, reorderAt: reorderAt as number, updatedAt: now,
        })),
      )
    }
    await db.meta.put({ key: 'inventory-seeded', value: true })
  })
}
