import { CAP_MESSAGE, STOCK_MESSAGE, lineCap } from '../lib/cartMath'
import type { Medicine } from '../types'

const SYNC_MS = 140

export class CartSyncError extends Error {
  readonly code: 'cap' | 'stock' | 'network'

  constructor(message: string, code: 'cap' | 'stock' | 'network') {
    super(message)
    this.name = 'CartSyncError'
    this.code = code
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export async function syncCartLine(medicine: Medicine, quantity: number): Promise<void> {
  await wait(SYNC_MS)

  if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('medidash-cart-fail') === '1') {
    throw new CartSyncError('Could not update cart. Try again.', 'network')
  }
  if (quantity < 0) {
    throw new CartSyncError('Invalid quantity', 'cap')
  }
  if (quantity > medicine.stock) {
    throw new CartSyncError(STOCK_MESSAGE, 'stock')
  }
  if (quantity > lineCap(medicine)) {
    throw new CartSyncError(CAP_MESSAGE, 'cap')
  }
}
