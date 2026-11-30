import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { removeCustomItem, useMenu } from '@pos/sync'
import { formatMoney } from '../lib/money'
import { btnPrimary } from '../ui'
import { AddItemDialog } from './AddItemDialog'
import { Chip } from './Chip'
import { FoodImage } from './FoodImage'

export function MenuManager() {
  const menu = useMenu()
  const [adding, setAdding] = useState(false)
  const catName = (id: string) => menu.categories.find((c) => c.id === id)?.name ?? ''

  return (
    <div className="flex-1 overflow-y-auto px-6 pb-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-lg text-ink-soft">{menu.items.length} items. Items added here are kept on this tablet.</p>
        <button type="button" onClick={() => setAdding(true)} className={btnPrimary}><Plus size={20} /> Add item</button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
        {menu.items.map((i) => (
          <article key={i.id} className="overflow-hidden rounded-2xl border border-line bg-paper">
            <FoodImage src={i.imageUrl} name={i.name} className="h-36 w-full" />
            <div className="space-y-2 p-4">
              <h3 className="text-lg font-semibold leading-snug">{i.name}</h3>
              <p className="text-xl font-bold tabular-nums">{formatMoney(i.price, menu.currency)}</p>
              <div className="flex flex-wrap items-center gap-2">
                <Chip>{catName(i.categoryId)}</Chip>
                {!i.available && <Chip tone="warn">Sold out</Chip>}
                {i.custom && <Chip tone="warn">Local only</Chip>}
                {i.custom && (
                  <button type="button" aria-label={`Delete ${i.name}`} onClick={() => void removeCustomItem(i.id)} className="ml-auto grid size-12 place-items-center rounded-full text-chili active:bg-field"><Trash2 size={20} /></button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {adding && <AddItemDialog categories={menu.categories} onClose={() => setAdding(false)} />}
    </div>
  )
}
