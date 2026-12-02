import type { Address, Medicine } from '../types'

export type ZoneId = 'indiranagar' | 'koramangala' | 'hsr' | 'whitefield'

export type Zone = {
  id: ZoneId
  label: string
  area: string
  city: string
  eta: number
  store: string
  distanceKm: number
  oosIds: string[]
  stockScale: number
  address: Address
}

export const ZONES: Zone[] = [
  {
    id: 'indiranagar',
    label: 'Indiranagar, Bengaluru',
    area: 'Indiranagar',
    city: 'Bengaluru',
    eta: 12,
    store: 'MediDash Dark Store · 12th Main',
    distanceKm: 1.1,
    oosIds: [],
    stockScale: 1,
    address: { label: 'Home', line: '12th Main, Indiranagar', city: 'Bengaluru', pincode: '560038' },
  },
  {
    id: 'koramangala',
    label: 'Koramangala, Bengaluru',
    area: 'Koramangala',
    city: 'Bengaluru',
    eta: 16,
    store: 'MediDash Dark Store · 4th Block',
    distanceKm: 2.4,
    oosIds: ['med-012'],
    stockScale: 0.9,
    address: { label: 'Office', line: 'Koramangala 4th Block', city: 'Bengaluru', pincode: '560034' },
  },
  {
    id: 'hsr',
    label: 'HSR Layout, Bengaluru',
    area: 'HSR Layout',
    city: 'Bengaluru',
    eta: 22,
    store: 'MediDash Dark Store · 27th Main',
    distanceKm: 4.8,
    oosIds: ['med-019', 'med-028'],
    stockScale: 0.75,
    address: { label: 'HSR', line: '27th Main, HSR Layout', city: 'Bengaluru', pincode: '560102' },
  },
  {
    id: 'whitefield',
    label: 'Whitefield, Bengaluru',
    area: 'Whitefield',
    city: 'Bengaluru',
    eta: 28,
    store: 'MediDash Dark Store · ITPL',
    distanceKm: 9.6,
    oosIds: ['med-014', 'med-021', 'med-026'],
    stockScale: 0.55,
    address: { label: 'Whitefield', line: 'ITPL Main Road, Whitefield', city: 'Bengaluru', pincode: '560066' },
  },
]

export const DEFAULT_ZONE = ZONES[0]

export function findZone(idOrLabel: string | null | undefined): Zone {
  if (!idOrLabel) return DEFAULT_ZONE
  return (
    ZONES.find((zone) => zone.id === idOrLabel || zone.label === idOrLabel || zone.area === idOrLabel) ?? DEFAULT_ZONE
  )
}

export function etaRange(zone: Zone): string {
  return `${zone.eta}–${zone.eta + 6} min`
}

export function applyZoneToMedicine(medicine: Medicine, zone: Zone): Medicine {
  const delta = medicine.delivery_minutes - 18
  const delivery_minutes = Math.max(8, zone.eta + delta)
  let stock = medicine.stock
  if (zone.oosIds.includes(medicine.id)) stock = 0
  else if (medicine.stock > 0) stock = Math.max(1, Math.round(medicine.stock * zone.stockScale))
  return { ...medicine, delivery_minutes, stock }
}

export function applyZoneToCatalogue(items: Medicine[], zone: Zone): Medicine[] {
  return items.map((item) => applyZoneToMedicine(item, zone))
}
