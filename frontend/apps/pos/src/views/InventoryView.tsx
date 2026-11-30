import { Card, Page } from '../components/ui'
import type { Ctx } from '../lib/ctx'
import { formatMoney } from '../lib/money'

export function InventoryView({ ctx }: { ctx: Ctx }) {
  const { categories, items, currency } = ctx.menu
  const soldOut = items.filter((i) => !i.available).length
  return (
    <Page>
      <p className="text-lg text-ink-soft">
        {items.length} items, {soldOut} sold out. Stock counts will appear here once the inventory API is ready.
      </p>
      <div className="grid grid-cols-2 gap-4">
        {categories.map((c) => (
          <Card key={c.id} title={c.name}>
            <ul className="divide-y divide-line">
              {items.filter((i) => i.categoryId === c.id).map((i) => (
                <li key={i.id} className="flex items-center justify-between py-3 text-lg">
                  <span className={i.available ? '' : 'text-ink-soft line-through'}>{i.name}</span>
                  <span className="flex items-center gap-3">
                    <span className="tabular-nums text-ink-soft">{formatMoney(i.price, currency)}</span>
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${i.available ? 'bg-pine/10 text-pine-deep' : 'bg-marigold text-ink'}`}>
                      {i.available ? 'Available' : 'Sold out'}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </Page>
  )
}
