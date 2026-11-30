import { useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { addInventoryItem, adjustInventory, removeInventoryItem, useInventory } from '@pos/sync'
import { Chip } from '../components/Chip'
import { PageHeader } from '../components/PageHeader'
import { btnGhost, btnPrimary, card, inputCls } from '../ui'

export function Inventory() {
  const items = useInventory()
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('kg')
  const [qty, setQty] = useState('')
  const [reorderAt, setReorderAt] = useState('')
  const valid = name.trim() !== '' && qty !== ''

  async function save() {
    if (!valid) return
    await addInventoryItem({ name: name.trim(), unit: unit.trim() || 'units', qty: parseFloat(qty) || 0, reorderAt: parseFloat(reorderAt) || 0 })
    setName(''); setQty(''); setReorderAt(''); setAdding(false)
  }

  return (
    <>
      <PageHeader title="Inventory" subtitle="Stock on hand. Kept on this tablet for now.">
        <button type="button" onClick={() => setAdding(!adding)} className={btnPrimary}><Plus size={20} /> Add stock item</button>
      </PageHeader>
      <div className="flex-1 space-y-4 overflow-y-auto px-6 pb-6">
        {adding && (
          <section className={`${card} grid grid-cols-[2fr_1fr_1fr_1fr_auto] items-end gap-3`}>
            <label className="text-base font-semibold">Name<input autoFocus value={name} onChange={(e) => setName(e.target.value)} className={`${inputCls} mt-1`} /></label>
            <label className="text-base font-semibold">Unit<input value={unit} onChange={(e) => setUnit(e.target.value)} className={`${inputCls} mt-1`} /></label>
            <label className="text-base font-semibold">Quantity<input inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value.replace(/[^\d.]/g, ''))} className={`${inputCls} mt-1`} /></label>
            <label className="text-base font-semibold">Reorder at<input inputMode="decimal" value={reorderAt} onChange={(e) => setReorderAt(e.target.value.replace(/[^\d.]/g, ''))} className={`${inputCls} mt-1`} /></label>
            <button type="button" disabled={!valid} onClick={() => void save()} className={`${btnPrimary} h-12`}>Save</button>
          </section>
        )}
        <ul className="space-y-3">
          {items.map((i) => {
            const low = i.qty <= i.reorderAt
            return (
              <li key={i.id} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4">
                <p className="min-w-0 flex-1 truncate text-xl font-semibold">{i.name}</p>
                {low ? <Chip tone="warn">Low stock</Chip> : <Chip tone="ok">In stock</Chip>}
                <p className="w-28 text-sm text-ink-soft">Reorder at {i.reorderAt} {i.unit}</p>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label={`Use one ${i.unit} of ${i.name}`} onClick={() => void adjustInventory(i.id, -1)} className="grid size-12 place-items-center rounded-full border-2 border-line active:bg-field"><Minus size={20} /></button>
                  <span className="w-24 text-center text-xl font-bold tabular-nums">{i.qty} {i.unit}</span>
                  <button type="button" aria-label={`Add one ${i.unit} of ${i.name}`} onClick={() => void adjustInventory(i.id, 1)} className="grid size-12 place-items-center rounded-full border-2 border-line active:bg-field"><Plus size={20} /></button>
                </div>
                <button type="button" aria-label={`Delete ${i.name}`} onClick={() => void removeInventoryItem(i.id)} className={`${btnGhost} size-12 min-h-12 p-0 text-chili`}><Trash2 size={20} /></button>
              </li>
            )
          })}
          {items.length === 0 && <p className="p-6 text-lg text-ink-soft">No stock items yet. Use Add stock item to create one.</p>}
        </ul>
      </div>
    </>
  )
}
