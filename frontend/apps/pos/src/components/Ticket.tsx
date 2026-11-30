import { useState } from 'react'
import { Minus, Plus, StickyNote } from 'lucide-react'
import { formatMoney, totals } from '../lib/money'
import { useTicket } from '../store/ticket'
import { btnGhost, btnPrimary, inputCls } from '../ui'

interface Props { currency: string; taxRate: number; onPlace: () => void; onCharge: () => void }

export function Ticket({ currency, taxRate, onPlace, onCharge }: Props) {
  const { lines, inc, dec, clear, setNote } = useTicket()
  const [noteFor, setNoteFor] = useState<string | null>(null)
  const { subtotal, tax, total } = totals(lines, taxRate)
  const empty = lines.length === 0

  return (
    <aside aria-label="Current order" className="flex h-full flex-col border-l border-line bg-paper">
      <header className="flex h-16 items-center justify-between px-5">
        <h2 className="text-xl font-bold">Current order</h2>
        {!empty && <button type="button" onClick={clear} className="h-12 rounded-xl px-3 text-base font-semibold text-chili active:bg-field">Clear</button>}
      </header>

      <ul className="flex-1 divide-y divide-line overflow-y-auto border-t border-line">
        {empty && <li className="p-6 text-lg text-ink-soft">Tap an item to start the order.</li>}
        {lines.map((l) => (
          <li key={l.key} className="px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex shrink-0 items-center gap-1">
                <button type="button" aria-label={`Remove one ${l.name}`} onClick={() => dec(l.key)} className="grid size-12 place-items-center rounded-full border-2 border-line active:bg-field"><Minus size={20} /></button>
                {/* key on qty re-mounts the span so the flash replays on every change */}
                <span key={l.qty} className="tick w-8 text-center text-xl font-bold tabular-nums">{l.qty}</span>
                <button type="button" aria-label={`Add one ${l.name}`} onClick={() => inc(l.key)} className="grid size-12 place-items-center rounded-full border-2 border-line active:bg-field"><Plus size={20} /></button>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-lg font-semibold">{l.name}</p>
                {l.modifiers.length > 0 && <p className="truncate text-sm text-ink-soft">{l.modifiers.map((m) => m.name).join(', ')}</p>}
                {l.note && noteFor !== l.key && <p className="truncate text-sm italic text-ink-soft">{l.note}</p>}
              </div>
              <button type="button" aria-label={`Note for ${l.name}`} onClick={() => setNoteFor(noteFor === l.key ? null : l.key)} className="grid size-12 place-items-center rounded-full text-ink-soft active:bg-field"><StickyNote size={20} /></button>
              <span className="w-20 text-right text-lg font-semibold tabular-nums">{formatMoney(l.unitPrice * l.qty, currency)}</span>
            </div>
            {noteFor === l.key && (
              <input autoFocus value={l.note ?? ''} onChange={(e) => setNote(l.key, e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setNoteFor(null)} onBlur={() => setNoteFor(null)} placeholder="e.g. Extra napkins" className={`${inputCls} mt-2`} />
            )}
          </li>
        ))}
      </ul>

      <footer className="border-t-2 border-dashed border-line p-5">
        <dl className="space-y-1 text-base text-ink-soft">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatMoney(subtotal, currency)}</dd></div>
          <div className="flex justify-between"><dt>VAT {Math.round(taxRate * 100)}%</dt><dd className="tabular-nums">{formatMoney(tax, currency)}</dd></div>
        </dl>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-xl font-bold">Total</span>
          <span key={total} className="tick text-4xl font-extrabold tabular-nums">{formatMoney(total, currency)}</span>
        </div>
        <div className="mt-4 grid grid-cols-[1fr_1.4fr] gap-3">
          <button type="button" disabled={empty} onClick={onPlace} className={`${btnGhost} h-16`}>Place order</button>
          <button type="button" disabled={empty} onClick={onCharge} className={`${btnPrimary} h-16 text-xl font-bold`}>Charge</button>
        </div>
      </footer>
    </aside>
  )
}
