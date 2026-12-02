import { Bike, MapPin, Phone, Star } from 'lucide-react'
import { Button } from './Button'

export function DeliveryCard({
  name = 'Arjun',
  rating = 4.9,
}: {
  name?: string
  rating?: number
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-white">
          <Bike className="h-5 w-5" />
        </div>
        <div>
          <p className="font-bold text-navy">{name}</p>
          <p className="text-xs text-muted">MediDash Delivery Partner</p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {rating}
          </p>
        </div>
      </div>
      <Button size="sm" variant="secondary">
        <Phone className="h-4 w-4" />
        Call
      </Button>
    </div>
  )
}

export function PharmacyPin() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow">
      <MapPin className="h-3.5 w-3.5 text-teal" />
      MediDash Partner Pharmacy
    </div>
  )
}
