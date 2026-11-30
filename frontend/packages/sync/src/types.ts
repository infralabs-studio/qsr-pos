/** All money is integer minor units (KES cents). Never floats. */
export interface ModifierOption { id: string; name: string; priceDelta: number }
export interface ModifierGroup {
  id: string
  name: string
  /** 0 = optional. >=1 = required. */
  min: number
  /** 1 = pick one (radio behaviour). >1 = pick several. */
  max: number
  options: ModifierOption[]
}
export interface MenuCategory { id: string; name: string; sort: number }
export interface MenuItem {
  id: string
  categoryId: string
  name: string
  price: number
  available: boolean
  modifierGroupIds: string[]
  station?: string
  /** URL from the backend, or a data: URL for items added on this device. */
  imageUrl?: string
  /** true = added on this tablet and not known to the backend yet. */
  custom?: boolean
}
/** The payload the backend returns after login. */
export interface MenuPayload {
  version: string
  currency: string
  /** e.g. 0.16, applied on top of item prices */
  taxRate: number
  categories: MenuCategory[]
  items: MenuItem[]
  modifierGroups: ModifierGroup[]
}
