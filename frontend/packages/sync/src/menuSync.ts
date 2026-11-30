import { db, type StoredMenuMeta } from './db'
import type { MenuPayload } from './types'

export type MenuFetcher = (opts: {
  signal: AbortSignal
  /** Version currently cached, so the server can answer "not modified". */
  knownVersion?: string
}) => Promise<MenuPayload | { notModified: true }>

export interface SyncResult {
  source: 'network' | 'cache'
  version: string
  syncedAt: number
  /** Why we fell back to cache, when source === 'cache'. */
  reason?: string
}

export async function getCachedMenuMeta(): Promise<StoredMenuMeta | undefined> {
  return (await db.meta.get('menu'))?.value as StoredMenuMeta | undefined
}

function assertPayload(p: MenuPayload) {
  if (!p || !Array.isArray(p.categories) || !Array.isArray(p.items) || !Array.isArray(p.modifierGroups)) {
    throw new Error('Menu payload is malformed')
  }
}

/** Replace the cached menu atomically: either all tables update or none do. */
async function storeMenu(p: MenuPayload): Promise<StoredMenuMeta> {
  assertPayload(p)
  const meta: StoredMenuMeta = {
    version: p.version,
    currency: p.currency,
    taxRate: p.taxRate,
    syncedAt: Date.now(),
  }
  await db.transaction('rw', [db.meta, db.categories, db.items, db.modifierGroups], async () => {
    await Promise.all([db.categories.clear(), db.items.clear(), db.modifierGroups.clear()])
    await Promise.all([
      db.categories.bulkPut(p.categories),
      db.items.bulkPut(p.items),
      db.modifierGroups.bulkPut(p.modifierGroups),
    ])
    await db.meta.put({ key: 'menu', value: meta })
  })
  return meta
}

/**
 * Pull the menu from the backend and cache it. If the network fails or times
 * out, fall back to the last good cache so the till keeps working. Throws only
 * when there is no cache at all (first ever login while offline).
 */
export async function syncMenu(fetcher: MenuFetcher, opts: { timeoutMs?: number } = {}): Promise<SyncResult> {
  const cached = await getCachedMenuMeta()
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), opts.timeoutMs ?? 6000)
  try {
    const res = await fetcher({ signal: ctl.signal, knownVersion: cached?.version })
    if ('notModified' in res) {
      if (!cached) throw new Error('Server said "not modified" but nothing is cached')
      const meta = { ...cached, syncedAt: Date.now() }
      await db.meta.put({ key: 'menu', value: meta })
      return { source: 'network', version: meta.version, syncedAt: meta.syncedAt }
    }
    const meta = await storeMenu(res)
    return { source: 'network', version: meta.version, syncedAt: meta.syncedAt }
  } catch (err) {
    if (cached) {
      return {
        source: 'cache',
        version: cached.version,
        syncedAt: cached.syncedAt,
        reason: err instanceof Error ? err.message : String(err),
      }
    }
    throw new Error('No saved menu on this device. Connect to the internet once to load it.')
  } finally {
    clearTimeout(timer)
  }
}
