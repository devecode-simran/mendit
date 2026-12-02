import { describe, expect, it } from 'vitest'
import { MOCK_MEDICINES } from '../data/mock'
import { fuzzyScore, groupSearch, rankMedicines } from './search'

describe('fuzzy search', () => {
  it('finds Dolo as a brand hit', () => {
    const ranked = rankMedicines(MOCK_MEDICINES, 'Dolo')
    expect(ranked[0]?.medicine.id).toBe('med-007')
    expect(ranked[0]?.kinds).toContain('brand')
  })

  it('matches Paracetamol as a salt across brands', () => {
    const grouped = groupSearch(MOCK_MEDICINES, 'Paracetamol')
    const saltNames = grouped.salts.flatMap((row) => row.medicines.map((item) => item.name))
    expect(saltNames).toEqual(expect.arrayContaining(['Dolo 650', 'Calpol 650']))
  })

  it('maps the symptom fever to paracetamol SKUs', () => {
    const grouped = groupSearch(MOCK_MEDICINES, 'fever')
    expect(grouped.symptoms[0]?.symptom).toBe('fever')
    const ids = grouped.symptoms[0]?.medicines.map((item) => item.id) ?? []
    expect(ids).toEqual(expect.arrayContaining(['med-007', 'med-029']))
  })

  it('tolerates a close typo', () => {
    expect(fuzzyScore('paracetamol', 'paracetmol')).toBeGreaterThanOrEqual(54)
    const ranked = rankMedicines(MOCK_MEDICINES, 'paracetmol')
    expect(ranked.some((row) => row.medicine.generic_name === 'Paracetamol')).toBe(true)
  })
})
