import { Banknote, Receipt, RefreshCw, TrendingUp } from 'lucide-react'
import { usePendingCount, useSales } from '@pos/sync'
import { Card, Empty, Page, Stat, SyncChip } from '../components/ui'
import type { Ctx } from '../lib/ctx'
import { formatMoney } from '../lib/money'
import { formatTime, startOfToday } from '../lib/time'

export function DashboardView({ ctx }: { ctx: Ctx }) {
  const { currency } = ctx.menu
  const { sales, outbox } = useSales()
  const pending = usePendingCount()
  const today = sales.filter((s) => s.createdAt >= startOfToday())
  const revenue = today.reduce((n, s) => n + s.total, 0)
  const avg = today.length ? Math.round(revenue / today.length) : 0

  return (
    <Page>
      <p className="text-lg text-ink-soft">Today on this terminal.</p>
      <div className="grid grid-cols-4 gap-4">
        <Stat label="Sales" value={formatMoney(revenue, currency)} icon={<Banknote size={20} aria-hidden />} />
        <Stat label="Orders" value={String(today.length)} icon={<Receipt size={20} aria-hidden />} />
        <Stat label="Average order" value={formatMoney(avg, currency)} icon={<TrendingUp size={20} aria-hidden />} />
        <Stat label="Waiting to sync" value={String(pending)} icon={<RefreshCw size={20} aria-hidden />} />
      </div>

      <Card title="Latest orders">
        {today.length === 0 ? (
          <Empty>
            No orders yet today.{' '}
            <button type="button" onClick={() => ctx.go('menu')} className="font-semibold text-pine underline">Start an order</button>
          </Empty>
        ) : (
          <ul className="divide-y divide-line">
            {today.slice(0, 5).map((s) => (
              <li key={s.id} className="flex items-center justify-between py-3 text-lg">
                <span className="font-semibold">#{String(s.number).padStart(4, '0')}</span>
                <span className="text-ink-soft">{formatTime(s.createdAt)}</span>
                <span className="font-semibold tabular-nums">{formatMoney(s.total, currency)}</span>
                <SyncChip row={outbox.get(s.id)} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Page>
  )
}
