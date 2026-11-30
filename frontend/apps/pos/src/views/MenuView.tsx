import { useState } from 'react'
import type { MenuItem } from '@pos/sync'
import { checkout, type PaymentInput } from '../lib/checkout'
import { formatMoney, totals } from '../lib/money'
import type { Ctx } from '../lib/ctx'
import { useTicket } from '../store/ticket'
import { CategoryRail } from '../components/CategoryRail'
import { ItemGrid } from '../components/ItemGrid'
import { ModifierSheet } from '../components/ModifierSheet'
import { PaymentDialog } from '../components/PaymentDialog'
import { Ticket } from '../components/Ticket'

export function MenuView({ ctx }: { ctx: Ctx }) {
  const { menu, shift, notify } = ctx
  const add = useTicket((s) => s.add)
  const lines = useTicket((s) => s.lines)
  const [categoryId, setCategoryId] = useState<string>()
  const [picking, setPicking] = useState<MenuItem | null>(null)
  const [paying, setPaying] = useState(false)

  const activeId = categoryId ?? menu.categories[0]?.id
  const visible = menu.items.filter((i) => i.categoryId === activeId)
  const total = totals(lines, menu.taxRate).total

  function pick(item: MenuItem) {
    if (item.modifierGroupIds.length > 0) setPicking(item)
    else add(item, [])
  }

  async function confirm(input: PaymentInput) {
    const sale = await checkout(shift, menu.taxRate, input)
    setPaying(false) // ticket is already cleared: the cashier can start the next order now
    if (!sale) return
    const no = `#${String(sale.number).padStart(4, '0')}`
    notify(
      sale.method === 'cash'
        ? `Order ${no} saved. Change due ${formatMoney(sale.change ?? 0, menu.currency)}`
        : `Order ${no} saved. M-PESA will be verified once online`,
    )
  }

  return (
    <div className="flex h-full">
      <div className="relative flex min-w-0 flex-1">
        <CategoryRail categories={menu.categories} activeId={activeId} onSelect={setCategoryId} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <ItemGrid items={visible} currency={menu.currency} onPick={pick} />
        </div>

        {picking && (
          <ModifierSheet
            key={picking.id}
            item={picking}
            groups={menu.groups.filter((g) => picking.modifierGroupIds.includes(g.id))}
            currency={menu.currency}
            onCancel={() => setPicking(null)}
            onAdd={(mods, qty) => {
              add(picking, mods, qty)
              setPicking(null)
            }}
          />
        )}
      </div>

      <Ticket currency={menu.currency} taxRate={menu.taxRate} onCharge={() => setPaying(true)} />

      {paying && (
        <PaymentDialog total={total} currency={menu.currency} onClose={() => setPaying(false)} onConfirm={confirm} />
      )}
    </div>
  )
}
