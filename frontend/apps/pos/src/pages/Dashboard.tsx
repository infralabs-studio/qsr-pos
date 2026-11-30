import { AlertTriangle, ClipboardList, CreditCard, Wallet, type LucideIcon } from 'lucide-react'
import { useInventory, useMenu, useOrders } from '@pos/sync'
import { PageHeader } from '../components/PageHeader'
import { paymentChip } from '../components/Chip'
import { formatMoney, startOfToday, timeLabel } from '../lib/money'
import { card } from '../ui'

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className={card}>
      <p className="flex items-center gap-2 text-base text-ink-soft"><Icon size={20} aria-hidden /> {label}</p>
      <p className="mt-2 text-4xl font-extrabold tabular-nums">{value}</p>
    </div>
  )
}

export function Dashboard() {
  const orders = useOrders()
  const inventory = useInventory()
  const { currency } = useMenu()
  const today = orders.filter((o) => o.createdAt >= startOfToday())
  const sales = today.filter((o) => o.paymentStatus !== 'unpaid').reduce((n, o) => n + o.total, 0)

  return (
    <>
      <PageHeader title="Dashboard" subtitle="How today is going" />
      <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
        <div className="grid grid-cols-4 gap-4">
          <Stat icon={Wallet} label="Sales today" value={formatMoney(sales, currency)} />
          <Stat icon={ClipboardList} label="Orders today" value={String(today.length)} />
          <Stat icon={CreditCard} label="Awaiting payment" value={String(today.filter((o) => o.paymentStatus === 'unpaid').length)} />
          <Stat icon={AlertTriangle} label="Low stock items" value={String(inventory.filter((i) => i.qty <= i.reorderAt).length)} />
        </div>
        <section className={card}>
          <h2 className="mb-3 text-xl font-bold">Recent orders</h2>
          {orders.length === 0 && <p className="text-lg text-ink-soft">No orders yet. Open Orders to take the first one.</p>}
          <ul className="divide-y divide-line">
            {orders.slice(0, 6).map((o) => (
              <li key={o.id} className="flex items-center gap-4 py-3">
                <span className="w-20 text-lg font-bold tabular-nums">#{String(o.number).padStart(4, '0')}</span>
                <span className="w-16 text-ink-soft">{timeLabel(o.createdAt)}</span>
                <span className="min-w-0 flex-1 truncate text-lg">{o.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}</span>
                {paymentChip(o.paymentStatus)}
                <span className="w-28 text-right text-lg font-semibold tabular-nums">{formatMoney(o.total, currency)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
