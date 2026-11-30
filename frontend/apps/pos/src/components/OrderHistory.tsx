import { useState } from 'react'
import { submitPayment, useMenu, useOrders, type LocalOrder } from '@pos/sync'
import { formatMoney, timeLabel } from '../lib/money'
import { btnPrimary } from '../ui'
import { paymentChip, syncChip } from './Chip'
import { PaymentDialog } from './PaymentDialog'

export function OrderList({ unpaidOnly = false }: { unpaidOnly?: boolean }) {
  const all = useOrders()
  const { currency } = useMenu()
  const [paying, setPaying] = useState<LocalOrder | null>(null)
  const orders = unpaidOnly ? all.filter((o) => o.paymentStatus === 'unpaid') : all

  return (
    <>
      {orders.length === 0 && <p className="p-6 text-lg text-ink-soft">{unpaidOnly ? 'No orders are waiting for payment.' : 'No orders yet. Orders you place appear here.'}</p>}
      <ul className="space-y-3">
        {orders.map((o) => (
          <li key={o.id} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4">
            <div className="w-24 shrink-0">
              <p className="text-xl font-bold tabular-nums">#{String(o.number).padStart(4, '0')}</p>
              <p className="text-sm text-ink-soft">{timeLabel(o.createdAt)}</p>
            </div>
            <p className="min-w-0 flex-1 truncate text-lg">{o.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}</p>
            <div className="flex shrink-0 items-center gap-2">{paymentChip(o.paymentStatus)}{syncChip(o.syncStatus)}</div>
            <p className="w-28 shrink-0 text-right text-xl font-bold tabular-nums">{formatMoney(o.total, currency)}</p>
            {o.paymentStatus === 'unpaid' && <button type="button" onClick={() => setPaying(o)} className={`${btnPrimary} shrink-0`}>Take payment</button>}
          </li>
        ))}
      </ul>
      {paying && (
        <PaymentDialog
          title={`Payment for order #${String(paying.number).padStart(4, '0')}`}
          total={paying.total}
          currency={currency}
          onCancel={() => setPaying(null)}
          onConfirm={async (p) => { await submitPayment(paying.id, paying.total, p); setPaying(null) }}
        />
      )}
    </>
  )
}

export function OrderHistory() {
  return <div className="flex-1 overflow-y-auto px-6 pb-6"><OrderList /></div>
}
