import { Link } from 'react-router-dom'
import type { Medicine } from '../types'
import { Highlight } from './Highlight'
import { MedicineIcon } from './MedicineIcon'
import { QuantityStepper } from './QuantityStepper'

export function MedicineCard({
  medicine,
  index = 0,
  query = '',
}: {
  medicine: Medicine
  index?: number
  query?: string
}) {
  return (
    <article
      style={{ animationDelay: `${index * 30}ms` }}
      className="animate-fade-up relative flex h-full flex-col overflow-hidden rounded-xl bg-white ring-1 ring-[#ececec]"
    >
      <Link to={`/medicines/${medicine.id}`} className="relative block">
        <MedicineIcon kind={medicine.image} className="h-[124px] w-full" />
        {medicine.discount > 0 && (
          <span className="absolute left-0 top-0 rounded-br-md bg-[#318616] px-1.5 py-[3px] text-[10px] font-bold text-white">
            {medicine.discount}% OFF
          </span>
        )}
        {medicine.stock < 1 && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/70 text-[11px] font-black uppercase tracking-wide text-[#c2410c]">
            Out of stock
          </span>
        )}
        {medicine.prescription_required && (
          <span className="absolute right-1.5 top-1.5 rounded bg-[#fff3cd] px-1.5 py-[2px] text-[10px] font-bold text-[#8a6d00]">
            Schedule H
          </span>
        )}
      </Link>
      <QuantityStepper medicine={medicine} />
      <Link to={`/medicines/${medicine.id}`} className="flex flex-1 flex-col px-2 pb-2.5 pt-1.5">
        <p className="text-[10px] font-semibold text-[#318616]">{medicine.delivery_minutes} MINS</p>
        <h3 className="mt-0.5 line-clamp-2 min-h-[34px] text-[13px] font-semibold leading-snug text-navy">
          <Highlight text={medicine.name} query={query} />
        </h3>
        <p className="mt-0.5 text-[11px] text-muted">{medicine.pack_size}</p>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-[15px] font-bold text-navy">₹{medicine.price}</span>
          <span className="text-[11px] text-[#9a9a9a] line-through">₹{medicine.mrp}</span>
        </div>
      </Link>
    </article>
  )
}
