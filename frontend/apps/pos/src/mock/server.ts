import { uuidv4, type ApiPost } from '@pos/sync'

const seen = new Map<string, { id: string; status: string }>()

/**
 * Stand-in for POST /api/pos/orders/ and /api/pos/payments/.
 * Replaying an idempotency_key returns the original record with 200 instead of creating a new one.
 * mpesa_manual answers 201 with status "pending_verification", as the backend will.
 */
export const mockPost: ApiPost = async (path, body, signal) => {
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, 500)
    signal.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new Error('Request timed out'))
    })
  })
  if (!navigator.onLine || new URLSearchParams(location.search).has('offline')) {
    throw new Error('Network unreachable')
  }
  const b = body as { idempotency_key: string; method?: string }
  const prior = seen.get(b.idempotency_key)
  if (prior) return { status: 200, data: prior }
  const rec = path.includes('payments')
    ? { id: uuidv4(), status: b.method === 'mpesa_manual' ? 'pending_verification' : 'completed' }
    : { id: uuidv4(), status: 'open' }
  seen.set(b.idempotency_key, rec)
  return { status: 201, data: rec }
}
