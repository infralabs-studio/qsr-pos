import type { ReactNode } from 'react'

const tones = {
  ok: 'bg-pine/10 text-pine-deep',
  warn: 'bg-marigold/40 text-ink',
  bad: 'bg-chili/10 text-chili',
  muted: 'bg-field text-ink-soft',
}
export function Chip({ tone = 'muted', children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${tones[tone]}`}>{children}</span>
}

export const paymentChip = (s: 'unpaid' | 'paid' | 'pending_verification') =>
  s === 'paid' ? <Chip tone="ok">Paid</Chip> : s === 'pending_verification' ? <Chip tone="warn">Pending verification</Chip> : <Chip tone="muted">Unpaid</Chip>

export const syncChip = (s: 'queued' | 'synced' | 'failed') =>
  s === 'synced' ? <Chip tone="ok">Synced</Chip> : s === 'failed' ? <Chip tone="bad">Needs attention</Chip> : <Chip tone="muted">Saved on device</Chip>
