import { useEffect, useRef } from 'react'
import { flushOutbox, syncMenu, useOnline, usePendingCount } from '@pos/sync'
import { api } from '../api/client'

/** Sends queued orders/payments whenever they appear, when the network returns, and every 20 s while any are waiting. */
export function useBackgroundSync() {
  const online = useOnline()
  const pending = usePendingCount()

  useEffect(() => {
    if (online && pending > 0) void flushOutbox(api)
  }, [online, pending])

  useEffect(() => {
    if (!online || pending === 0) return
    const t = setInterval(() => void flushOutbox(api), 20000)
    return () => clearInterval(t)
  }, [online, pending])

  // Refresh the menu quietly when the connection comes back.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (online) void syncMenu(api.fetchMenu)
  }, [online])
}
