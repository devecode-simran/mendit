import { useEffect, useState } from 'react'
import { TRACKING_TICK_MS } from '../lib/constants'
import { liveSnapshot } from '../lib/trackingEngine'
import { useLiveOrders } from '../store/liveOrders'

export function useNow(enabled: boolean, ms = 250) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!enabled) return
    const id = window.setInterval(() => setNow(Date.now()), ms)
    return () => window.clearInterval(id)
  }, [enabled, ms])
  return now
}

export function useLiveTracking(orderId: string | undefined) {
  const clock = useLiveOrders((s) => (orderId ? s.clocks[orderId] : undefined))
  const now = useNow(Boolean(clock))
  if (!clock) return null
  const elapsedSec = Math.floor((now - clock.startedAt) / TRACKING_TICK_MS)
  return {
    clock,
    elapsedSec,
    ...liveSnapshot({
      etaMinutes: clock.etaMinutes,
      elapsedSec,
      needsRx: clock.needsRx,
    }),
  }
}

export function useActiveLiveCount() {
  const clocks = useLiveOrders((s) => s.clocks)
  const now = useNow(Object.keys(clocks).length > 0, 1000)
  return Object.values(clocks).filter((clock) => {
    const elapsedSec = Math.floor((now - clock.startedAt) / TRACKING_TICK_MS)
    return !liveSnapshot({ etaMinutes: clock.etaMinutes, elapsedSec, needsRx: clock.needsRx }).delivered
  }).length
}
