import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MOCK_ORDERS } from '../data/mock'
import { useLiveOrders, type LiveClock } from '../store/liveOrders'
import type { Order } from '../types'

type OrderContextValue = {
  lastOrder: Order | null
  history: Order[]
  setLastOrder: (order: Order) => void
  setHistory: (orders: Order[]) => void
}

const OrderContext = createContext<OrderContextValue | null>(null)

export function OrderProvider({ children }: { children: ReactNode }) {
  const [lastOrder, setLast] = useState<Order | null>(null)
  const [history, setHistory] = useState<Order[]>(MOCK_ORDERS)

  const setLastOrder = useCallback((order: Order) => {
    setLast(order)
    setHistory((prev) => [order, ...prev.filter((o) => o.id !== order.id)])
  }, [])

  const mergeHistory = useCallback((orders: Order[]) => {
    setHistory((prev) => {
      const map = new Map<string, Order>()
      for (const order of orders) map.set(order.id, order)
      for (const order of prev) if (!map.has(order.id)) map.set(order.id, order)
      return Array.from(map.values())
    })
  }, [])

  useEffect(() => {
    function seed(clocks: Record<string, LiveClock>) {
      const extras = Object.values(clocks).map((clock) => clock.order)
      if (extras.length) mergeHistory(extras)
    }
    seed(useLiveOrders.getState().clocks)
    return useLiveOrders.subscribe((state) => seed(state.clocks))
  }, [mergeHistory])

  const value = useMemo(
    () => ({ lastOrder, history, setLastOrder, setHistory: mergeHistory }),
    [lastOrder, history, setLastOrder, mergeHistory],
  )

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
}

export function useOrders() {
  const ctx = useContext(OrderContext)
  if (!ctx) throw new Error('useOrders must be used within OrderProvider')
  return ctx
}
