/** Prices are integer minor units (cents). Format only at the edge. */
export function formatMoney(minor: number, currency: string) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(minor / 100)
}

export function totals(lines: { unitPrice: number; qty: number }[], taxRate: number) {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0)
  const tax = Math.round(subtotal * taxRate)
  return { subtotal, tax, total: subtotal + tax }
}

export const startOfToday = () => new Date().setHours(0, 0, 0, 0)
export const timeLabel = (t: number) => new Date(t).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })
