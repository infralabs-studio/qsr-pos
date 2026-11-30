import { LogOut } from 'lucide-react'
import { closeShift, useMenu, useOrders, useShifts } from '@pos/sync'
import { Chip } from '../components/Chip'
import { PageHeader } from '../components/PageHeader'
import { useElapsed } from '../hooks/useElapsed'
import { formatMoney, timeLabel } from '../lib/money'
import { useSession } from '../session'
import { btnPrimary, card } from '../ui'

export function Shifts({ onEndShift }: { onEndShift: () => void }) {
  const session = useSession()
  const shifts = useShifts()
  const orders = useOrders()
  const { currency } = useMenu()
  const elapsed = useElapsed(session.openedAt)
  const mine = orders.filter((o) => o.shiftId === session.shiftId)
  const sales = mine.filter((o) => o.paymentStatus !== 'unpaid').reduce((n, o) => n + o.total, 0)

  return (
    <>
      <PageHeader title="Shifts" subtitle="Clock-in record for this tablet" />
      <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
        <section className={`${card} flex items-center justify-between gap-6`}>
          <div>
            <p className="text-base text-ink-soft">Active shift</p>
            <p className="text-3xl font-extrabold">{session.cashier}</p>
            <p className="text-lg text-ink-soft">Clocked in at {timeLabel(session.openedAt)}, {elapsed} ago</p>
          </div>
          <div className="text-right">
            <p className="text-base text-ink-soft">{mine.length} orders this shift</p>
            <p className="text-3xl font-extrabold tabular-nums">{formatMoney(sales, currency)}</p>
          </div>
          <button type="button" className={btnPrimary} onClick={async () => { await closeShift(session.shiftId); onEndShift() }}>
            <LogOut size={20} /> End shift
          </button>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold">History</h2>
          <ul className="space-y-3">
            {shifts.map((s) => (
              <li key={s.id} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4">
                <p className="w-32 text-lg font-semibold">{s.cashier}</p>
                <p className="flex-1 text-ink-soft">{new Date(s.openedAt).toLocaleDateString('en-KE', { dateStyle: 'medium' })}, {timeLabel(s.openedAt)} to {s.closedAt ? timeLabel(s.closedAt) : 'now'}</p>
                {s.closedAt ? <Chip>Closed</Chip> : <Chip tone="ok">Open</Chip>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
