import { useEffect, useState } from 'react'

export function formatDuration(ms: number) {
  const mins = Math.max(0, Math.floor(ms / 60000))
  return `${Math.floor(mins / 60)}h ${mins % 60}m`
}
export const formatTime = (ts: number) =>
  new Date(ts).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })
export const formatDateTime = (ts: number) =>
  new Date(ts).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** Re-renders on an interval so clocks and durations stay current. */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}
