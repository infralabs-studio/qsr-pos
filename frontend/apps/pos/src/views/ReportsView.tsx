import { useSales } from '@pos/sync'
import { Card, Empty, Page } from '../components/ui'
import type { Ctx } from '../lib/ctx'
import { formatMoney } from '../lib/money'

function Bars({ rows, currency }: { rows: { label: string; value: number }[]; currency: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex justify-between text-base">
            <span className="font-semibold">{r.label}</span>
            <span className="tabular-nums">{formatMoney(r.value, currency)}</span>
          </div>
          <div className="mt-1 h-3 rounded-full bg-field">
            <div className="h-3 rounded-full bg-pine" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function ReportsView({ ctx }: { ctx: Ctx }) {
  const { categories, currency } = ctx.menu
  const { sales } = useSales()
  if (sales.length === 0) return <Page><Empty>Reports appear after the first sale.</Empty></Page>

  const lines = sales.flatMap((s) => s.lines)
  const byCategory = categories
    .map((c) => ({ label: c.name, value: lines.filter((l) => l.categoryId === c.id).reduce((n, l) => n + l.unitPrice * l.qty, 0) }))
    .filter((r) => r.value > 0)
  const qty = new Map<string, number>()
  lines.forEach((l) => qty.set(l.name, (qty.get(l.name) ?? 0) + l.qty))
  const top = [...qty.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const method = (m: string) => sales.filter((s) => s.method === m).reduce((n, s) => n + s.total, 0)

  return (
    <Page>
      <p className="text-lg text-ink-soft">All sales saved on this device, before VAT for categories.</p>
      <div className="grid grid-cols-2 gap-4">
        <Card title="Sales by category"><Bars rows={byCategory} currency={currency} /></Card>
        <Card title="Payment methods">
          <Bars rows={[{ label: 'Cash', value: method('cash') }, { label: 'M-PESA', value: method('mpesa_manual') }]} currency={currency} />
        </Card>
        <Card title="Top items" className="col-span-2">
          <ol className="divide-y divide-line">
            {top.map(([name, n]) => (
              <li key={name} className="flex justify-between py-3 text-lg">
                <span className="font-semibold">{name}</span>
                <span className="tabular-nums">{n} sold</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </Page>
  )
}
