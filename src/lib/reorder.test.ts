import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MOCK_MEDICINES, MOCK_ORDERS } from '../data/mock'
import { DEFAULT_ZONE } from './zones'

vi.mock('../services/api', () => ({
  getMedicines: async () => MOCK_MEDICINES,
}))

const addItem = vi.fn(async () => ({ ok: true, quantity: 1 }))

vi.mock('../store/cartStore', () => ({
  useCartStore: {
    getState: () => ({ addItem }),
  },
}))

describe('1-tap reorder', () => {
  beforeEach(() => {
    addItem.mockClear()
  })

  it('restores in-stock SKUs from a past order', async () => {
    const { reorderOrder } = await import('./reorder')
    const { added, skipped } = await reorderOrder(MOCK_ORDERS[0], DEFAULT_ZONE)
    expect(added).toBeGreaterThan(0)
    expect(added + skipped).toBe(MOCK_ORDERS[0].items.length)
    expect(addItem).toHaveBeenCalled()
  })
})
