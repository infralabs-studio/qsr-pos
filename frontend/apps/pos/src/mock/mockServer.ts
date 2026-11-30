import { ApiError, uuidv4, type ApiClient, type OrderResponse, type PaymentResponse } from '@pos/sync'
import { mockFetchMenu } from './menuPayload'

/** Behaves like the real backend contract: the same idempotency_key always returns the same answer. */
const seen = new Map<string, unknown>()
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function gate() {
  await wait(400)
  if (!navigator.onLine || new URLSearchParams(location.search).has('offline')) throw new ApiError(0, 'Network unreachable')
}

export const mockClient: ApiClient = {
  fetchMenu: mockFetchMenu,
  async createOrder(body) {
    await gate()
    const prev = seen.get(body.idempotency_key) as OrderResponse | undefined
    if (prev) return prev
    const res: OrderResponse = { id: uuidv4(), status: 'open' }
    seen.set(body.idempotency_key, res)
    return res
  },
  async createPayment(body) {
    await gate()
    const prev = seen.get(body.idempotency_key) as PaymentResponse | undefined
    if (prev) return prev
    const res: PaymentResponse = { id: uuidv4(), status: body.method === 'mpesa_manual' ? 'pending_verification' : 'completed' }
    seen.set(body.idempotency_key, res)
    return res
  },
}
