import type { ReactNode } from 'react'
import { StatusChip } from './StatusChip'

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="flex min-h-20 shrink-0 items-center justify-between gap-4 px-6 py-3">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="text-base text-ink-soft">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {children}
        <StatusChip />
      </div>
    </header>
  )
}
