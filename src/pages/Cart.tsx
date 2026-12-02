import { Phone, ShoppingBag, Upload } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { CartItem } from '../components/CartItem'
import { DeliveryProgress } from '../components/DeliveryProgress'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { useUser } from '../context/UserContext'
import { useMedicines } from '../hooks/useMedicines'
import { track, trackOnce } from '../store/analytics'
import { useCart } from '../store/cartStore'
import { usePharmacyUi } from '../store/pharmacyUi'

export function CartPage() {
  const { items, subtotal, deliveryFee, discount, total, needsPrescription } = useCart()
  const { location, rxUnlocked, etaRange } = useUser()
  const { openRx } = usePharmacyUi()
  const { data } = useMedicines({ sort: 'price_asc' })
  const navigate = useNavigate()

  const blocked = needsPrescription && !rxUnlocked

  useEffect(() => {
    trackOnce('view_cart')
  }, [])

  useEffect(() => {
    if (blocked) trackOnce('rx_gate_shown')
  }, [blocked])

  if (!items.length) {
    return (
      <div className="py-16 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-[28px] bg-navy text-lime">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-black text-navy">Cart is empty</h1>
        <p className="mt-2 text-sm text-muted">Add meds — we’ll dash them in {etaRange}.</p>
        <Button className="mt-6" onClick={() => navigate('/search')}>
          Browse medicines
        </Button>
      </div>
    )
  }

  return (
    <div className="pb-8 pt-2">
      <h1 className="text-2xl font-black text-navy">Cart</h1>
      <p className="text-sm font-semibold text-teal">
        {items.length} items · {location}
      </p>
      <div className="mt-4">
        <DeliveryProgress catalogue={data} variant="panel" />
      </div>
      <div className="mt-3 space-y-2.5">
        {items.map((item) => (
          <CartItem key={item.medicine.id} item={item} />
        ))}
      </div>
      <div className="mt-4 rounded-[24px] bg-white p-4 shadow-sm">
        <p className="mb-3 text-sm font-black text-navy">⚡ Delivery in {etaRange}</p>
        <PriceBreakdown subtotal={subtotal} deliveryFee={deliveryFee} discount={discount} total={total} />
        {needsPrescription && !rxUnlocked && (
          <div className="mt-4 rounded-2xl bg-amber-100 p-3">
            <p className="text-sm font-black text-navy">Schedule H items in cart</p>
            <p className="mt-1 text-xs text-muted">Upload a prescription or request a free doctor callback to checkout.</p>
            <div className="mt-2 flex gap-3">
              <button type="button" className="inline-flex items-center gap-1 text-sm font-bold text-teal" onClick={() => openRx()}>
                <Upload className="h-4 w-4" /> Upload Rx
              </button>
              <button type="button" className="inline-flex items-center gap-1 text-sm font-bold text-teal" onClick={() => openRx()}>
                <Phone className="h-4 w-4" /> Doctor callback
              </button>
            </div>
          </div>
        )}
        <Button className="mt-4 w-full" size="lg" disabled={blocked} onClick={() => navigate('/checkout')}>
          Checkout · ₹{total}
        </Button>
      </div>
    </div>
  )
}
