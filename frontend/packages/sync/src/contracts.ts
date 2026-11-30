import type { MenuFetcher } from './menuSync'

/** Sprint 1 payload contracts. Field names match the backend exactly. */
export interface OrderItemRequest {
  menu_item_id: string
  quantity: number
  note?: string
  modifiers: { option_id: string }[]
}
export interface CreateOrderRequest {
  shift_id: string
  idempotency_key: string
  items: OrderItemRequest[]
}
export interface OrderResponse { id: string; status?: string }

interface PaymentBase { order_id: string; amount: string; idempotency_key: string }
export interface CashPaymentRequest extends PaymentBase { method: 'cash'; tendered_amount: string }
export interface MpesaManualPaymentRequest extends PaymentBase {
  method: 'mpesa_manual'
  phone_number: string
  mpesa_receipt_code: string
}
export type CreatePaymentRequest = CashPaymentRequest | MpesaManualPaymentRequest
export interface PaymentResponse {
  id: string
  /** 'pending_verification' for manual M-PESA: do not block the UI waiting for it. */
  status: 'completed' | 'pending_verification' | (string & {})
}

export interface ApiClient {
  fetchMenu: MenuFetcher
  createOrder(body: CreateOrderRequest): Promise<OrderResponse>
  createPayment(body: CreatePaymentRequest): Promise<PaymentResponse>
}

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
  /** Network down (0), timeouts, rate limits and server errors are worth retrying with the SAME key. */
  get retryable() {
    return this.status === 0 || this.status === 408 || this.status === 429 || this.status >= 500
  }
}

/** Money on the wire is a decimal string ("1500.00"). Locally it is integer cents. */
export const toDecimal = (minor: number) => (minor / 100).toFixed(2)
