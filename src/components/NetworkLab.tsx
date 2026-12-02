import { Wifi, WifiOff } from 'lucide-react'
import { NETWORK_DELAYS, useNetworkStore, type NetworkProfile } from '../store/network'

const profiles: { id: NetworkProfile; label: string; hint: string }[] = [
  { id: 'instant', label: 'Instant', hint: 'No extra delay' },
  { id: 'slow', label: 'Slow 3G', hint: `${NETWORK_DELAYS.slow} ms` },
  { id: 'crawl', label: 'Crawl', hint: `${NETWORK_DELAYS.crawl} ms` },
]

export function NetworkLab() {
  const labOpen = useNetworkStore((s) => s.labOpen)
  const closeLab = useNetworkStore((s) => s.closeLab)
  const profile = useNetworkStore((s) => s.profile)
  const setProfile = useNetworkStore((s) => s.setProfile)
  const simulatedOffline = useNetworkStore((s) => s.simulatedOffline)
  const setSimulatedOffline = useNetworkStore((s) => s.setSimulatedOffline)
  const retry = useNetworkStore((s) => s.retry)

  if (!labOpen) return null

  return (
    <div className="absolute inset-0 z-[90] flex items-end justify-center bg-navy/50 p-3">
      <button type="button" className="absolute inset-0" aria-label="Close" onClick={closeLab} />
      <div className="relative mb-16 w-full rounded-[28px] bg-white p-5 shadow-2xl animate-fade-up">
        <p className="text-[11px] font-black uppercase tracking-widest text-teal">Network lab</p>
        <h3 className="mt-1 text-lg font-black text-navy">Simulate latency & offline</h3>
        <p className="mt-1 text-xs text-muted">Mock layer in the HTTP client — no MSW needed with the live API.</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {profiles.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setProfile(item.id)}
              className={`rounded-2xl px-2 py-3 text-center ${profile === item.id ? 'bg-navy text-white' : 'bg-fog text-navy'}`}
            >
              <p className="text-sm font-black">{item.label}</p>
              <p className={`text-[10px] ${profile === item.id ? 'text-white/70' : 'text-muted'}`}>{item.hint}</p>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setSimulatedOffline(!simulatedOffline)
            if (simulatedOffline) retry()
          }}
          className={`mt-3 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold ${
            simulatedOffline ? 'bg-rose-50 text-rose-700' : 'bg-fog text-navy'
          }`}
        >
          {simulatedOffline ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4" />}
          {simulatedOffline ? 'Go back online' : 'Simulate offline'}
        </button>
        <button type="button" className="mt-3 w-full rounded-2xl bg-mint py-3 text-sm font-bold text-teal-dark" onClick={closeLab}>
          Done
        </button>
      </div>
    </div>
  )
}
