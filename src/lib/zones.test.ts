import { describe, expect, it } from 'vitest'
import { MOCK_MEDICINES } from '../data/mock'
import { applyZoneToMedicine, etaRange, findZone } from './zones'

describe('hyperlocal zones', () => {
  it('makes Whitefield slower than Indiranagar', () => {
    const dolo = MOCK_MEDICINES.find((item) => item.id === 'med-007')!
    const inner = applyZoneToMedicine(dolo, findZone('indiranagar'))
    const outer = applyZoneToMedicine(dolo, findZone('whitefield'))
    expect(inner.delivery_minutes).toBeLessThan(outer.delivery_minutes)
    expect(etaRange(findZone('whitefield'))).toBe('28–34 min')
  })

  it('marks dark-store SKUs out of stock in Whitefield', () => {
    const strips = MOCK_MEDICINES.find((item) => item.id === 'med-014')!
    const local = applyZoneToMedicine(strips, findZone('indiranagar'))
    const remote = applyZoneToMedicine(strips, findZone('whitefield'))
    expect(local.stock).toBeGreaterThan(0)
    expect(remote.stock).toBe(0)
  })
})
