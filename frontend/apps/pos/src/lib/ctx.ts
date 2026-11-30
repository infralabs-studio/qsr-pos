import type { Shift, useMenu } from '@pos/sync'
import type { View } from '../components/Sidebar'

export type MenuData = ReturnType<typeof useMenu>

/** Everything a screen needs from the shell. */
export interface Ctx {
  menu: MenuData
  shift: Shift
  cashier: string
  notify: (message: string) => void
  go: (view: View) => void
  signOut: () => void
}
