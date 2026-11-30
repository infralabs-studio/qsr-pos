import { useEffect, useState } from 'react'
import { seedDemoInventory } from '@pos/sync'
import { LoginScreen } from './components/LoginScreen'
import { Sidebar } from './components/Sidebar'
import { useBackgroundSync } from './hooks/useBackgroundSync'
import type { Page } from './pages'
import { Dashboard } from './pages/Dashboard'
import { Inventory } from './pages/Inventory'
import { Orders } from './pages/Orders'
import { Payments } from './pages/Payments'
import { Reports } from './pages/Reports'
import { Settings } from './pages/Settings'
import { Shifts } from './pages/Shifts'
import { SessionContext, type Session } from './session'

function Shell({ onEndShift }: { onEndShift: () => void }) {
  const [page, setPage] = useState<Page>('orders')
  useBackgroundSync()
  useEffect(() => { void seedDemoInventory() }, [])

  return (
    <div className="flex h-dvh">
      <Sidebar page={page} onNavigate={setPage} />
      <main className="flex min-w-0 flex-1 flex-col">
        {page === 'dashboard' && <Dashboard />}
        {page === 'orders' && <Orders />}
        {page === 'inventory' && <Inventory />}
        {page === 'payments' && <Payments />}
        {page === 'shifts' && <Shifts onEndShift={onEndShift} />}
        {page === 'reports' && <Reports />}
        {page === 'settings' && <Settings />}
      </main>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  if (!session) return <LoginScreen onSignedIn={setSession} />
  return (
    <SessionContext.Provider value={session}>
      <Shell onEndShift={() => setSession(null)} />
    </SessionContext.Provider>
  )
}
