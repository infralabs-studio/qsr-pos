import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import type { MenuItem, ModifierGroup } from '@pos/sync'
import type { SelectedModifier } from '../store/ticket'
import { formatMoney } from '../lib/money'
import { btnGhost } from '../ui'

interface Props {
  item: MenuItem
  groups: ModifierGroup[]
  currency: string
  onCancel: () => void
  onAdd: (mods: SelectedModifier[], qty: number) => void
}

/** Rises over the menu pane only, so the ticket stays visible while options are chosen. Required groups gate Add. */
export function ModifierSheet({ item, groups, currency, onCancel, onAdd }: Props) {
  const [picked, setPicked] = useState<Record<string, string[]>>({})
  const [qty, setQty] = useState(1)

  function toggle(g: ModifierGroup, optionId: string) {
    setPicked((p) => {
      const cur = p[g.id] ?? []
      if (g.max === 1) return { ...p, [g.id]: [optionId] }
      if (cur.includes(optionId)) return { ...p, [g.id]: cur.filter((id) => id !== optionId) }
      if (cur.length >= g.max) return p
      return { ...p, [g.id]: [...cur, optionId] }
    })
  }

  const missing = groups.filter((g) => (picked[g.id]?.length ?? 0) < g.min)
  const selected: SelectedModifier[] = groups.flatMap((g) =>
    g.options.filter((o) => picked[g.id]?.includes(o.id)).map((o) => ({ groupId: g.id, optionId: o.id, name: o.name, priceDelta: o.priceDelta })),
  )
  const unit = item.price + selected.reduce((n, m) => n + m.priceDelta, 0)

  return (
    <div className="absolute inset-0 z-10">
      <button type="button" aria-label="Close options" className="absolute inset-0 bg-ink/40" onClick={onCancel} />
      <div role="dialog" aria-label={`Options for ${item.name}`} className="rise absolute inset-x-0 bottom-0 flex max-h-[88%] flex-col rounded-t-3xl bg-paper shadow-2xl">
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-2xl font-bold">{item.name}</h2>
          <button type="button" onClick={onCancel} className={btnGhost}>Cancel</button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {groups.map((g) => {
            const count = picked[g.id]?.length ?? 0
            const need = count < g.min
            return (
              <fieldset key={g.id}>
                <legend className="mb-3 flex items-center gap-3 text-lg font-semibold">
                  {g.name}
                  <span className={`rounded-full px-3 py-1 text-sm font-medium ${need ? 'bg-marigold text-ink' : 'bg-field text-ink-soft'}`}>
                    {need ? (g.max === 1 ? 'Pick one' : `Pick ${g.min}`) : g.min === 0 ? `Optional, up to ${g.max}` : 'Done'}
                  </span>
                </legend>
                <div className="grid grid-cols-3 gap-3">
                  {g.options.map((o) => {
                    const on = picked[g.id]?.includes(o.id) ?? false
                    return (
                      <button
                        key={o.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(g, o.id)}
                        className={`min-h-16 rounded-xl border-2 px-4 py-2 text-left text-lg font-semibold ${on ? 'border-pine bg-pine text-white' : 'border-line bg-paper active:bg-field'}`}
                      >
                        {o.name}
                        {o.priceDelta > 0 && <span className={`block text-sm font-medium tabular-nums ${on ? 'text-white/80' : 'text-ink-soft'}`}>+{formatMoney(o.priceDelta, currency)}</span>}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            )
          })}
        </div>

        <footer className="flex items-center gap-4 border-t border-line px-6 py-4">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Fewer" disabled={qty <= 1} onClick={() => setQty(qty - 1)} className="grid size-14 place-items-center rounded-full border-2 border-line active:bg-field disabled:opacity-40"><Minus size={24} /></button>
            <span className="w-8 text-center text-2xl font-bold tabular-nums">{qty}</span>
            <button type="button" aria-label="More" onClick={() => setQty(qty + 1)} className="grid size-14 place-items-center rounded-full border-2 border-line active:bg-field"><Plus size={24} /></button>
          </div>
          <button
            type="button"
            disabled={missing.length > 0}
            onClick={() => onAdd(selected, qty)}
            className="h-16 flex-1 rounded-2xl bg-pine text-xl font-bold text-white active:bg-pine-deep disabled:bg-line disabled:text-ink-soft"
          >
            {missing.length > 0 ? `Choose ${missing[0]!.name.toLowerCase()}` : `Add to order, ${formatMoney(unit * qty, currency)}`}
          </button>
        </footer>
      </div>
    </div>
  )
}
