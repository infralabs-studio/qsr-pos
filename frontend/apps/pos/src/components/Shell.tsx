import { useEffect, useRef, useState } from 'react'
import { LogOut } from 'lucide-react'
import { flushOutbox, syncMenu, useMenu, useOnline, usePendingCount, useShift } from '@pos/sync'
import { apiPost, fetchMenu } from '../api'
import type { Ctx } from '../lib/ctx'
import type { Session } from './LoginScreen'
import { NAV, Sidebar, type View } from './Sidebar'
import { StatusChip } from './StatusChip'
import { DashboardView } from '../views/DashboardView'
import { MenuView } from '../views/MenuView'
import { OrdersView } from '../views/OrdersView'
import { InventoryView } from '../views/InventoryView'
import { PaymentsView } from '../views/PaymentsView'
import { ShiftsView } from '../views/ShiftsView'
import { ReportsView } from '../views/ReportsView'
import { SettingsView } from '../views/SettingsView'

export function Shell({ session, onSignOut }: { session: Session; onSignOut: () => void }) {
  const menu = useMenu()
  const shift = useShift()
  const online = useOnline()
  const pending = usePendingCount()
  const [view, setView] = useState<View>('dashboard')
  const [toast, setToast] = useState<string | null>(null)

  // Back online: refresh the menu quietly. The grid updates live from IndexedDB.
  const firstRun = useRef(true)
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false
      return
    }
    if (online) void syncMenu(fetchMenu)
  }, [online])

  // While online, keep sending queued orders and payments. Same idempotency keys on every retry.
  useEffect(() => {
    if (!online) return
    const send = () => void flushOutbox(apiPost).catch(() => {})
    send()
    const t = setInterval(send, 20000)
    return () => clearInterval(t)
  }, [online])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  if (!menu.ready || !shift) return <p className="p-8 text-xl">Loading…</p>

  const ctx: Ctx = { menu, shift, cashier: session.cashier, notify: setToast, go: setView, signOut: onSignOut }
  const title = NAV.find((n) => n.id === view)?.label

  return (
    <div className="flex h-dvh">
      <Sidebar view={view} onChange={setView} shiftStartedAt={shift.startedAt} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between px-5">
          <h2 className="text-2xl font-bold">{title}</h2>
          <div className="flex items-center gap-3">
            <StatusChip online={online} pending={pending} />
            <span className="text-base font-semibold">{session.cashier}</span>
            <button type="button" aria-label="Sign out" onClick={onSignOut} className="grid size-12 place-items-center rounded-xl text-ink-soft active:bg-line">
              <LogOut size={22} aria-hidden />
            </button>
          </div>
        </header>

        <main className="relative min-h-0 flex-1">
          {view === 'dashboard' && <DashboardView ctx={ctx} />}
          {view === 'menu' && <MenuView ctx={ctx} />}
          {view === 'orders' && <OrdersView ctx={ctx} />}
          {view === 'inventory' && <InventoryView ctx={ctx} />}
          {view === 'payments' && <PaymentsView ctx={ctx} />}
          {view === 'shifts' && <ShiftsView ctx={ctx} />}
          {view === 'reports' && <ReportsView ctx={ctx} />}
          {view === 'settings' && <SettingsView ctx={ctx} />}
        </main>
      </div>

      {toast && (
        <p role="status" className="rise fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full bg-ink px-6 py-3 text-lg font-semibold text-white shadow-lg">
          {toast}
        </p>
      )}
    </div>
  )
}
