import type { ReactNode } from 'react'

export { useCart } from '../store/cartStore'

/** Zustand persists the cart; this wrapper stays so existing providers keep compiling. */
export function CartProvider({ children }: { children: ReactNode }) {
  return children
}
