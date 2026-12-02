import { MapPin } from 'lucide-react'
import { etaRange, ZONES } from '../lib/zones'
import { useUser } from '../context/UserContext'

export function LocationPicker({ onPicked }: { onPicked?: () => void }) {
  const { zone, setZone } = useUser()

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">ETAs and dark-store stock update for the whole catalogue.</p>
      {ZONES.map((item) => {
        const active = item.id === zone.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setZone(item)
              onPicked?.()
            }}
            className={`flex w-full items-start justify-between gap-3 rounded-2xl px-4 py-3 text-left ${
              active ? 'bg-mint text-teal-dark' : 'bg-fog text-navy'
            }`}
          >
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-bold">
                <MapPin className="h-4 w-4 shrink-0" />
                {item.area}, {item.city}
              </span>
              <span className="mt-1 block text-[11px] font-medium opacity-80">
                {item.store} · {item.distanceKm} km
                {item.oosIds.length > 0 ? ` · ${item.oosIds.length} SKUs often OOS` : ''}
              </span>
            </span>
            <span className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-black ${active ? 'bg-navy text-lime' : 'bg-white text-navy'}`}>
              {etaRange(item)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
