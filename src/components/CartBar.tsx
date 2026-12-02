import { ChevronRight } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export function CartBar({ navVisible }: { navVisible: boolean }) {
  const { count, total } = useCart()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const hidden =
    !count ||
    ['/cart', '/checkout', '/prescription'].some((p) => pathname.startsWith(p)) ||
    pathname.startsWith('/order-success')

  if (hidden) return null

  return (
    <button
      type="button"
      onClick={() => navigate('/cart')}
      className={`nav-slide absolute inset-x-3 z-40 flex items-center justify-between rounded-xl bg-[#318616] px-3 py-2.5 text-left text-white shadow-[0_8px_24px_rgba(49,134,22,0.35)] ${
        navVisible ? 'bottom-[72px]' : 'bottom-3'
      }`}
    >
      <p className="text-sm font-bold">
        {count} item{count > 1 ? 's' : ''} · ₹{total}
      </p>
      <span className="inline-flex items-center gap-0.5 text-sm font-bold">
        View cart
        <ChevronRight className="h-4 w-4" />
      </span>
    </button>
  )
}
