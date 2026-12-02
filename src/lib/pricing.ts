import { DELIVERY_FEE, DISCOUNT_RATE, FREE_DELIVERY_THRESHOLD } from './constants'

export type PriceQuote = {
  deliveryFee: number
  discount: number
  total: number
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

export function quoteCart(subtotal: number): PriceQuote {
  if (subtotal >= FREE_DELIVERY_THRESHOLD) {
    const discount = roundMoney(subtotal * DISCOUNT_RATE)
    return { deliveryFee: 0, discount, total: roundMoney(subtotal - discount) }
  }
  const deliveryFee = subtotal <= 0 ? 0 : DELIVERY_FEE
  return { deliveryFee, discount: 0, total: roundMoney(subtotal + deliveryFee) }
}

export function formatINR(value: number): string {
  return `₹${Number.isInteger(value) ? value : value.toFixed(2)}`
}
