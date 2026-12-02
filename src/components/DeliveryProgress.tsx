import { Bike } from 'lucide-react'
import { FREE_DELIVERY_THRESHOLD } from '../lib/constants'
import { formatINR } from '../lib/pricing'
import { freeDeliveryProgress, suggestOtcs } from '../lib/cartMath'
import { useCart } from '../store/cartStore'
import type { Medicine } from '../types'
import { QuantityStepper } from './QuantityStepper'

export function DeliveryProgress({
  catalogue = [],
  variant = 'banner',
}: {
  catalogue?: Medicine[]
  variant?: 'banner' | 'panel'
}) {
  const { subtotal, remainingForFreeDelivery, items } = useCart()
  const progress = freeDeliveryProgress(subtotal)
  const unlocked = remainingForFreeDelivery <= 0 && subtotal > 0
  const empty = subtotal <= 0
  const addons = suggestOtcs(catalogue, items, remainingForFreeDelivery)

  if (variant === 'banner') {
    return (
      <div className="min-w-[210px] rounded-xl bg-white px-3 py-3 ring-1 ring-[#ececec]">
        <p className="text-[11px] font-semibold text-teal">
          {unlocked ? 'Free delivery unlocked' : 'Free delivery'}
        </p>
        <p className="mt-0.5 text-[15px] font-bold leading-tight">
          {empty
            ? `On orders above ${formatINR(FREE_DELIVERY_THRESHOLD)}`
            : unlocked
              ? 'Your order ships free'
              : `Add ${formatINR(remainingForFreeDelivery)} more`}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eaf7e4]">
          <div
            className="h-full rounded-full bg-[#318616] transition-[width] duration-300"
            style={{ width: `${Math.round((empty ? 0 : progress) * 100)}%` }}
          />
        </div>
      </div>
    )
  }

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-sm">
      <div className="flex items-start gap-2">
        <Bike className="mt-0.5 h-4 w-4 text-teal" />
        <div className="flex-1">
          <p className="text-sm font-black text-navy">
            {unlocked
              ? 'Free delivery unlocked'
              : empty
                ? `Free delivery above ${formatINR(FREE_DELIVERY_THRESHOLD)}`
                : `Add ${formatINR(remainingForFreeDelivery)} more for free delivery`}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {unlocked ? '5% off applied at checkout too.' : `You’re at ${formatINR(subtotal)} of ${formatINR(FREE_DELIVERY_THRESHOLD)}.`}
          </p>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eaf7e4]">
        <div
          className="h-full rounded-full bg-[#318616] transition-[width] duration-300"
          style={{ width: `${Math.round((empty ? 0 : progress) * 100)}%` }}
        />
      </div>
      {!unlocked && addons.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-bold text-muted">Add a low-cost OTC to unlock it</p>
          <div className="mt-2 space-y-2">
            {addons.map((medicine) => (
              <div key={medicine.id} className="flex items-center justify-between gap-3 rounded-2xl bg-fog px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy">{medicine.name}</p>
                  <p className="text-xs text-muted">{formatINR(medicine.price)} · {medicine.pack_size}</p>
                </div>
                <div className="relative shrink-0">
                  <QuantityStepper medicine={medicine} variant="row" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
