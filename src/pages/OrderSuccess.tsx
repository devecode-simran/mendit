import { Check } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { useOrders } from '../context/OrderContext'
import { useUser } from '../context/UserContext'

export function OrderSuccess() {
  const { id } = useParams()
  const { lastOrder } = useOrders()
  const navigate = useNavigate()
  const { etaRange } = useUser()
  const orderId = id || lastOrder?.id || 'MD-20260903-1042'

  useEffect(() => {
    const timer = window.setTimeout(() => navigate(`/track/${orderId}`), 1400)
    return () => window.clearTimeout(timer)
  }, [navigate, orderId])

  return (
    <div className="px-1 py-10 text-center">
      <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-lime text-navy animate-pop">
        <Check className="h-12 w-12" strokeWidth={3} />
      </div>
      <h1 className="text-[32px] font-black leading-tight text-navy">Order placed!</h1>
      <p className="mt-2 text-muted">Your medicines are on the way.</p>
      <div className="mt-6 rounded-[28px] bg-white p-5 text-left shadow-sm">
        <p className="text-[11px] font-black uppercase tracking-widest text-muted">Order ID</p>
        <p className="text-lg font-black text-navy">{orderId}</p>
        <p className="mt-4 text-[11px] font-black uppercase tracking-widest text-muted">ETA</p>
        <p className="text-lg font-black text-teal">{etaRange}</p>
      </div>
      <div className="mt-6 flex flex-col gap-2">
        <Button size="lg" onClick={() => navigate(`/track/${orderId}`)}>
          Track Order
        </Button>
        <Button size="lg" variant="outline" onClick={() => navigate('/')}>
          Continue Shopping
        </Button>
      </div>
    </div>
  )
}
