import type { MenuFetcher, MenuPayload } from '@pos/sync'

export const MOCK_VERSION = '2026-11-29.1'
const sh = (shillings: number) => shillings * 100
// UUID-shaped ids, like the real backend sends.
let n = 0
const uid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`
const opt = (name: string, delta = 0) => ({ id: uid(), name, priceDelta: sh(delta) })
/** Photos live in apps/pos/public/food/<slug>.jpg. Missing files fall back to a lettered tile. */
const item = (slug: string, categoryId: string, name: string, price: number, modifierGroupIds: string[] = [], available = true) => ({
  id: uid(), categoryId, name, price: sh(price), available, modifierGroupIds, imageUrl: `/food/${slug}.jpg`,
})

const payload: MenuPayload = {
  version: MOCK_VERSION,
  currency: 'KES',
  taxRate: 0.16,
  categories: [
    { id: 'breakfast', name: 'Breakfast', sort: 1 },
    { id: 'grill', name: 'Grill', sort: 2 },
    { id: 'mains', name: 'Mains', sort: 3 },
    { id: 'sides', name: 'Sides', sort: 4 },
    { id: 'drinks', name: 'Drinks', sort: 5 },
  ],
  modifierGroups: [
    { id: 'sugar', name: 'Sugar', min: 1, max: 1, options: [opt('No sugar'), opt('Less sugar'), opt('Normal sugar')] },
    { id: 'egg-style', name: 'Style', min: 1, max: 1, options: [opt('Fried'), opt('Scrambled'), opt('Boiled')] },
    { id: 'egg-extra', name: 'Add-ons', min: 0, max: 2, options: [opt('Sausage', 80), opt('Avocado', 60)] },
    { id: 'cut', name: 'Cut', min: 1, max: 1, options: [opt('Ribs'), opt('Leg'), opt('Mixed', 50)] },
    { id: 'grill-side', name: 'Served with', min: 1, max: 1, options: [opt('Kachumbari'), opt('Ugali', 100), opt('Chips', 150)] },
    { id: 'fish-style', name: 'Cooked', min: 1, max: 1, options: [opt('Fried'), opt('Grilled')] },
    { id: 'pilau-extra', name: 'Extras', min: 0, max: 2, options: [opt('Kachumbari', 50), opt('Extra meat', 150)] },
    { id: 'protein', name: 'Protein', min: 1, max: 1, options: [opt('Sukuma only'), opt('Beef stew', 150), opt('Fish stew', 250)] },
    { id: 'flavour', name: 'Flavour', min: 1, max: 1, options: [opt('Passion'), opt('Mango'), opt('Tamarind')] },
  ],
  items: [
    item('chai', 'breakfast', 'Chai masala', 120, ['sugar']),
    item('mandazi', 'breakfast', 'Mandazi (4)', 150),
    item('eggs', 'breakfast', 'Eggs your way', 250, ['egg-style', 'egg-extra']),
    item('nyama-choma', 'grill', 'Nyama choma, ½ kg', 900, ['cut', 'grill-side']),
    item('chicken', 'grill', 'Chicken quarter', 650, ['grill-side']),
    item('tilapia', 'grill', 'Whole tilapia', 850, ['fish-style', 'grill-side']),
    item('pilau', 'mains', 'Pilau beef', 450, ['pilau-extra']),
    item('ugali-sukuma', 'mains', 'Ugali sukuma', 300, ['protein']),
    item('githeri', 'mains', 'Githeri special', 350),
    item('matoke', 'mains', 'Matoke beef', 400, [], false),
    item('chips', 'sides', 'Chips', 250),
    item('kachumbari', 'sides', 'Kachumbari', 100),
    item('sukuma-wiki', 'sides', 'Sukuma wiki', 120),
    item('chapati', 'sides', 'Chapati', 50),
    item('juice', 'drinks', 'Fresh juice', 200, ['flavour']),
    item('soda', 'drinks', 'Soda', 100),
    item('water', 'drinks', 'Water, 500 ml', 80),
  ],
}

/** Pretends to be the backend. Offline test: DevTools > Network > Offline, or add ?offline to the URL. */
export const mockFetchMenu: MenuFetcher = async ({ signal, knownVersion }) => {
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, 700)
    signal.addEventListener('abort', () => { clearTimeout(t); reject(new Error('Request timed out')) })
  })
  if (!navigator.onLine || new URLSearchParams(location.search).has('offline')) throw new Error('Network unreachable')
  if (knownVersion === MOCK_VERSION) return { notModified: true }
  return payload
}
