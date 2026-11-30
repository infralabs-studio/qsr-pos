import { BarChart3, ClipboardList, Clock, CreditCard, LayoutDashboard, Package, Settings, Timer, type LucideIcon } from 'lucide-react'
import type { Page } from '../pages'
import { useElapsed } from '../hooks/useElapsed'
import { useSession } from '../session'

const NAV: { id: Page; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'shifts', label: 'Shifts', icon: Clock },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ page, onNavigate }: { page: Page; onNavigate: (p: Page) => void }) {
  const { openedAt } = useSession()
  const elapsed = useElapsed(openedAt)

  return (
    <aside className="flex w-60 shrink-0 flex-col bg-pine-deep text-white">
      <div className="p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-xl bg-marigold text-3xl font-extrabold text-ink">K</div>
          <span className="text-3xl font-extrabold tracking-wide">KULA</span>
        </div>
        <p className="mt-2 text-base text-white/70">Restaurant POS</p>
      </div>

      <nav aria-label="Main" className="flex flex-1 flex-col gap-1 px-3">
        {NAV.map(({ id, label, icon: Icon }) => {
          const active = id === page
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onNavigate(id)}
              className={`flex min-h-14 items-center gap-3 rounded-xl border-l-4 px-4 text-lg font-semibold ${
                active ? 'border-marigold bg-white/10 text-white' : 'border-transparent text-white/75 active:bg-white/10'
              }`}
            >
              <Icon size={22} aria-hidden />
              {label}
            </button>
          )
        })}
      </nav>

      <div className="m-3 rounded-xl bg-white/10 p-4">
        <p className="flex items-center gap-2 text-sm text-white/70">
          <Timer size={16} aria-hidden /> Active Shift
        </p>
        <p className="mt-1 text-2xl font-bold tabular-nums">{elapsed}</p>
      </div>
    </aside>
  )
}
