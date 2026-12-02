import { describe, expect, it } from 'vitest'
import { computePmMetrics, type AnalyticsEvent } from './analytics'

function ev(name: string, props?: AnalyticsEvent['props']): AnalyticsEvent {
  return { name, at: 1, props }
}

describe('PM metrics', () => {
  it('computes cart conversion, AOV and Rx drop-off', () => {
    const metrics = computePmMetrics([
      ev('add_to_cart'),
      ev('add_to_cart'),
      ev('begin_checkout'),
      ev('rx_modal_open'),
      ev('rx_modal_open'),
      ev('rx_completed'),
      ev('purchase', { total: 400, freeDelivery: false }),
      ev('purchase', { total: 600, freeDelivery: true }),
      ev('fd_nudge'),
      ev('fd_unlock', { extra: 120 }),
    ])
    expect(metrics.cartConversion).toBe(1)
    expect(metrics.aov).toBe(500)
    expect(metrics.rxDropoff).toBe(0.5)
    expect(metrics.fdUplift).toBe(120)
    expect(metrics.fdShare).toBe(0.5)
  })
})
