import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Battery, Signal, Wifi, WifiOff } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'
import { CartBar } from '../components/CartBar'
import { MobileNav } from '../components/MobileNav'
import { NetworkLab } from '../components/NetworkLab'
import { OfflineBanner } from '../components/OfflineBanner'
import { PmMetricsDrawer } from '../components/PmMetricsDrawer'
import { RouteFallback } from '../components/RouteFallback'
import { RxUploadModal } from '../components/RxUploadModal'
import { SubstituteDrawer } from '../components/SubstituteDrawer'
import { Toast } from '../components/Toast'
import { useCart } from '../context/CartContext'
import { useUser } from '../context/UserContext'
import { applyZoneToCatalogue } from '../lib/zones'
import { getMedicines } from '../services/api'
import { useAnalytics } from '../store/analytics'
import { useNetworkStore } from '../store/network'
import { usePharmacyUi } from '../store/pharmacyUi'

export function AppLayout() {
  const { pathname } = useLocation()
  const { count, refreshFromCatalogue } = useCart()
  const { zone } = useUser()
  const retryTick = useNetworkStore((s) => s.retryTick)
  const openLab = useNetworkStore((s) => s.openLab)
  const simulatedOffline = useNetworkStore((s) => s.simulatedOffline)
  const labOpen = useNetworkStore((s) => s.labOpen)
  const drawerOpen = useAnalytics((s) => s.drawerOpen)
  const toggleDrawer = useAnalytics((s) => s.toggleDrawer)
  const setDrawer = useAnalytics((s) => s.setDrawer)
  const sheetOpen = usePharmacyUi((s) => s.rxOpen || Boolean(s.substituteFor)) || labOpen || drawerOpen
  const [navVisible, setNavVisible] = useState(true)
  const lastY = useRef(0)
  const nodeRef = useRef<HTMLElement | null>(null)
  const isAdmin = pathname.startsWith('/admin')
  const isHome = pathname === '/'
  const extraPad =
    count > 0 &&
    !['/cart', '/checkout', '/prescription'].some((p) => pathname.startsWith(p)) &&
    !pathname.startsWith('/order-success')

  useEffect(() => {
    setNavVisible(true)
    lastY.current = 0
  }, [pathname])

  useEffect(() => {
    getMedicines()
      .then((items) => refreshFromCatalogue(applyZoneToCatalogue(items, zone)))
      .catch(() => undefined)
  }, [refreshFromCatalogue, zone.id, retryTick])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        toggleDrawer()
      }
      if (event.key === 'Escape') setDrawer(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleDrawer, setDrawer])

  const scrollRef = useCallback((el: HTMLElement | null) => {
    if (nodeRef.current) nodeRef.current.onscroll = null
    nodeRef.current = el
    if (!el) return
    el.onscroll = () => {
      const y = el.scrollTop
      const delta = y - lastY.current
      if (y < 16) setNavVisible(true)
      else if (delta > 4) setNavVisible(false)
      else if (delta < -4) setNavVisible(true)
      lastY.current = y
    }
  }, [])

  if (isAdmin) {
    return (
      <Suspense fallback={<RouteFallback />}>
        <Outlet />
      </Suspense>
    )
  }

  return (
    <div className="app-stage">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-bold">
        Skip to content
      </a>
      <div className="app-phone" style={{ background: isHome ? '#ffe14a' : '#f4f4f4' }}>
        <div className="app-status" style={{ color: '#1c1c1c' }}>
          <span>9:41</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleDrawer} className="text-[10px] font-black tracking-widest text-teal" aria-label="PM metrics">
              PM
            </button>
            <button type="button" onClick={openLab} className="flex items-center gap-1.5" aria-label="Network lab">
              <Signal className="h-3 w-3" />
              {simulatedOffline ? <WifiOff className="h-3 w-3 text-rose-600" /> : <Wifi className="h-3 w-3" />}
              <Battery className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <OfflineBanner />
        {!isHome && <AppHeader />}
        <main
          id="main-content"
          ref={scrollRef}
          className={`app-scroll page-enter ${isHome ? '' : 'px-4'} ${extraPad ? '!pb-44' : ''}`}
        >
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
        <CartBar navVisible={navVisible && !sheetOpen} />
        <MobileNav visible={navVisible && !sheetOpen} />
        <Toast />
        <RxUploadModal />
        <SubstituteDrawer />
        <NetworkLab />
        <PmMetricsDrawer />
      </div>
    </div>
  )
}
