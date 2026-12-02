import { FREE_DELIVERY_THRESHOLD, MAX_LINE_QUANTITY, OTC_BRIDGE_IDS } from './constants'
import { roundMoney } from './pricing'
import type { CartItem, Medicine } from '../types'

export function lineCap(medicine: Medicine): number {
  return Math.max(0, Math.min(MAX_LINE_QUANTITY, medicine.stock))
}

export function remainingForFreeDelivery(subtotal: number): number {
  return roundMoney(Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal))
}

export function freeDeliveryProgress(subtotal: number): number {
  if (FREE_DELIVERY_THRESHOLD <= 0) return 1
  return Math.min(1, subtotal / FREE_DELIVERY_THRESHOLD)
}

export function clampCartItems(items: CartItem[]): CartItem[] {
  return items
    .map((item) => ({
      ...item,
      quantity: Math.min(item.quantity, lineCap(item.medicine)),
    }))
    .filter((item) => item.quantity > 0)
}

export function upsertLine(items: CartItem[], medicine: Medicine, quantity: number): CartItem[] {
  if (quantity < 1) return items.filter((item) => item.medicine.id !== medicine.id)
  const capped = Math.min(quantity, lineCap(medicine))
  const existing = items.find((item) => item.medicine.id === medicine.id)
  if (!existing) return [...items, { medicine, quantity: capped }]
  return items.map((item) => (item.medicine.id === medicine.id ? { ...item, quantity: capped } : item))
}

export function suggestOtcs(catalogue: Medicine[], items: CartItem[], remaining: number): Medicine[] {
  if (remaining <= 0) return []
  const qtyById = new Map(items.map((item) => [item.medicine.id, item.quantity]))
  return catalogue
    .filter((medicine) => {
      if (medicine.prescription_required) return false
      if (medicine.stock < 1) return false
      if ((qtyById.get(medicine.id) ?? 0) > 0) return false
      return medicine.price <= remaining + 40
    })
    .sort((a, b) => {
      const rank = (id: string) => {
        const index = (OTC_BRIDGE_IDS as readonly string[]).indexOf(id)
        return index === -1 ? 100 : index
      }
      const byPref = rank(a.id) - rank(b.id)
      if (byPref !== 0) return byPref
      return Math.abs(a.price - remaining) - Math.abs(b.price - remaining) || a.price - b.price
    })
    .slice(0, 3)
}

export const CAP_MESSAGE = `Max ${MAX_LINE_QUANTITY} packs per medicine`
export const STOCK_MESSAGE = 'Not enough stock for this item'
