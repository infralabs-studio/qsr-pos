import { useState } from 'react'
import { flushOutbox, syncMenu } from '@pos/sync'
import { API, apiPost, fetchMenu } from '../api'
import { Card, Page } from '../components/ui'
import type { Ctx } from '../lib/ctx'
import { formatDateTime } from '../lib/time'

export function SettingsView({ ctx }: { ctx: Ctx }) {
  const { menu, notify } = ctx
  const [busy, setBusy] = useState(false)

  async function run(label: string, fn: () => Promise<unknown>) {
    setBusy(true)
    try {
      await fn()
      notify(label)
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  const rows: [string, string][] = [
    ['Venue', 'Kula'],
    ['Signed in as', ctx.cashier],
    ['Server', API ?? 'Mock server (VITE_API_URL not set)'],
    ['Menu version', menu.version ?? 'None'],
    ['Menu last synced', menu.syncedAt ? formatDateTime(menu.syncedAt) : 'Never'],
    ['Currency', menu.currency],
    ['VAT', `${Math.round(menu.taxRate * 100)}%`],
  ]
  const btn = 'h-16 rounded-2xl border-2 border-line px-6 text-xl font-semibold active:bg-field disabled:opacity-50'

  return (
    <Page>
      <Card title="This terminal">
        <dl className="divide-y divide-line">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between py-3 text-lg">
              <dt className="text-ink-soft">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="flex gap-3">
        <button type="button" disabled={busy} className={btn} onClick={() => run('Menu is up to date', () => syncMenu(fetchMenu))}>
          Sync menu now
        </button>
        <button type="button" disabled={busy} className={btn} onClick={() => run('Waiting orders sent', () => flushOutbox(apiPost))}>
          Send waiting orders now
        </button>
      </div>
    </Page>
  )
}
