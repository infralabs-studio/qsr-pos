import type { MenuCategory } from '@pos/sync'

export function CategoryTabs({ categories, activeId, onSelect }: { categories: MenuCategory[]; activeId?: string; onSelect: (id: string) => void }) {
  return (
    <nav aria-label="Menu categories" className="flex shrink-0 gap-2 overflow-x-auto px-4 pb-3">
      {categories.map((c) => {
        const active = c.id === activeId
        return (
          <button
            key={c.id}
            type="button"
            aria-current={active}
            onClick={() => onSelect(c.id)}
            className={`min-h-12 shrink-0 rounded-full px-5 text-lg font-semibold ${active ? 'bg-pine text-white' : 'bg-paper text-ink active:bg-line'}`}
          >
            {c.name}
          </button>
        )
      })}
    </nav>
  )
}
