import { ApiError, type ApiClient, type CreateOrderRequest, type CreatePaymentRequest, type MenuFetcher, type OrderResponse, type PaymentResponse } from '@pos/sync'
import { mockClient } from '../mock/mockServer'

const BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
const TOKEN = import.meta.env.VITE_API_TOKEN

function headers(extra: Record<string, string> = {}) {
  return { 'Content-Type': 'application/json', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}), ...extra }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, { method: 'POST', headers: headers(), body: JSON.stringify(body) })
  } catch (e) {
    throw new ApiError(0, e instanceof Error ? e.message : 'Network error') // retryable
  }
  if (!res.ok) throw new ApiError(res.status, (await res.text().catch(() => '')) || res.statusText)
  return res.json() as Promise<T>
}

const fetchMenu: MenuFetcher = async ({ signal, knownVersion }) => {
  const res = await fetch(`${BASE}/api/pos/menu/`, {
    signal,
    headers: headers(knownVersion ? { 'If-None-Match': knownVersion } : {}),
  })
  if (res.status === 304) return { notModified: true }
  if (!res.ok) throw new Error(`Menu request failed (${res.status})`)
  return res.json()
}

const realClient: ApiClient = {
  fetchMenu,
  // Same idempotency_key on every retry. The backend de-duplicates on it.
  createOrder: (body: CreateOrderRequest) => post<OrderResponse>('/api/pos/orders/', body),
  createPayment: (body: CreatePaymentRequest) => post<PaymentResponse>('/api/pos/payments/', body),
}

/** Real backend when VITE_API_URL is set, otherwise the in-browser mock. */
export const api: ApiClient = BASE ? realClient : mockClient
export const apiLabel = BASE ?? 'Mock server (no VITE_API_URL set)'
