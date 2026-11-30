import { useEffect, useState } from 'react'

/** "3h 25m" since a timestamp, refreshed every 15 s. */
export function useElapsed(since: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000)
    return () => clearInterval(t)
  }, [])
  const mins = Math.max(0, Math.floor((now - since) / 60000))
  return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`
}
