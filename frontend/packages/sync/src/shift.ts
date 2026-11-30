import { db } from './db'
import type { Shift } from './types'
import { uuidv4 } from './uuid'

/** Clock in. Resumes the cashier's open shift after a reload, otherwise starts a new one. */
export function startOrResumeShift(cashier: string): Promise<Shift> {
  return db.transaction('rw', db.shifts, async () => {
    const open = await db.shifts.filter((s) => !s.endedAt).toArray()
    const mine = open.find((s) => s.cashier === cashier)
    const now = Date.now()
    for (const s of open) if (s !== mine) await db.shifts.update(s.id, { endedAt: now })
    if (mine) return mine
    const shift: Shift = { id: uuidv4(), cashier, startedAt: now }
    await db.shifts.add(shift)
    return shift
  })
}

export async function endShift(id: string) {
  await db.shifts.update(id, { endedAt: Date.now() })
}
