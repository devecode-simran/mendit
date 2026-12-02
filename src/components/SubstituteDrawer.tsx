import { ArrowRightLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useToast } from '../context/ToastContext'
import { useUser } from '../context/UserContext'
import { MOCK_MEDICINES } from '../data/mock'
import { findSubstitutes } from '../lib/substitutions'
import { applyZoneToCatalogue } from '../lib/zones'
import { getMedicines } from '../services/api'
import { useCart } from '../store/cartStore'
import { usePharmacyUi } from '../store/pharmacyUi'
import type { Medicine } from '../types'
import { Button } from './Button'

export function SubstituteDrawer() {
  const { substituteFor, closeSubstitute } = usePharmacyUi()
  const { swapItem, quantityOf } = useCart()
  const { zone } = useUser()
  const { push } = useToast()
  const [catalogue, setCatalogue] = useState<Medicine[]>(() => applyZoneToCatalogue(MOCK_MEDICINES, zone))
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    if (!substituteFor) return
    getMedicines()
      .then((items) => setCatalogue(applyZoneToCatalogue(items, zone)))
      .catch(() => setCatalogue(applyZoneToCatalogue(MOCK_MEDICINES, zone)))
  }, [substituteFor, zone])

  if (!substituteFor) return null

  const source = substituteFor
  const alts = findSubstitutes(source, catalogue)

  async function swap(alt: Medicine) {
    setBusyId(alt.id)
    try {
      const result = await swapItem(source, alt)
      if (!result.ok) {
        push(result.message, 'error')
        return
      }
      push(`Swapped ${source.name} → ${alt.name}`)
      closeSubstitute()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="absolute inset-0 z-[90] flex items-end justify-center bg-navy/50 p-3">
      <button type="button" className="absolute inset-0" aria-label="Close" onClick={closeSubstitute} />
      <div className="relative mb-16 w-full rounded-[28px] bg-white p-5 shadow-2xl animate-fade-up">
        <p className="text-[11px] font-bold uppercase tracking-widest text-rose-500">Out of stock</p>
        <h3 className="mt-1 text-lg font-black text-navy">{source.name}</h3>
        <p className="mt-1 text-sm text-muted">
          Same salt: {source.generic_name} {source.dosage}
          {quantityOf(source.id) > 0 ? ' · we’ll keep your quantity' : ''}
        </p>
        {alts.length === 0 ? (
          <p className="mt-4 text-sm font-semibold text-navy">No in-stock equivalent right now. Try another area or come back later.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {alts.map((alt) => (
              <div key={alt.id} className="flex items-center justify-between gap-3 rounded-2xl bg-fog px-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy">{alt.name}</p>
                  <p className="text-xs text-muted">
                    ₹{alt.price} · {alt.manufacturer} · {alt.pack_size}
                  </p>
                </div>
                <Button size="sm" disabled={busyId === alt.id} onClick={() => void swap(alt)}>
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  Swap
                </Button>
              </div>
            ))}
          </div>
        )}
        <Button variant="outline" className="mt-4 w-full" onClick={closeSubstitute}>
          Keep browsing
        </Button>
      </div>
    </div>
  )
}
