import { useMenu, useOrders } from '@pos/sync'
import { PageHeader } from '../components/PageHeader'
import { formatMoney, startOfToday } from '../lib/money'
import { card } from '../ui'

function Bar({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  return (
    <li className="grid grid-cols-[10rem_1fr_7rem] items-center gap-3">
      <span className="truncate text-lg">{label}</span>
      <span className="h-5 rounded-full bg-field"><span className="block h-5 rounded-full bg-pine" style={{ width: `${max ? Math.max(4, (value / max) * 100) : 0}%` }} /></span>
      <span className="text-right text-lg font-semibold tabular-nums">{text}</span>
    </li>
  )
}

export function Reports() {
  const orders = useOrders().filter((o) => o.createdAt >= startOfToday())
  const { currency } = useMenu()

  const paid = orders.filter((o) => o.paymentStatus === 'paid').reduce((n, o) => n + o.total, 0)
  const pending = orders.filter((o) => o.paymentStatus === 'pending_verification').reduce((n, o) => n + o.total, 0)
  const unpaid = orders.filter((o) => o.paymentStatus === 'unpaid').reduce((n, o) => n + o.total, 0)
  const all = paid + pending + unpaid
  const counts = new Map<string, number>()
  orders.forEach((o) => o.lines.forEach((l) => counts.set(l.name, (counts.get(l.name) ?? 0) + l.qty)))
  const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 6)

  return (
    <>
      <PageHeader title="Reports" subtitle="Today so far" />
      <div className="grid flex-1 grid-cols-2 content-start gap-6 overflow-y-auto px-6 pb-6">
        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Sales by status</h2>
          <p className="mb-4 text-4xl font-extrabold tabular-nums">{formatMoney(all, currency)}</p>
          <ul className="space-y-3">
            <Bar label="Paid" value={paid} max={all} text={formatMoney(paid, currency)} />
            <Bar label="Pending verification" value={pending} max={all} text={formatMoney(pending, currency)} />
            <Bar label="Unpaid" value={unpaid} max={all} text={formatMoney(unpaid, currency)} />
          </ul>
          <p className="mt-4 text-base text-ink-soft">Average order {formatMoney(orders.length ? Math.round(all / orders.length) : 0, currency)} across {orders.length} orders.</p>
        </section>
        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Top items</h2>
          {top.length === 0 && <p className="text-lg text-ink-soft">Nothing sold yet today.</p>}
          <ul className="space-y-3">{top.map(([name, n]) => <Bar key={name} label={name} value={n} max={top[0]![1]} text={`${n} sold`} />)}</ul>
        </section>
      </div>
    </>
  )
}
