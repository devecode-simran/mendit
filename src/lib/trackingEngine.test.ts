import { describe, expect, it } from 'vitest'
import { formatCountdown, liveSnapshot } from './trackingEngine'

describe('live tracking engine', () => {
  it('starts at order confirmed', () => {
    const snap = liveSnapshot({ etaMinutes: 18, elapsedSec: 0, needsRx: true })
    expect(snap.currentKey).toBe('confirmed')
    expect(snap.remaining).toBe(18 * 60)
    expect(formatCountdown(snap.remaining)).toBe('18:00')
  })

  it('verifies Rx before packing when the order is Schedule H', () => {
    const early = liveSnapshot({ etaMinutes: 18, elapsedSec: 40, needsRx: true })
    expect(early.currentKey).toBe('rx')
    const otc = liveSnapshot({ etaMinutes: 18, elapsedSec: 40, needsRx: false })
    expect(otc.currentKey).toBe('confirmed')
    expect(otc.steps.find((step) => step.key === 'rx')?.time).toBe('OTC · skipped')
  })

  it('marks packed at 2 display minutes and delivers at T=0', () => {
    const packed = liveSnapshot({ etaMinutes: 12, elapsedSec: 120, needsRx: false })
    expect(packed.currentKey).toBe('packed')
    expect(packed.steps.find((step) => step.key === 'packed')?.label).toBe('Packed in 2 mins')
    const done = liveSnapshot({ etaMinutes: 12, elapsedSec: 12 * 60, needsRx: false })
    expect(done.delivered).toBe(true)
    expect(done.currentKey).toBe('delivered')
    expect(done.remaining).toBe(0)
  })
})
