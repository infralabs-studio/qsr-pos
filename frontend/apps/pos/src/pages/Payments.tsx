import { Banknote, Smartphone } from 'lucide-react'
import { useMenu, useOrders, usePayments } from '@pos/sync'
import { Chip } from '../components/Chip'
import { OrderList } from '../components/OrderHistory'
import { PageHeader } from '../components/PageHeader'
import { formatMoney, timeLabel } from '../lib/money'

export function Payments() {
  const payments = usePayments()
  const orders = useOrders()
  const { currency } = useMenu()
  const orderNo = (id: string) => orders.find((o) => o.id === id)?.number ?? 0

  return (
    <>
      <PageHeader title="Payments" subtitle="Take payment for open orders and review what was paid" />
      <div className="flex-1 space-y-8 overflow-y-auto px-6 pb-6">
        <section>
          <h2 className="mb-3 text-xl font-bold">Awaiting payment</h2>
          <OrderList unpaidOnly />
        </section>
        <section>
          <h2 className="mb-3 text-xl font-bold">Recent payments</h2>
          {payments.length === 0 && <p className="text-lg text-ink-soft">No payments yet.</p>}
          <ul className="space-y-3">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4">
                {p.method === 'cash' ? <Banknote size={24} aria-label="Cash" /> : <Smartphone size={24} aria-label="M-PESA" />}
                <p className="w-28 text-lg font-bold tabular-nums">#{String(orderNo(p.orderId)).padStart(4, '0')}</p>
                <p className="flex-1 text-ink-soft">
                  {p.method === 'cash' ? `Cash, received ${formatMoney(p.tenderedAmount ?? p.amount, currency)}` : `M-PESA ${p.phoneNumber}, ${p.mpesaReceiptCode}`}
                </p>
                <span className="text-ink-soft">{timeLabel(p.createdAt)}</span>
                {p.status === 'completed' ? <Chip tone="ok">Completed</Chip> : p.status === 'pending_verification' ? <Chip tone="warn">Pending verification</Chip> : p.status === 'failed' ? <Chip tone="bad">Failed</Chip> : <Chip>Saved on device</Chip>}
                <p className="w-28 text-right text-xl font-bold tabular-nums">{formatMoney(p.amount, currency)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
