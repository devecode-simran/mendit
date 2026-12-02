import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { LiveCountdown } from '../components/LiveCountdown'
import { OrderStatus } from '../components/OrderStatus'
import { ReorderButton } from '../components/ReorderButton'
import { useOrders } from '../context/OrderContext'
import { useApiHealth } from '../hooks/useApiHealth'
import { useNow } from '../hooks/useLiveTracking'
import { TRACKING_TICK_MS } from '../lib/constants'
import { liveSnapshot } from '../lib/trackingEngine'
import { getOrders } from '../services/api'
import { useAuth } from '../store/auth'
import { useLiveOrders } from '../store/liveOrders'

export function OrdersPage() {
  const { history, replaceHistory } = useOrders()
  const token = useAuth((s) => s.token)
  const apiOnline = useApiHealth()
  const clocks = useLiveOrders((s) => s.clocks)
  const now = useNow(Object.keys(clocks).length > 0)

  useEffect(() => {
    if (apiOnline && !token) {
      replaceHistory([])
      return
    }
    getOrders()
      .then(replaceHistory)
      .catch(() => replaceHistory([]))
  }, [apiOnline, token, replaceHistory])

  if (apiOnline && !token) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-black">Sign in to see orders</h1>
        <p className="mt-2 text-sm text-muted">Account orders are stored in the database, scoped to your user.</p>
        <Link to="/login?next=/orders" className="mt-4 inline-block text-sm font-bold text-teal">
          Sign in →
        </Link>
      </div>
    )
  }

  if (!history.length) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-black">No orders yet</h1>
        <p className="mt-2 text-sm text-muted">Your previous orders will appear here.</p>
      </div>
    )
  }

  const ranked = [...history].sort((a, b) => {
    const aLive = Boolean(clocks[a.id])
    const bLive = Boolean(clocks[b.id])
    if (aLive !== bLive) return aLive ? -1 : 1
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  return (
    <div className="pb-4 pt-2">
      <h1 className="text-2xl font-black text-navy">Orders</h1>
      <p className="text-sm text-muted">Active dark-store runs sit on top. Reorder past baskets in one tap.</p>
      <div className="mt-4 space-y-2.5">
        {ranked.map((order) => {
          const clock = clocks[order.id]
          const live = clock
            ? liveSnapshot({
                etaMinutes: clock.etaMinutes,
                elapsedSec: Math.floor((now - clock.startedAt) / TRACKING_TICK_MS),
                needsRx: clock.needsRx,
              })
            : null
          const status = live?.status ?? order.status
          const delivered = live?.delivered ?? order.status === 'Delivered'

          return (
            <div key={order.id} className="rounded-[24px] bg-white p-4 shadow-sm">
              <Link to={`/track/${order.id}`} className="block">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-black text-navy">{order.id}</p>
                    <p className="text-xs text-muted">
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}{' '}
                      · {order.items.length} items
                    </p>
                  </div>
                  <p className="font-black">₹{order.total}</p>
                </div>
                {live && !live.delivered && (
                  <div className="mt-3">
                    <LiveCountdown remaining={live.remaining} delivered={false} etaMinutes={clock.etaMinutes} compact />
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <OrderStatus status={status} />
                  <span className="text-xs font-bold text-teal">Track →</span>
                </div>
              </Link>
              {delivered && (
                <div className="mt-3">
                  <ReorderButton order={order} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
