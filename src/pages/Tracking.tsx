import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { DeliveryCard } from '../components/DeliveryCard'
import { LiveCountdown } from '../components/LiveCountdown'
import { MockMap } from '../components/MockMap'
import { ReorderButton } from '../components/ReorderButton'
import { TrackingTimeline } from '../components/TrackingTimeline'
import { useOrders } from '../context/OrderContext'
import { useLiveTracking } from '../hooks/useLiveTracking'
import { getTracking } from '../services/api'
import { useLiveOrders } from '../store/liveOrders'
import type { Tracking } from '../types'

export function TrackingPage() {
  const { id } = useParams()
  const live = useLiveTracking(id)
  const clock = useLiveOrders((s) => (id ? s.clocks[id] : undefined))
  const { history } = useOrders()
  const [tracking, setTracking] = useState<Tracking | null>(null)
  const [error, setError] = useState<string | null>(null)
  const order = clock?.order ?? history.find((item) => item.id === id)

  useEffect(() => {
    if (!id) return
    setError(null)
    getTracking(id)
      .then(setTracking)
      .catch((err: unknown) => {
        if (clock) return
        setError(err instanceof Error ? err.message : 'Unable to load tracking')
      })
  }, [id, clock])

  if (error && !live) {
    return (
      <div className="py-16 text-center">
        <p className="font-black text-navy">Could not load tracking</p>
        <p className="text-sm text-muted">{error}</p>
      </div>
    )
  }

  if (!live && !tracking) {
    return <div className="py-16 text-center text-muted">Live tracking…</div>
  }

  const steps = live?.steps ?? tracking?.steps ?? []
  const status = live?.status ?? tracking?.status ?? 'On the way'
  const delivered = live?.delivered ?? tracking?.status === 'Delivered'
  const showRider = live ? ['rider', 'out', 'delivered'].includes(live.currentKey) : true
  const progress = live?.progress ?? (delivered ? 1 : 0.55)

  return (
    <div className="pb-4 pt-2">
      <p className="text-[11px] font-black uppercase tracking-widest text-teal">
        {live ? 'Dark-store pipeline' : 'Live tracking'}
      </p>
      <h1 className="text-xl font-black text-navy">#{id}</h1>
      <p className="text-lg font-black text-teal">{status}</p>
      {live && (
        <div className="mt-3">
          <LiveCountdown remaining={live.remaining} delivered={live.delivered} etaMinutes={live.clock.etaMinutes} />
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-teal transition-[width] duration-300"
              style={{ width: `${Math.round(live.progress * 100)}%` }}
            />
          </div>
        </div>
      )}
      <div className="mt-4">
        <MockMap progress={progress} label={showRider ? (delivered ? 'Delivered' : 'Partner en route') : 'Packing at dark store'} />
      </div>
      <div className="mt-3 rounded-[24px] bg-white p-4 shadow-sm">
        <p className="mb-3 text-[11px] font-black uppercase tracking-widest text-muted">Status</p>
        <TrackingTimeline steps={steps} />
      </div>
      {showRider && (
        <div className="mt-3">
          <DeliveryCard name={tracking?.partner_name} rating={tracking?.partner_rating} />
        </div>
      )}
      {order && (
        <div className="mt-3 rounded-[24px] bg-white p-4 shadow-sm">
          <p className="text-[11px] font-black uppercase tracking-widest text-muted">Items</p>
          <ul className="mt-2 space-y-1 text-sm">
            {order.items.map((item) => (
              <li key={item.medicine_id} className="flex justify-between gap-3">
                <span className="font-semibold text-navy">
                  {item.name} × {item.quantity}
                </span>
                <span className="text-muted">₹{item.price * item.quantity}</span>
              </li>
            ))}
          </ul>
          {delivered && (
            <div className="mt-3">
              <ReorderButton order={order} size="md" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
