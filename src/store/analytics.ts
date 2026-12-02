import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { computePmMetrics, type AnalyticsEvent } from '../lib/analytics'
import { ANALYTICS_STORAGE_KEY } from '../lib/constants'
import { postAnalyticsEvents } from '../services/api'

function flush(name: string, at: number, props?: AnalyticsEvent['props']) {
  void postAnalyticsEvents([{ name, props, created_at: new Date(at).toISOString() }]).catch(() => undefined)
}

type AnalyticsState = {
  events: AnalyticsEvent[]
  seen: Record<string, boolean>
  drawerOpen: boolean
  track: (name: string, props?: AnalyticsEvent['props']) => void
  trackOnce: (name: string, props?: AnalyticsEvent['props']) => void
  reset: () => void
  toggleDrawer: () => void
  setDrawer: (open: boolean) => void
}

export const useAnalytics = create<AnalyticsState>()(
  persist(
    (set, get) => ({
      events: [],
      seen: {},
      drawerOpen: false,
      track: (name, props) => {
        const at = Date.now()
        set({ events: [...get().events, { name, at, props }] })
        flush(name, at, props)
      },
      trackOnce: (name, props) => {
        if (get().seen[name]) return
        const at = Date.now()
        set({
          seen: { ...get().seen, [name]: true },
          events: [...get().events, { name, at, props }],
        })
        flush(name, at, props)
      },
      reset: () => set({ events: [], seen: {} }),
      toggleDrawer: () => set({ drawerOpen: !get().drawerOpen }),
      setDrawer: (drawerOpen) => set({ drawerOpen }),
    }),
    {
      name: ANALYTICS_STORAGE_KEY,
      partialize: (state) => ({ events: state.events, seen: state.seen }),
    },
  ),
)

export function track(name: string, props?: AnalyticsEvent['props']) {
  useAnalytics.getState().track(name, props)
}

export function trackOnce(name: string, props?: AnalyticsEvent['props']) {
  useAnalytics.getState().trackOnce(name, props)
}

export function usePmMetrics() {
  const events = useAnalytics((s) => s.events)
  return computePmMetrics(events)
}
