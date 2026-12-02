import { CreditCard, MapPin, Phone, Smartphone, Upload, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { useCart } from '../context/CartContext'
import { useOrders } from '../context/OrderContext'
import { useToast } from '../context/ToastContext'
import { useUser } from '../context/UserContext'
import { useApiHealth } from '../hooks/useApiHealth'
import { createOrder } from '../services/api'
import { track, trackOnce } from '../store/analytics'
import { useAuth } from '../store/auth'
import { useLiveOrders } from '../store/liveOrders'
import { usePharmacyUi } from '../store/pharmacyUi'

const methods = [
  { id: 'upi' as const, label: 'UPI', icon: Smartphone },
  { id: 'card' as const, label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'cod' as const, label: 'Cash on Delivery', icon: Wallet },
]

export function Checkout() {
  const { items, subtotal, deliveryFee, discount, total, clear, needsPrescription, rxItems } = useCart()
  const { activeAddress, addresses, setActiveAddress, prescription, doctorCallback, rxUnlocked, etaRange, etaMinutes } = useUser()
  const { openRx } = usePharmacyUi()
  const { setLastOrder } = useOrders()
  const startLive = useLiveOrders((s) => s.start)
  const { push } = useToast()
  const [payment, setPayment] = useState<'upi' | 'card' | 'cod'>('upi')
  const [busy, setBusy] = useState(false)
  const [change, setChange] = useState(false)
  const navigate = useNavigate()
  const token = useAuth((s) => s.token)
  const apiOnline = useApiHealth()

  useEffect(() => {
    trackOnce('begin_checkout')
  }, [])

  if (!items.length) {
    return (
      <div className="py-20 text-center">
        <p className="text-xl font-bold">Your cart is empty</p>
        <Button className="mt-4" onClick={() => navigate('/search')}>
          Continue shopping
        </Button>
      </div>
    )
  }

  async function placeOrder() {
    if (apiOnline && !token) {
      navigate('/login?next=/checkout')
      return
    }
    if (needsPrescription && !rxUnlocked) {
      push('Upload a prescription or request a doctor callback', 'error')
      openRx()
      return
    }
    setBusy(true)
    try {
      const order = await createOrder({
        items: items.map((i) => ({ medicine_id: i.medicine.id, quantity: i.quantity })),
        payment_method: payment,
        address: activeAddress,
        prescription_id: prescription?.id,
        doctor_callback: doctorCallback,
      })
      const live = { ...order, eta_minutes: etaMinutes, status: 'Order confirmed' }
      setLastOrder(live)
      startLive(live, etaMinutes)
      track('purchase', { total: live.total, freeDelivery: live.delivery_fee === 0, rx: needsPrescription })
      clear()
      navigate(`/track/${live.id}`)
    } catch (err) {
      push(err instanceof Error ? err.message : 'Failed to place order', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3 pb-4 pt-2">
      <div className="space-y-3">
        <h1 className="text-2xl font-black text-navy">Checkout</h1>
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-navy">Delivery address</h2>
            <button type="button" className="text-sm font-bold text-teal" onClick={() => setChange((v) => !v)}>
              Change
            </button>
          </div>
          <div className="mt-3 flex items-start gap-3 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 text-teal" />
            <div>
              <p className="font-bold">{activeAddress.label}</p>
              <p className="text-muted">
                {activeAddress.line}, {activeAddress.city} {activeAddress.pincode}
              </p>
            </div>
          </div>
          {change && (
            <div className="mt-4 space-y-2">
              {addresses.map((a) => (
                <button
                  key={a.label}
                  type="button"
                  onClick={() => {
                    setActiveAddress(a)
                    setChange(false)
                  }}
                  className="block w-full rounded-2xl bg-fog px-4 py-3 text-left text-sm font-semibold"
                >
                  {a.label} · {a.line}
                </button>
              ))}
            </div>
          )}
        </section>
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-bold text-navy">Delivery</h2>
          <p className="mt-2 text-sm font-semibold">Express delivery</p>
          <p className="text-sm text-muted">{etaRange}</p>
        </section>
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-bold text-navy">Payment</h2>
          <div className="mt-4 space-y-2">
            {methods.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPayment(m.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold ${
                  payment === m.id ? 'border-teal bg-mint' : 'border-slate-200 bg-white'
                }`}
              >
                <m.icon className="h-4 w-4 text-teal" />
                {m.label}
              </button>
            ))}
          </div>
        </section>
      </div>
      <aside className="h-fit rounded-[28px] bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-bold text-navy">Order summary</h2>
        <div className="mb-4 space-y-2 text-sm">
          {items.map((i) => (
            <div key={i.medicine.id} className="flex justify-between text-muted">
              <span>
                {i.medicine.name} × {i.quantity}
              </span>
              <span className="font-semibold text-navy">₹{i.medicine.price * i.quantity}</span>
            </div>
          ))}
        </div>
        <PriceBreakdown subtotal={subtotal} deliveryFee={deliveryFee} discount={discount} total={total} />
        {needsPrescription && (
          <div className="mt-4 rounded-2xl bg-amber-100 p-3">
            <p className="text-sm font-black text-navy">Schedule H / Rx</p>
            <p className="mt-1 text-xs text-muted">
              {rxItems.map((item) => item.medicine.name).join(', ')}
            </p>
            {rxUnlocked ? (
              <p className="mt-2 text-xs font-bold text-teal">
                {doctorCallback ? 'Doctor callback requested' : `Rx on file · ${prescription?.filename}`}
              </p>
            ) : (
              <div className="mt-2 flex flex-col gap-2">
                <button type="button" className="inline-flex items-center gap-1 text-sm font-bold text-teal" onClick={() => openRx()}>
                  <Upload className="h-4 w-4" /> Upload prescription
                </button>
                <button type="button" className="inline-flex items-center gap-1 text-sm font-bold text-teal" onClick={() => openRx()}>
                  <Phone className="h-4 w-4" /> Request a free doctor callback
                </button>
              </div>
            )}
          </div>
        )}
        {apiOnline && !token && (
          <p className="mt-3 text-xs font-bold text-teal">Sign in so this order is saved to your account in the database.</p>
        )}
        <Button className="mt-6 w-full" size="lg" disabled={busy || (needsPrescription && !rxUnlocked)} onClick={() => void placeOrder()}>
          {busy ? 'Placing order…' : apiOnline && !token ? 'Sign in to place order' : 'Place Order'}
        </Button>
      </aside>
    </div>
  )
}
