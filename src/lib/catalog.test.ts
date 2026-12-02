import { describe, expect, it } from 'vitest'
import { MOCK_MEDICINES } from '../data/mock'
import { filterMedicines } from './catalog'

describe('filterMedicines', () => {
  it('finds a product by generic name', () => {
    const found = filterMedicines(MOCK_MEDICINES, { q: 'cholecalciferol' })
    expect(found.some((m) => m.id === 'med-004')).toBe(true)
  })

  it('keeps only prescription items', () => {
    const found = filterMedicines(MOCK_MEDICINES, { prescription: true })
    expect(found.length).toBeGreaterThan(0)
    expect(found.every((m) => m.prescription_required)).toBe(true)
  })

  it('sorts by price ascending', () => {
    const found = filterMedicines(MOCK_MEDICINES, { sort: 'price_asc' })
    const prices = found.map((m) => m.price)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })
})
