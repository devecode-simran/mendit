import { WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNetworkStore } from '../store/network'

export function useBrowserOnline() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  return online
}

export function OfflineBanner() {
  const simulated = useNetworkStore((s) => s.simulatedOffline)
  const retry = useNetworkStore((s) => s.retry)
  const setSimulatedOffline = useNetworkStore((s) => s.setSimulatedOffline)
  const browserOnline = useBrowserOnline()
  const offline = simulated || !browserOnline

  if (!offline) return null

  return (
    <div className="flex items-center justify-between gap-2 bg-[#1c1c1c] px-4 py-2 text-[12px] font-bold text-white">
      <span className="inline-flex items-center gap-1.5">
        <WifiOff className="h-3.5 w-3.5 text-lime" />
        Offline — showing last known data when possible
      </span>
      <button
        type="button"
        className="rounded-md bg-lime px-2 py-1 text-[11px] font-black text-navy"
        onClick={() => {
          if (simulated) setSimulatedOffline(false)
          retry()
        }}
      >
        Retry
      </button>
    </div>
  )
}
