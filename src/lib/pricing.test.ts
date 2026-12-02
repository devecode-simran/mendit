import { describe, expect, it } from 'vitest'
import { quoteCart, roundMoney } from './pricing'

describe('quoteCart', () => {
  it('charges delivery below the free threshold', () => {
    expect(quoteCart(100)).toEqual({ deliveryFee: 29, discount: 0, total: 129 })
  })

  it('applies free delivery and 5% off at ₹499', () => {
    const result = quoteCart(499)
    expect(result.deliveryFee).toBe(0)
    expect(result.discount).toBe(roundMoney(499 * 0.05))
    expect(result.total).toBe(roundMoney(499 - result.discount))
  })

  it('keeps an empty cart at zero', () => {
    expect(quoteCart(0)).toEqual({ deliveryFee: 0, discount: 0, total: 0 })
  })
})
