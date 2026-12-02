import { Clock, Star, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { MedicineIcon } from '../components/MedicineIcon'
import { QuantityStepper } from '../components/QuantityStepper'
import { Skeleton } from '../components/Skeleton'
import { useUser } from '../context/UserContext'
import { OfflineError } from '../lib/http'
import { applyZoneToMedicine } from '../lib/zones'
import { getMedicine } from '../services/api'
import { useCart } from '../store/cartStore'
import { useNetworkStore } from '../store/network'
import { usePharmacyUi } from '../store/pharmacyUi'
import type { Medicine } from '../types'

export function MedicineDetails() {
  const { id } = useParams()
  const [medicine, setMedicine] = useState<Medicine | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { quantityOf } = useCart()
  const { zone } = useUser()
  const retryTick = useNetworkStore((s) => s.retryTick)
  const { openRx, openSubstitute } = usePharmacyUi()
  const navigate = useNavigate()

  useEffect(() => {
    if (!id) return
    getMedicine(id)
      .then((item) => {
        setMedicine(item)
        setError(null)
      })
      .catch((err: unknown) =>
        setError(err instanceof OfflineError ? 'You are offline' : err instanceof Error ? err.message : 'Medicine not found'),
      )
  }, [id, retryTick])

  if (error) {
    return (
      <div className="py-16 text-center">
        <p className="text-xl font-black text-navy">{error}</p>
        <Button className="mt-6" onClick={() => useNetworkStore.getState().retry()}>
          Retry
        </Button>
        <Button className="mt-2" variant="outline" onClick={() => navigate('/search')}>
          Back to search
        </Button>
      </div>
    )
  }

  if (!medicine) {
    return (
      <div className="py-4">
        <Skeleton className="h-56" />
        <Skeleton className="mt-4 h-8 w-2/3" />
      </div>
    )
  }

  const viewed = applyZoneToMedicine(medicine, zone)

  return (
    <div className="pb-6 pt-2">
      <div className="overflow-hidden rounded-[28px] bg-white p-5 shadow-sm">
        <MedicineIcon kind={viewed.image} className="h-52 w-full rounded-[22px]" />
      </div>
      <p className="mt-4 text-[11px] font-black uppercase tracking-widest text-teal">{viewed.category}</p>
      <h1 className="mt-1 text-[28px] font-black leading-tight text-navy">{viewed.name}</h1>
      <p className="text-sm text-muted">{viewed.generic_name}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {viewed.rating}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-teal">
          <Clock className="h-3.5 w-3.5" /> {viewed.delivery_minutes} min
        </span>
        {viewed.prescription_required && <Badge tone="rx">Schedule H</Badge>}
        {viewed.stock < 1 && <Badge tone="rx">Out of stock</Badge>}
      </div>
      <div className="mt-4 flex items-end gap-2">
        <p className="text-4xl font-black text-navy">₹{viewed.price}</p>
        <p className="pb-1 text-sm text-slate-400 line-through">₹{viewed.mrp}</p>
        <span className="mb-1 rounded-md bg-[#ff3d57] px-1.5 py-0.5 text-[11px] font-black text-white">
          {viewed.discount}% OFF
        </span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">{viewed.description}</p>
      <p className="mt-2 text-xs text-muted">
        {viewed.dosage} · {viewed.pack_size} · {viewed.manufacturer}
      </p>
      {viewed.prescription_required && (
        <button type="button" onClick={() => openRx()} className="mt-4 flex w-full items-center gap-2 rounded-2xl bg-amber-100 px-4 py-3 text-left text-sm font-bold text-navy">
          <Upload className="h-4 w-4" /> Upload Rx or request a doctor callback
        </button>
      )}
      {viewed.stock < 1 && (
        <button type="button" onClick={() => openSubstitute(viewed)} className="mt-3 w-full rounded-2xl bg-white px-4 py-3 text-left text-sm font-bold text-[#c2410c] shadow-sm">
          Out of stock — see same-salt substitutes
        </button>
      )}
      <div className="mt-5 flex items-center justify-between gap-3 rounded-[24px] bg-white p-3 shadow-sm">
        <p className="text-sm font-bold text-navy">
          {quantityOf(viewed.id) > 0 ? `₹${viewed.price * quantityOf(viewed.id)}` : `₹${viewed.price}`}
        </p>
        <QuantityStepper medicine={viewed} variant="row" />
      </div>
    </div>
  )
}
