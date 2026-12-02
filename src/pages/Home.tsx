import { ChevronDown, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CategoryCard } from '../components/CategoryCard'
import { DeliveryProgress } from '../components/DeliveryProgress'
import { LocationPicker } from '../components/LocationPicker'
import { MedicineCard } from '../components/MedicineCard'
import { Modal } from '../components/Modal'
import { SearchOmnibox } from '../components/SearchOmnibox'
import { CategorySkeleton, MedicineSkeleton } from '../components/Skeleton'
import { useUser } from '../context/UserContext'
import { useMedicines } from '../hooks/useMedicines'
import { OfflineError } from '../lib/http'
import { getCategories } from '../services/api'
import { useNetworkStore } from '../store/network'
import { usePharmacyUi } from '../store/pharmacyUi'
import type { Category } from '../types'

export function Home() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [catLoading, setCatLoading] = useState(true)
  const [catError, setCatError] = useState<string | null>(null)
  const navigate = useNavigate()
  const { zone, etaLabel, etaMinutes } = useUser()
  const { openRx } = usePharmacyUi()
  const retryTick = useNetworkStore((s) => s.retryTick)
  const { data, loading, error, refreshing, retry } = useMedicines({ sort: 'fastest' })
  const popular = data.slice(0, 8)

  useEffect(() => {
    let active = true
    setCatLoading(true)
    getCategories()
      .then((items) => {
        if (!active) return
        setCategories(items)
        setCatError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setCatError(err instanceof OfflineError ? 'You are offline' : 'Could not load categories')
      })
      .finally(() => {
        if (active) setCatLoading(false)
      })
    return () => {
      active = false
    }
  }, [retryTick])

  return (
    <div>
      <section className="hero-yellow px-4 pb-5 pt-1">
        <button type="button" onClick={() => setOpen(true)} className="flex w-full items-start justify-between text-left">
          <div>
            <p className="text-[11px] font-bold text-[#5c4a00]">{etaLabel}</p>
            <div className="mt-0.5 flex items-center gap-1 text-[17px] font-bold text-navy">
              {zone.area}, {zone.city}
              <ChevronDown className="h-4 w-4" />
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-[12px] text-[#5c4a00]">
              <MapPin className="h-3 w-3" />
              {zone.store}
            </p>
          </div>
          <div className="rounded-md bg-navy px-2 py-1 text-[11px] font-bold text-lime">{etaMinutes} mins</div>
        </button>

        <SearchOmnibox
          value={q}
          onChange={setQ}
          variant="hero"
          className="mt-3"
          onSubmit={(next) => navigate(`/search?q=${encodeURIComponent(next)}`)}
        />
      </section>

      <div className="bg-[#f4f4f4] px-3 pb-4 pt-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => openRx()}
            className="min-w-[210px] rounded-xl bg-[#1c1c1c] px-3 py-3 text-left text-white"
          >
            <p className="text-[11px] font-semibold text-lime">Need a prescription?</p>
            <p className="mt-0.5 text-[15px] font-bold leading-tight">Upload Rx in 30 seconds</p>
          </button>
          <DeliveryProgress catalogue={data} />
        </div>

        <section className="mt-4 rounded-xl bg-white p-3 ring-1 ring-[#ececec]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-navy">Shop by category</h2>
            <Link to="/search" className="text-[12px] font-semibold text-teal">
              see all
            </Link>
          </div>
          {catLoading && categories.length === 0 ? (
            <div className="grid grid-cols-4 gap-x-2 gap-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <CategorySkeleton key={i} />
              ))}
            </div>
          ) : catError && categories.length === 0 ? (
            <button type="button" onClick={() => useNetworkStore.getState().retry()} className="w-full py-4 text-sm font-bold text-teal">
              {catError} · Retry
            </button>
          ) : (
            <div className="grid grid-cols-4 gap-x-2 gap-y-3">
              {categories.map((c, i) => (
                <CategoryCard key={c.id} category={c} index={i} />
              ))}
            </div>
          )}
        </section>

        <section className="mt-3">
          <div className="mb-2 flex items-center justify-between px-0.5">
            <h2 className="text-[16px] font-bold text-navy">Bestsellers</h2>
            <p className="text-[11px] font-semibold text-muted">{etaMinutes} min delivery</p>
          </div>
          {refreshing && <div className="mb-2 h-0.5 animate-pulse rounded-full bg-teal" />}
          {loading && popular.length === 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <MedicineSkeleton key={i} />
              ))}
            </div>
          ) : error && popular.length === 0 ? (
            <button type="button" onClick={retry} className="w-full rounded-2xl bg-white py-8 text-sm font-bold text-teal">
              {error} · Retry
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {popular.map((m, i) => (
                <MedicineCard key={m.id} medicine={m} index={i} />
              ))}
            </div>
          )}
        </section>

        <p className="mt-6 px-2 pb-2 text-center text-[10px] leading-relaxed text-[#9a9a9a]">
          MediDash is a demo. Not a licensed pharmacy. For demonstration only.
        </p>
      </div>

      <Modal open={open} title="Choose delivery location" onClose={() => setOpen(false)}>
        <LocationPicker onPicked={() => setOpen(false)} />
      </Modal>
    </div>
  )
}
