import { SlidersHorizontal, Upload } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MedicineCard } from '../components/MedicineCard'
import { SearchOmnibox } from '../components/SearchOmnibox'
import { MedicineSkeleton } from '../components/Skeleton'
import { MOCK_CATEGORIES } from '../data/mock'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useMedicines } from '../hooks/useMedicines'
import { SEARCH_DEBOUNCE_MS } from '../lib/constants'
import { usePharmacyUi } from '../store/pharmacyUi'
import type { MedicineFilters } from '../types'

const chip =
  'h-9 shrink-0 rounded-full border-0 bg-white px-3 text-xs font-bold text-navy shadow-sm'

export function SearchPage() {
  const { openRx } = usePharmacyUi()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [category, setCategory] = useState(params.get('category') ?? '')
  const [price, setPrice] = useState(params.get('price') ?? '')
  const [rx, setRx] = useState(params.get('rx') ?? '')
  const [delivery, setDelivery] = useState(params.get('delivery') ?? '')
  const [sort, setSort] = useState<NonNullable<MedicineFilters['sort']>>(
    (params.get('sort') as MedicineFilters['sort']) || 'popular',
  )
  const debouncedQ = useDebouncedValue(q, SEARCH_DEBOUNCE_MS)

  useEffect(() => {
    setQ(params.get('q') ?? '')
    setCategory(params.get('category') ?? '')
  }, [params])

  const filters = useMemo<MedicineFilters>(() => {
    const next: MedicineFilters = { sort }
    if (debouncedQ) next.q = debouncedQ
    if (category) next.category = category
    if (rx === 'yes') next.prescription = true
    if (rx === 'no') next.prescription = false
    if (price === 'under100') next.max_price = 100
    if (price === '100to300') {
      next.min_price = 100
      next.max_price = 300
    }
    if (price === 'above300') next.min_price = 300
    if (delivery === 'fast') next.max_delivery = 18
    return next
  }, [debouncedQ, category, price, rx, delivery, sort])

  const { data, loading, error, refreshing, retry } = useMedicines(filters)

  function applySearch(nextQ = q) {
    const next = new URLSearchParams()
    if (nextQ) next.set('q', nextQ)
    if (category) next.set('category', category)
    setParams(next)
  }

  return (
    <div className="pb-4 pt-2">
      <h1 className="text-[20px] font-bold text-navy">Search</h1>
      <SearchOmnibox
        value={q}
        onChange={setQ}
        onSubmit={(next) => {
          setQ(next)
          applySearch(next)
        }}
        className="mt-3"
      />

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <span className="inline-flex h-9 items-center gap-1 rounded-full bg-navy px-3 text-xs font-bold text-lime">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
        </span>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={chip}>
          <option value="">All</option>
          {MOCK_CATEGORIES.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={price} onChange={(e) => setPrice(e.target.value)} className={chip}>
          <option value="">Price</option>
          <option value="under100">Under ₹100</option>
          <option value="100to300">₹100–₹300</option>
          <option value="above300">₹300+</option>
        </select>
        <select value={rx} onChange={(e) => setRx(e.target.value)} className={chip}>
          <option value="">Rx</option>
          <option value="yes">Rx needed</option>
          <option value="no">No Rx</option>
        </select>
        <select value={delivery} onChange={(e) => setDelivery(e.target.value)} className={chip}>
          <option value="">ETA</option>
          <option value="fast">Under 18 min</option>
        </select>
        <select
          value={sort}
          onChange={(e) => {
            const value = e.target.value
            if (value === 'popular' || value === 'price_asc' || value === 'fastest') setSort(value)
          }}
          className={chip}
        >
          <option value="popular">Popular</option>
          <option value="price_asc">Price ↑</option>
          <option value="fastest">Fastest</option>
        </select>
      </div>

      {category === 'Prescription' && (
        <button
          type="button"
          onClick={() => openRx()}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-amber-100 px-4 py-3 text-left"
        >
          <Upload className="h-4 w-4 shrink-0 text-navy" />
          <span>
            <span className="block text-sm font-black text-navy">Schedule H medicines</span>
            <span className="block text-xs text-muted">Add to cart now — upload Rx or request a doctor callback at checkout.</span>
          </span>
        </button>
      )}

      {refreshing && <div className="mt-3 h-0.5 animate-pulse rounded-full bg-teal" />}
      {error && data.length === 0 && (
        <button type="button" onClick={retry} className="mt-4 w-full rounded-2xl bg-white py-6 text-sm font-bold text-teal">
          {error} · Retry
        </button>
      )}

      {loading && data.length === 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <MedicineSkeleton key={i} />
          ))}
        </div>
      ) : data.length === 0 && !error ? (
        <div className="mt-12 rounded-3xl bg-white p-10 text-center">
          <p className="text-lg font-black text-navy">No matches</p>
          <p className="mt-1 text-sm text-muted">Try a brand, salt, or symptom like “fever”.</p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {data.map((m, i) => (
            <MedicineCard key={m.id} medicine={m} index={i} query={debouncedQ} />
          ))}
        </div>
      )}
    </div>
  )
}
