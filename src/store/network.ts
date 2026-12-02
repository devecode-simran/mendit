import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { NETWORK_STORAGE_KEY } from '../lib/constants'

export type NetworkProfile = 'instant' | 'slow' | 'crawl'

export const NETWORK_DELAYS: Record<NetworkProfile, number> = {
  instant: 0,
  slow: 900,
  crawl: 2400,
}

type NetworkState = {
  profile: NetworkProfile
  simulatedOffline: boolean
  retryTick: number
  labOpen: boolean
  setProfile: (profile: NetworkProfile) => void
  setSimulatedOffline: (value: boolean) => void
  retry: () => void
  openLab: () => void
  closeLab: () => void
}

export const useNetworkStore = create<NetworkState>()(
  persist(
    (set) => ({
      profile: 'instant',
      simulatedOffline: false,
      retryTick: 0,
      labOpen: false,
      setProfile: (profile) => set({ profile, simulatedOffline: false }),
      setSimulatedOffline: (simulatedOffline) => set({ simulatedOffline }),
      retry: () => set((state) => ({ retryTick: state.retryTick + 1 })),
      openLab: () => set({ labOpen: true }),
      closeLab: () => set({ labOpen: false }),
    }),
    {
      name: NETWORK_STORAGE_KEY,
      partialize: (state) => ({ profile: state.profile }),
    },
  ),
)

export function useNetwork() {
  const profile = useNetworkStore((s) => s.profile)
  const simulatedOffline = useNetworkStore((s) => s.simulatedOffline)
  const retryTick = useNetworkStore((s) => s.retryTick)
  const labOpen = useNetworkStore((s) => s.labOpen)
  return {
    profile,
    delayMs: NETWORK_DELAYS[profile],
    simulatedOffline,
    retryTick,
    labOpen,
    setProfile: useNetworkStore.getState().setProfile,
    setSimulatedOffline: useNetworkStore.getState().setSimulatedOffline,
    retry: useNetworkStore.getState().retry,
    openLab: useNetworkStore.getState().openLab,
    closeLab: useNetworkStore.getState().closeLab,
  }
}
