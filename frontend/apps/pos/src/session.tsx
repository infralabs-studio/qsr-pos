import { createContext, useContext } from 'react'

export interface Session { cashier: string; shiftId: string; openedAt: number }
export const SessionContext = createContext<Session | null>(null)
export function useSession() {
  const s = useContext(SessionContext)
  if (!s) throw new Error('useSession must be used inside a signed-in session')
  return s
}
