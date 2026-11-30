import { Wifi, WifiOff } from 'lucide-react'
import { useOnline, usePendingCount } from '@pos/sync'
import { Chip } from './Chip'

/** Connectivity is never colour-only: icon + text, and the unsynced count is always visible. */
export function StatusChip() {
  const online = useOnline()
  const pending = usePendingCount()
  return (
    <div className="flex items-center gap-2">
      {pending > 0 && <Chip tone="warn">{pending} waiting to sync</Chip>}
      <Chip tone={online ? 'ok' : 'warn'}>
        {online ? <Wifi size={16} /> : <WifiOff size={16} />}
        {online ? 'Online' : 'Offline, using saved data'}
      </Chip>
    </div>
  )
}
