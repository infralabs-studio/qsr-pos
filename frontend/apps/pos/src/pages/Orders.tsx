import { useState } from 'react'
import { MenuManager } from '../components/MenuManager'
import { OrderHistory } from '../components/OrderHistory'
import { PageHeader } from '../components/PageHeader'
import { TakeOrder } from '../components/TakeOrder'

const TABS = [
  { id: 'take', label: 'Take order' },
  { id: 'menu', label: 'Menu' },
  { id: 'history', label: 'History' },
] as const

export function Orders() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('take')
  return (
    <>
      <PageHeader title="Orders">
        <div role="tablist" className="flex rounded-full bg-paper p-1">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)} className={`min-h-12 rounded-full px-5 text-lg font-semibold ${tab === t.id ? 'bg-pine text-white' : 'text-ink-soft'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </PageHeader>
      {tab === 'take' && <TakeOrder />}
      {tab === 'menu' && <MenuManager />}
      {tab === 'history' && <OrderHistory />}
    </>
  )
}
