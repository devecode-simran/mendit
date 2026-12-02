import { ClipboardList, Home, Search, ShoppingBag, User } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useActiveLiveCount } from '../hooks/useLiveTracking'

const items = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search, end: false },
  { to: '/orders', label: 'Orders', icon: ClipboardList, end: false },
  { to: '/cart', label: 'Cart', icon: ShoppingBag, end: false },
  { to: '/profile', label: 'Account', icon: User, end: false },
]

export function MobileNav({ visible }: { visible: boolean }) {
  const { count } = useCart()
  const liveCount = useActiveLiveCount()
  return (
    <nav
      aria-label="Primary"
      className={`nav-slide absolute inset-x-0 bottom-0 z-50 border-t border-[#ececec] bg-white pb-[env(safe-area-inset-bottom)] ${
        visible ? '' : 'nav-slide-hide pointer-events-none'
      }`}
    >
      <div className="flex items-stretch justify-around px-1 pt-1.5 pb-2">
        {items.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative flex min-w-[56px] flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
                isActive ? 'text-teal' : 'text-[#9a9a9a]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 1.8} />
                {item.label}
                {item.to === '/cart' && count > 0 && (
                  <span className="absolute right-1 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-teal px-1 text-[9px] font-bold text-white">
                    {count}
                  </span>
                )}
                {item.to === '/orders' && liveCount > 0 && (
                  <span className="absolute right-1 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-navy px-1 text-[9px] font-bold text-lime">
                    {liveCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
