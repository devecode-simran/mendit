import { rankMedicines } from './search'
import type { Medicine, MedicineFilters } from '../types'

export function filterMedicines(items: Medicine[], filters: MedicineFilters): Medicine[] {
  let result = [...items]
  const q = filters.q?.trim()
  if (q) {
    const ranked = rankMedicines(result, q)
    result = ranked.length
      ? ranked.map((row) => row.medicine)
      : result.filter(
          (m) =>
            m.name.toLowerCase().includes(q.toLowerCase()) ||
            m.generic_name.toLowerCase().includes(q.toLowerCase()) ||
            m.category.toLowerCase().includes(q.toLowerCase()) ||
            m.description.toLowerCase().includes(q.toLowerCase()),
        )
  }
  if (filters.category) {
    result = result.filter((m) => m.category.toLowerCase() === filters.category!.toLowerCase())
  }
  if (filters.prescription !== undefined) {
    result = result.filter((m) => m.prescription_required === filters.prescription)
  }
  if (filters.min_price !== undefined) result = result.filter((m) => m.price >= filters.min_price!)
  if (filters.max_price !== undefined) result = result.filter((m) => m.price <= filters.max_price!)
  if (filters.max_delivery !== undefined) result = result.filter((m) => m.delivery_minutes <= filters.max_delivery!)
  if (filters.sort === 'price_asc') result.sort((a, b) => a.price - b.price)
  else if (filters.sort === 'price_desc') result.sort((a, b) => b.price - a.price)
  else if (filters.sort === 'fastest') result.sort((a, b) => a.delivery_minutes - b.delivery_minutes)
  else if (!q) result.sort((a, b) => b.rating - a.rating)
  return result
}
