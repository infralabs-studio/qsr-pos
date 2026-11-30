import { Banknote, Smartphone } from 'lucide-react'
import { flushOutbox, retryFailed, useSales } from '@pos/sync'
import { apiPost } from '../api'
import { Card, Empty, Page, Stat, SyncChip } from '../components/ui'
import type { Ctx } from '../lib/ctx'
import { formatMoney } from '../lib/money'
import { formatTime, startOfToday } from '../lib/time'

export function PaymentsView({ ctx }: { ctx: Ctx }) {
  const { currency } = ctx.menu
  const { sales, outbox } = useSales()
  const today = sales.filter((s) => s.createdAt >= startOfToday())
  const sum = (m: string) => today.filter((s) => s.method === m).reduce((n, s) => n + s.total, 0)

  return (
    <Page>
      <div className="grid grid-cols-2 gap-4">
        <Stat label="Cash today" value={formatMoney(sum('cash'), currency)} icon={<Banknote size={20} aria-hidden />} />
        <Stat label="M-PESA today" value={formatMoney(sum('mpesa_manual'), currency)} icon={<Smartphone size={20} aria-hidden />} />
      </div>

      <Card title="Payments">
        {sales.length === 0 ? (
          <Empty>No payments yet.</Empty>
        ) : (
          <ul className="divide-y divide-line">
            {sales.map((s) => {
              const row = outbox.get(s.paymentKey)
              return (
                <li key={s.paymentKey} className="flex items-center gap-4 py-3 text-lg">
                  <span className="w-16 text-ink-soft">{formatTime(s.createdAt)}</span>
                  <span className="w-20 font-semibold">#{String(s.number).padStart(4, '0')}</span>
                  <span className="flex flex-1 items-center gap-2">
                    {s.method === 'cash' ? <Banknote size={20} aria-hidden /> : <Smartphone size={20} aria-hidden />}
                    {s.method === 'cash' ? 'Cash' : `M-PESA ${s.receipt ?? ''}`}
                  </span>
                  <span className="w-32 text-right font-semibold tabular-nums">{formatMoney(s.total, currency)}</span>
                  <SyncChip row={row} />
                  {row?.status === 'failed' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await retryFailed()
                        void flushOutbox(apiPost).catch(() => {})
                      }}
                      className="h-12 rounded-xl border-2 border-line px-4 text-base font-semibold active:bg-field"
                    >
                      Retry
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </Page>
  )
}
