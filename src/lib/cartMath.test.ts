import { describe, expect, it } from 'vitest'
import { MOCK_MEDICINES } from '../data/mock'
import { CAP_MESSAGE, lineCap, remainingForFreeDelivery, suggestOtcs, upsertLine } from './cartMath'
import type { Medicine } from '../types'

const para = MOCK_MEDICINES.find((m) => m.id === 'med-001')!
const ors = MOCK_MEDICINES.find((m) => m.id === 'med-003')!
const crocin = MOCK_MEDICINES.find((m) => m.id === 'med-027')!

function med(partial: Partial<Medicine> & Pick<Medicine, 'id' | 'price'>): Medicine {
  return { ...para, prescription_required: false, stock: 40, ...partial }
}

describe('lineCap', () => {
  it('caps at 5 even when stock is high', () => {
    expect(lineCap(med({ id: 'x', price: 10, stock: 240 }))).toBe(5)
  })

  it('never exceeds remaining stock', () => {
    expect(lineCap(med({ id: 'x', price: 10, stock: 2 }))).toBe(2)
  })
})

describe('remainingForFreeDelivery', () => {
  it('shows the gap below ₹499', () => {
    expect(remainingForFreeDelivery(474)).toBe(25)
  })

  it('is zero once the threshold is met', () => {
    expect(remainingForFreeDelivery(499)).toBe(0)
  })
})

describe('suggestOtcs', () => {
  it('prefers ORS and Crocin to close a small gap', () => {
    const found = suggestOtcs(MOCK_MEDICINES, [], 30)
    expect(found.map((m) => m.id).slice(0, 2)).toEqual(['med-003', 'med-027'])
  })

  it('skips Rx medicines and items already at the cap', () => {
    const cappedOrs = upsertLine([], ors, lineCap(ors))
    const found = suggestOtcs(MOCK_MEDICINES, cappedOrs, 40)
    expect(found.some((m) => m.id === 'med-003')).toBe(false)
    expect(found.every((m) => !m.prescription_required)).toBe(true)
  })
})

describe('upsertLine', () => {
  it('removes a line at quantity 0', () => {
    const next = upsertLine(upsertLine([], crocin, 1), crocin, 0)
    expect(next).toEqual([])
  })
})

describe('messages', () => {
  it('explains the pack cap', () => {
    expect(CAP_MESSAGE).toContain('5')
  })
})
