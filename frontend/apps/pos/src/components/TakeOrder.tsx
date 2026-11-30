import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { submitCheckout, useMenu, type MenuItem, type OrderDraft, type PaymentDraft } from '@pos/sync'
import { totals } from '../lib/money'
import { useSession } from '../session'
import { useTicket } from '../store/ticket'
import { btnGhost } from '../ui'
import { AddItemDialog } from './AddItemDialog'
import { CategoryTabs } from './CategoryTabs'
import { ItemGrid } from './ItemGrid'
import { ModifierSheet } from './ModifierSheet'
import { PaymentDialog } from './PaymentDialog'
import { Ticket } from './Ticket'

export function TakeOrder() {
  const session = useSession()
  const menu = useMenu()
  const add = useTicket((s) => s.add)
  const lines = useTicket((s) => s.lines)

  const [categoryId, setCategoryId] = useState<string>()
  const [picking, setPicking] = useState<MenuItem | null>(null)
  const [paying, setPaying] = useState(false)
  const [adding, setAdding] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  if (!menu.ready) return <p className="p-8 text-xl">Loading menu…</p>

  const activeId = categoryId ?? menu.categories[0]?.id
  const visible = menu.items.filter((i) => i.categoryId === activeId)
  const { total } = totals(lines, menu.taxRate)

  function draft(): OrderDraft | null {
    const { lines, orderKey } = useTicket.getState()
    if (lines.length === 0 || !orderKey) return null
    return {
      id: orderKey, // idempotency key, created with the first item
      shiftId: session.shiftId,
      lines: lines.map((l) => ({
        menuItemId: l.itemId, name: l.name, qty: l.qty, unitPrice: l.unitPrice, note: l.note,
        modifiers: l.modifiers.map((m) => ({ optionId: m.optionId, name: m.name, priceDelta: m.priceDelta })),
      })),
      ...totals(lines, menu.taxRate),
    }
  }

  async function finish(payment?: PaymentDraft) {
    const d = draft()
    if (!d) return
    await submitCheckout(d, payment) // local write only: never waits for the network
    useTicket.getState().clear()
    setPaying(false)
    setToast(
      payment?.method === 'mpesa_manual' ? 'M-PESA payment pending verification. Ready for the next order.'
      : payment ? 'Payment saved. Ready for the next order.'
      : 'Order saved. Ready for the next order.',
    )
  }

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1fr_22rem]">
      <section className="relative flex min-h-0 flex-col">
        <div className="flex items-center justify-between pr-4">
          <CategoryTabs categories={menu.categories} activeId={activeId} onSelect={setCategoryId} />
          <button type="button" onClick={() => setAdding(true)} className={`${btnGhost} mb-3 shrink-0`}><Plus size={20} /> Add item</button>
        </div>
        <ItemGrid items={visible} currency={menu.currency} onPick={(item) => (item.modifierGroupIds.length > 0 ? setPicking(item) : add(item, []))} />

        {picking && (
          <ModifierSheet
            key={picking.id}
            item={picking}
            groups={menu.groups.filter((g) => picking.modifierGroupIds.includes(g.id))}
            currency={menu.currency}
            onCancel={() => setPicking(null)}
            onAdd={(mods, qty) => { add(picking, mods, qty); setPicking(null) }}
          />
        )}
        {toast && <p role="status" className="rise absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full bg-ink px-6 py-3 text-lg font-semibold text-white shadow-lg">{toast}</p>}
      </section>

      <Ticket currency={menu.currency} taxRate={menu.taxRate} onPlace={() => void finish()} onCharge={() => setPaying(true)} />

      {paying && <PaymentDialog title="Take payment" total={total} currency={menu.currency} onCancel={() => setPaying(false)} onConfirm={finish} />}
      {adding && <AddItemDialog categories={menu.categories} defaultCategoryId={activeId} onClose={() => setAdding(false)} />}
    </div>
  )
}
