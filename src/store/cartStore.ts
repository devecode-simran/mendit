import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CART_STORAGE_KEY } from '../lib/constants'
import {
  CAP_MESSAGE,
  STOCK_MESSAGE,
  clampCartItems,
  lineCap,
  remainingForFreeDelivery,
  upsertLine,
} from '../lib/cartMath'
import { quoteCart, roundMoney } from '../lib/pricing'
import { track, trackOnce } from './analytics'
import { CartSyncError, syncCartLine } from '../services/cartApi'
import type { CartItem, Medicine } from '../types'

export type CartMutationResult =
  | { ok: true; quantity: number }
  | { ok: false; code: 'cap' | 'stock' | 'sync'; message: string; quantity: number }

type CartState = {
  items: CartItem[]
  pending: Record<string, boolean>
  syncGen: Record<string, number>
  addItem: (medicine: Medicine, quantity?: number) => Promise<CartMutationResult>
  setQuantity: (medicine: Medicine, quantity: number) => Promise<CartMutationResult>
  removeItem: (medicine: Medicine) => Promise<CartMutationResult>
  swapItem: (from: Medicine, to: Medicine) => Promise<CartMutationResult>
  refreshFromCatalogue: (catalogue: Medicine[]) => void
  clear: () => void
}

function fail(code: 'cap' | 'stock' | 'sync', message: string, quantity: number): CartMutationResult {
  return { ok: false, code, message, quantity }
}

async function commit(get: () => CartState, set: (partial: Partial<CartState> | ((s: CartState) => Partial<CartState>)) => void, medicine: Medicine, quantity: number): Promise<CartMutationResult> {
  const cap = lineCap(medicine)
  const current = get().items.find((item) => item.medicine.id === medicine.id)?.quantity ?? 0
  if (quantity > cap) {
    return fail(quantity > medicine.stock ? 'stock' : 'cap', quantity > medicine.stock ? STOCK_MESSAGE : CAP_MESSAGE, current)
  }

  const snapshot = get().items
  const nextItems = upsertLine(snapshot, medicine, quantity)
  if (quantity > current) {
    const prevSub = snapshot.reduce((sum, item) => sum + item.medicine.price * item.quantity, 0)
    const nextSub = nextItems.reduce((sum, item) => sum + item.medicine.price * item.quantity, 0)
    track('add_to_cart', { id: medicine.id })
    if (remainingForFreeDelivery(prevSub) > 0) trackOnce('fd_nudge')
    if (remainingForFreeDelivery(prevSub) > 0 && remainingForFreeDelivery(nextSub) <= 0) {
      track('fd_unlock', { extra: roundMoney(nextSub - prevSub) })
    }
  }
  const gen = (get().syncGen[medicine.id] ?? 0) + 1
  set({
    items: nextItems,
    pending: { ...get().pending, [medicine.id]: true },
    syncGen: { ...get().syncGen, [medicine.id]: gen },
  })

  try {
    await syncCartLine(medicine, quantity)
    if (get().syncGen[medicine.id] !== gen) return { ok: true, quantity }
    const pending = { ...get().pending }
    delete pending[medicine.id]
    set({ pending })
    return { ok: true, quantity }
  } catch (error) {
    if (get().syncGen[medicine.id] !== gen) {
      return fail('sync', error instanceof Error ? error.message : 'Could not update cart', current)
    }
    const pending = { ...get().pending }
    delete pending[medicine.id]
    set({ items: snapshot, pending })
    const message =
      error instanceof CartSyncError ? error.message : error instanceof Error ? error.message : 'Could not update cart'
    const code = error instanceof CartSyncError && error.code !== 'network' ? error.code : 'sync'
    return fail(code, message, current)
  }
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      pending: {},
      syncGen: {},
      addItem: (medicine, quantity = 1) => {
        const current = get().items.find((item) => item.medicine.id === medicine.id)?.quantity ?? 0
        return commit(get, set, medicine, current + quantity)
      },
      setQuantity: (medicine, quantity) => commit(get, set, medicine, quantity),
      removeItem: (medicine) => commit(get, set, medicine, 0),
      swapItem: async (from, to) => {
        const fromQty = get().items.find((item) => item.medicine.id === from.id)?.quantity ?? 0
        const toQty = get().items.find((item) => item.medicine.id === to.id)?.quantity ?? 0
        const qty = fromQty > 0 ? fromQty + toQty : Math.max(1, toQty)
        await commit(get, set, from, 0)
        return commit(get, set, to, qty)
      },
      refreshFromCatalogue: (catalogue) => {
        const byId = new Map(catalogue.map((item) => [item.id, item]))
        set({
          items: clampCartItems(
            get().items.map((item) => {
              const fresh = byId.get(item.medicine.id)
              return fresh ? { ...item, medicine: fresh } : item
            }),
          ),
        })
      },
      clear: () => set({ items: [] }),
    }),
    {
      name: CART_STORAGE_KEY,
      partialize: (state) => ({ items: state.items }),
      storage: {
        getItem: (name) => {
          const raw = localStorage.getItem(name)
          if (!raw) return null
          try {
            const parsed = JSON.parse(raw) as unknown
            if (Array.isArray(parsed)) return { state: { items: clampCartItems(parsed as CartItem[]) } }
            const boxed = parsed as { state?: { items?: CartItem[] } }
            if (boxed.state?.items) {
              return { ...boxed, state: { ...boxed.state, items: clampCartItems(boxed.state.items) } }
            }
            return parsed as { state: { items: CartItem[] } }
          } catch {
            return null
          }
        },
        setItem: (name, value) => localStorage.setItem(name, JSON.stringify(value)),
        removeItem: (name) => localStorage.removeItem(name),
      },
    },
  ),
)

export function useCart() {
  const items = useCartStore((s) => s.items)
  const pending = useCartStore((s) => s.pending)
  const addItem = useCartStore((s) => s.addItem)
  const setQuantity = useCartStore((s) => s.setQuantity)
  const removeItem = useCartStore((s) => s.removeItem)
  const swapItem = useCartStore((s) => s.swapItem)
  const refreshFromCatalogue = useCartStore((s) => s.refreshFromCatalogue)
  const clear = useCartStore((s) => s.clear)

  const subtotal = items.reduce((sum, item) => sum + item.medicine.price * item.quantity, 0)
  const totals = quoteCart(subtotal)
  const count = items.reduce((sum, item) => sum + item.quantity, 0)

  return {
    items,
    pending,
    count,
    subtotal,
    deliveryFee: totals.deliveryFee,
    discount: totals.discount,
    total: totals.total,
    remainingForFreeDelivery: remainingForFreeDelivery(subtotal),
    needsPrescription: items.some((item) => item.medicine.prescription_required),
    rxItems: items.filter((item) => item.medicine.prescription_required),
    quantityOf: (id: string) => items.find((item) => item.medicine.id === id)?.quantity ?? 0,
    isPending: (id: string) => Boolean(pending[id]),
    addItem,
    setQuantity,
    removeItem,
    swapItem,
    refreshFromCatalogue,
    clear,
  }
}
