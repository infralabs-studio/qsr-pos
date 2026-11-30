import { useSales } from '@pos/sync'
import { Card, Empty, Page, SyncChip } from '../components/ui'
import type { Ctx } from '../lib/ctx'
import { formatMoney } from '../lib/money'
import { formatDateTime } from '../lib/time'

export function OrdersView({ ctx }: { ctx: Ctx }) {
  const { sales, outbox } = useSales()
  const { currency } = ctx.menu

  if (sales.length === 0) {
    return (
      <Page>
        <Empty>
          No orders yet.{' '}
          <button type="button" onClick={() => ctx.go('menu')} className="font-semibold text-pine underline">Open the menu</button> to take one.
        </Empty>
      </Page>
    )
  }
  return (
    <Page>
      <div className="grid grid-cols-2 gap-4">
        {sales.map((s) => (
          <Card key={s.id}>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">#{String(s.number).padStart(4, '0')}</h3>
              <SyncChip row={outbox.get(s.id)} />
            </div>
            <p className="text-sm text-ink-soft">{formatDateTime(s.createdAt)}, {s.cashier}</p>
            <ul className="mt-3 space-y-1 text-base">
              {s.lines.map((l, i) => (
                <li key={i}>
                  {l.qty}× {l.name}
                  {l.modifiers.length > 0 && <span className="text-ink-soft"> ({l.modifiers.join(', ')})</span>}
                  {l.note && <span className="italic text-ink-soft"> “{l.note}”</span>}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-right text-2xl font-extrabold tabular-nums">{formatMoney(s.total, currency)}</p>
          </Card>
        ))}
      </div>
    </Page>
  )
}
