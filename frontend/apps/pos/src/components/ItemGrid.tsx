import type { MenuItem } from '@pos/sync'
import { formatMoney } from '../lib/money'
import { FoodImage } from './FoodImage'

export function ItemGrid({ items, currency, onPick }: { items: MenuItem[]; currency: string; onPick: (item: MenuItem) => void }) {
  if (items.length === 0) return <p className="p-6 text-lg text-ink-soft">No items in this category yet. Use Add item to create one.</p>
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] content-start gap-3 overflow-y-auto px-4 pb-4">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          disabled={!item.available}
          onClick={() => onPick(item)}
          className="flex flex-col overflow-hidden rounded-2xl border border-line bg-paper text-left shadow-sm transition-transform active:scale-[0.97] disabled:opacity-50"
        >
          <FoodImage src={item.imageUrl} name={item.name} className="h-28 w-full" />
          <span className="flex flex-1 flex-col justify-between gap-2 p-3">
            <span className="text-lg font-semibold leading-snug">{item.name}</span>
            <span className="flex items-end justify-between gap-2">
              <span className="text-lg font-bold tabular-nums">{formatMoney(item.price, currency)}</span>
              <span className="text-sm text-ink-soft">{!item.available ? 'Sold out' : item.modifierGroupIds.length > 0 ? 'Options' : ''}</span>
            </span>
          </span>
        </button>
      ))}
    </div>
  )
}
