import type { ReactNode } from 'react'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { SessionBootstrap } from '../components/SessionBootstrap'
import { CartProvider } from '../context/CartContext'
import { OrderProvider } from '../context/OrderContext'
import { ToastProvider } from '../context/ToastContext'
import { UserProvider } from '../context/UserContext'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <UserProvider>
          <CartProvider>
            <OrderProvider>
              <SessionBootstrap>{children}</SessionBootstrap>
            </OrderProvider>
          </CartProvider>
        </UserProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}
