import { useState } from 'react'
import { endShift, useSales, useShifts } from '@pos/sync'
import { Card, Page } from '../components/ui'
import type { Ctx } from '../lib/ctx'
import { formatMoney } from '../lib/money'
import { formatDateTime, formatDuration, useNow } from '../lib/time'

export function ShiftsView({ ctx }: { ctx: Ctx }) {
  const { shift, menu } = ctx
  const shifts = useShifts()
  const { sales } = useSales()
  const now = useNow(15000)
  const [confirming, setConfirming] = useState(false)
  const mine = sales.filter((s) => s.shiftId === shift.id)

  async function clockOut() {
    await endShift(shift.id)
    ctx.signOut()
  }

  return (
    <Page>
      <Card title="Current shift">
        <p className="text-4xl font-extrabold tabular-nums">{formatDuration(now - shift.startedAt)}</p>
        <p className="mt-1 text-lg text-ink-soft">{shift.cashier} clocked in {formatDateTime(shift.startedAt)}</p>
        <p className="mt-3 text-lg">
          {mine.length} {mine.length === 1 ? 'order' : 'orders'}, {formatMoney(mine.reduce((n, s) => n + s.total, 0), menu.currency)} in sales
        </p>
        <div className="mt-4 flex gap-3">
          {confirming ? (
            <>
              <button type="button" onClick={clockOut} className="h-16 rounded-2xl bg-chili px-6 text-xl font-bold text-white">Confirm clock out</button>
              <button type="button" onClick={() => setConfirming(false)} className="h-16 rounded-2xl border-2 border-line px-6 text-xl font-semibold">Keep working</button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className="h-16 rounded-2xl border-2 border-line px-6 text-xl font-semibold active:bg-field">Clock out</button>
          )}
        </div>
      </Card>

      <Card title="Shift history">
        <ul className="divide-y divide-line">
          {shifts.map((s) => (
            <li key={s.id} className="flex items-center justify-between py-3 text-lg">
              <span className="font-semibold">{s.cashier}</span>
              <span className="text-ink-soft">{formatDateTime(s.startedAt)}</span>
              <span className="tabular-nums">{s.endedAt ? formatDuration(s.endedAt - s.startedAt) : 'In progress'}</span>
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  )
}
