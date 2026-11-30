import { useState } from 'react'
import { Delete } from 'lucide-react'
import { openShift, syncMenu } from '@pos/sync'
import { api } from '../api/client'
import type { Session } from '../session'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'] as const

/** Clock-in. Every order must belong to a shift (shift_id), so signing in opens the shift. */
export function LoginScreen({ onSignedIn }: { onSignedIn: (s: Session) => void }) {
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    setBusy(true)
    setError(null)
    try {
      // Week 1: any 4-digit PIN works. Real PIN check goes here.
      await syncMenu(api.fetchMenu)
      const cashier = 'Amina'
      const shift = await openShift(cashier)
      onSignedIn({ cashier, shiftId: shift.id, openedAt: shift.openedAt })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not clock in')
      setPin('')
    } finally {
      setBusy(false)
    }
  }

  function press(key: (typeof KEYS)[number]) {
    if (busy) return
    setError(null)
    if (key === 'clear') return setPin('')
    if (key === 'back') return setPin((p) => p.slice(0, -1))
    const next = (pin + key).slice(0, 4)
    setPin(next)
    if (next.length === 4) void submit()
  }

  return (
    <main className="grid h-dvh grid-cols-2 bg-pine-deep text-white">
      <section className="flex flex-col justify-between p-12">
        <div>
          <div className="flex items-center gap-4">
            <div className="grid size-16 place-items-center rounded-2xl bg-marigold text-4xl font-extrabold text-ink">K</div>
            <h1 className="text-6xl font-extrabold tracking-wide">KULA</h1>
          </div>
          <p className="mt-3 text-xl text-white/70">Restaurant POS</p>
        </div>
        <p className="max-w-sm text-xl text-white/85" aria-live="polite">
          {busy ? 'Clocking you in and loading the menu…' : error ?? 'Enter your PIN to clock in and start your shift.'}
        </p>
      </section>

      <section className="flex items-center justify-center bg-field p-8 text-ink">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex justify-center gap-4" aria-label={`${pin.length} of 4 digits entered`}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`size-5 rounded-full border-2 border-pine ${i < pin.length ? 'bg-pine' : ''}`} />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {KEYS.map((k) => (
              <button
                key={k}
                type="button"
                disabled={busy}
                onClick={() => press(k)}
                aria-label={k === 'back' ? 'Delete last digit' : k === 'clear' ? 'Clear PIN' : k}
                className="grid h-20 place-items-center rounded-2xl bg-paper text-3xl font-semibold shadow-sm active:bg-line disabled:opacity-50"
              >
                {k === 'back' ? <Delete size={28} /> : k === 'clear' ? <span className="text-xl">Clear</span> : k}
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
