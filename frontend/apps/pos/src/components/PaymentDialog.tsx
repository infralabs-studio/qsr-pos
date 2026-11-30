import { useState } from 'react'
import { Banknote, Smartphone } from 'lucide-react'
import { uuidv4, type PaymentDraft } from '@pos/sync'
import { formatMoney } from '../lib/money'
import { btnGhost, btnPrimary, inputCls } from '../ui'

interface Props {
  title: string
  total: number
  currency: string
  onCancel: () => void
  onConfirm: (payment: PaymentDraft) => Promise<void>
}

const ceil = (v: number, step: number) => Math.ceil(v / step) * step

export function PaymentDialog({ title, total, currency, onCancel, onConfirm }: Props) {
  const [method, setMethod] = useState<'cash' | 'mpesa_manual'>('cash')
  // One key for this payment attempt. A double-click or a retry sends the same key, so it cannot charge twice.
  const [key] = useState(() => uuidv4())
  const [tendered, setTendered] = useState('')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const tenderedMinor = Math.round((parseFloat(tendered) || 0) * 100)
  const phoneOk = /^0[17]\d{8}$/.test(phone)
  const codeOk = /^[A-Z0-9]{10}$/.test(code)
  const valid = method === 'cash' ? tenderedMinor >= total : phoneOk && codeOk
  const quick = [...new Set([total, ceil(total, 10000), ceil(total, 50000), ceil(total, 100000)])]

  async function confirm() {
    if (busy || !valid) return
    setBusy(true)
    setError(null)
    try {
      await onConfirm(
        method === 'cash'
          ? { id: key, method, tenderedAmount: tenderedMinor }
          : { id: key, method, phoneNumber: phone, mpesaReceiptCode: code },
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the payment')
      setBusy(false)
    }
  }

  const tab = (m: typeof method, label: string, Icon: typeof Banknote) => (
    <button
      type="button"
      aria-pressed={method === m}
      onClick={() => setMethod(m)}
      className={`flex h-16 flex-1 items-center justify-center gap-2 rounded-xl border-2 text-lg font-semibold ${method === m ? 'border-pine bg-pine text-white' : 'border-line bg-paper active:bg-field'}`}
    >
      <Icon size={22} /> {label}
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-6">
      <div role="dialog" aria-label={title} className="rise w-full max-w-lg rounded-3xl bg-paper p-6 shadow-2xl">
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="mt-1 flex items-baseline justify-between text-ink-soft">
          Amount due <span className="text-4xl font-extrabold tabular-nums text-ink">{formatMoney(total, currency)}</span>
        </p>

        <div className="mt-5 flex gap-3">{tab('cash', 'Cash', Banknote)}{tab('mpesa_manual', 'M-PESA', Smartphone)}</div>

        {method === 'cash' ? (
          <div className="mt-5 space-y-3">
            <label className="block text-base font-semibold">
              Cash received
              <input inputMode="decimal" value={tendered} onChange={(e) => setTendered(e.target.value.replace(/[^\d.]/g, ''))} className={`${inputCls} mt-1 text-2xl tabular-nums`} placeholder="0" />
            </label>
            <div className="flex flex-wrap gap-2">
              {quick.map((q) => (
                <button key={q} type="button" onClick={() => setTendered(String(q / 100))} className={`${btnGhost} min-h-12`}>
                  {q === total ? 'Exact' : formatMoney(q, currency)}
                </button>
              ))}
            </div>
            <p className="text-xl font-semibold tabular-nums">
              {tenderedMinor >= total ? `Change due ${formatMoney(tenderedMinor - total, currency)}` : 'Enter at least the amount due'}
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            <label className="block text-base font-semibold">
              Customer phone number
              <input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} className={`${inputCls} mt-1 tabular-nums`} placeholder="0712345678" />
            </label>
            <label className="block text-base font-semibold">
              M-PESA receipt code
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))} className={`${inputCls} mt-1 tracking-widest`} placeholder="QGH7XXXXXX" />
            </label>
            <p className="text-sm text-ink-soft">Copy the code from the customer’s M-PESA message. It is checked later, so you can take the next order straight away.</p>
          </div>
        )}

        {error && <p role="alert" className="mt-3 text-base font-semibold text-chili">{error}</p>}

        <div className="mt-6 grid grid-cols-[1fr_1.6fr] gap-3">
          <button type="button" onClick={onCancel} disabled={busy} className={`${btnGhost} h-16`}>Cancel</button>
          <button type="button" onClick={confirm} disabled={!valid || busy} className={`${btnPrimary} h-16 text-xl font-bold`}>Confirm payment</button>
        </div>
      </div>
    </div>
  )
}
