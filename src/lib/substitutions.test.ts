import { describe, expect, it } from 'vitest'
import { MOCK_MEDICINES } from '../data/mock'
import { findSubstitutes, normalizeDose, saltKey } from './substitutions'

describe('salt substitution', () => {
  it('normalizes dosage spacing', () => {
    expect(normalizeDose('650 mg')).toBe('650mg')
  })

  it('pairs Dolo 650 with Calpol 650', () => {
    const dolo = MOCK_MEDICINES.find((m) => m.id === 'med-007')!
    const calpol = MOCK_MEDICINES.find((m) => m.id === 'med-029')!
    expect(saltKey(dolo)).toBe(saltKey(calpol))
    const alts = findSubstitutes(dolo, MOCK_MEDICINES)
    expect(alts.some((m) => m.id === 'med-029')).toBe(true)
    expect(alts.every((m) => m.stock > 0)).toBe(true)
  })

  it('does not treat Crocin 500mg as a Dolo 650 substitute', () => {
    const dolo = MOCK_MEDICINES.find((m) => m.id === 'med-007')!
    const alts = findSubstitutes(dolo, MOCK_MEDICINES)
    expect(alts.some((m) => m.id === 'med-027')).toBe(false)
  })
})
