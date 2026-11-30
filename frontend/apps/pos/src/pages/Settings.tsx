import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { flushOutbox, retryFailed, syncMenu, useMenu, useOutboxIssues, usePendingCount } from '@pos/sync'
import { api, apiLabel } from '../api/client'
import { PageHeader } from '../components/PageHeader'
import { btnGhost, btnPrimary, card } from '../ui'

export function Settings() {
  const menu = useMenu()
  const pending = usePendingCount()
  const issues = useOutboxIssues()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  async function syncNow() {
    setBusy(true)
    const r = await syncMenu(api.fetchMenu).catch((e: Error) => ({ source: 'cache' as const, reason: e.message }))
    await flushOutbox(api)
    setMsg(r.source === 'network' ? 'Menu is up to date and queued items were sent.' : `Could not reach the server: ${r.reason ?? 'offline'}. Still using the saved menu.`)
    setBusy(false)
  }

  const row = (k: string, v: string) => (
    <div className="flex justify-between gap-6 py-3 text-lg"><dt className="text-ink-soft">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
  )

  return (
    <>
      <PageHeader title="Settings" />
      <div className="grid flex-1 grid-cols-2 content-start gap-6 overflow-y-auto px-6 pb-6">
        <section className={card}>
          <h2 className="text-xl font-bold">Restaurant</h2>
          <dl className="divide-y divide-line">
            {row('Name', 'Kula')}
            {row('Currency', menu.currency)}
            {row('VAT', `${Math.round(menu.taxRate * 100)}%`)}
          </dl>
        </section>
        <section className={card}>
          <h2 className="text-xl font-bold">Sync</h2>
          <dl className="divide-y divide-line">
            {row('Server', apiLabel)}
            {row('Menu version', menu.version ?? 'None')}
            {row('Last menu sync', menu.syncedAt ? new Date(menu.syncedAt).toLocaleString('en-KE') : 'Never')}
            {row('Waiting to send', String(pending))}
          </dl>
          <button type="button" disabled={busy} onClick={() => void syncNow()} className={`${btnPrimary} mt-4`}><RefreshCw size={20} /> Sync now</button>
          {msg && <p role="status" className="mt-3 text-base text-ink-soft">{msg}</p>}
        </section>
        {issues.length > 0 && (
          <section className={`${card} col-span-2`}>
            <h2 className="text-xl font-bold">Needs attention</h2>
            <p className="mb-3 text-base text-ink-soft">The server refused these. Retrying sends them again with the same key.</p>
            <ul className="space-y-2">
              {issues.map((r) => <li key={r.id} className="rounded-xl bg-chili/10 p-3 text-base"><b>{r.type}</b> {r.id}<br />{r.lastError}</li>)}
            </ul>
            <button type="button" onClick={() => void retryFailed().then(() => flushOutbox(api))} className={`${btnGhost} mt-4`}>Retry all</button>
          </section>
        )}
      </div>
    </>
  )
}
