import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { LIVE_ORDERS_KEY } from '../lib/constants'
import type { Order } from '../types'

export type LiveClock = {
  orderId: string
  startedAt: number
  etaMinutes: number
  needsRx: boolean
  order: Order
}

type LiveOrdersState = {
  clocks: Record<string, LiveClock>
  start: (order: Order, etaMinutes?: number) => void
}

export function orderNeedsRx(order: Order): boolean {
  return order.items.some((item) => item.prescription_required)
}

export const useLiveOrders = create<LiveOrdersState>()(
  persist(
    (set, get) => ({
      clocks: {},
      start: (order, etaMinutes) => {
        if (get().clocks[order.id]) return
        set({
          clocks: {
            ...get().clocks,
            [order.id]: {
              orderId: order.id,
              startedAt: Date.now(),
              etaMinutes: etaMinutes ?? order.eta_minutes,
              needsRx: orderNeedsRx(order),
              order,
            },
          },
        })
      },
    }),
    {
      name: LIVE_ORDERS_KEY,
      partialize: (state) => ({ clocks: state.clocks }),
    },
  ),
)
