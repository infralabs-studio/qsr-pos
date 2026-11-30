import type { ReactNode } from 'react'
import { AlertTriangle, Check, Clock } from 'lucide-react'
import type { OutboxRow } from '@pos/sync'

export function Page({ children }: { children: ReactNode }) {
  return <div className="h-full space-y-5 overflow-y-auto px-5 pb-6">{children}</div>
}

export function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-paper p-5 ${className}`}>
      {title && <h3 className="mb-3 text-lg font-bold">{title}</h3>}
      {children}
    </section>
  )
}

export function Stat({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-5">
      <div className="flex items-center gap-2 text-ink-soft">
        {icon}
        <span className="text-base">{label}</span>
      </div>
      <p className="mt-2 text-3xl font-extrabold tabular-nums">{value}</p>
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-line p-8 text-center text-lg text-ink-soft">{children}</p>
}

/** Sync state of one queued request. Icon + text, never colour alone. */
export function SyncChip({ row }: { row?: OutboxRow }) {
  let text = 'Saved'
  let tone = 'bg-field text-ink-soft'
  let icon = <Check size={16} aria-hidden />
  if (row?.status === 'failed') {
    text = 'Needs attention'
    tone = 'bg-chili text-white'
    icon = <AlertTriangle size={16} aria-hidden />
  } else if (row?.status === 'pending') {
    text = 'Waiting to sync'
    tone = 'bg-marigold text-ink'
    icon = <Clock size={16} aria-hidden />
  } else if (row?.serverStatus === 'pending_verification') {
    text = 'Pending verification'
    tone = 'bg-marigold/40 text-ink'
    icon = <Clock size={16} aria-hidden />
  } else if (row?.status === 'synced') {
    text = 'Synced'
    tone = 'bg-pine/10 text-pine-deep'
  }
  return (
    <span className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${tone}`}>
      {icon}
      {text}
    </span>
  )
}
