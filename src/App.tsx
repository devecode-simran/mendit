import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout'
import { Home } from './pages/Home'
import { AppProviders } from './providers/AppProviders'

const SearchPage = lazy(() => import('./pages/Search').then((m) => ({ default: m.SearchPage })))
const MedicineDetails = lazy(() => import('./pages/MedicineDetails').then((m) => ({ default: m.MedicineDetails })))
const CartPage = lazy(() => import('./pages/Cart').then((m) => ({ default: m.CartPage })))
const PrescriptionPage = lazy(() => import('./pages/Prescription').then((m) => ({ default: m.PrescriptionPage })))
const Checkout = lazy(() => import('./pages/Checkout').then((m) => ({ default: m.Checkout })))
const OrderSuccess = lazy(() => import('./pages/OrderSuccess').then((m) => ({ default: m.OrderSuccess })))
const TrackingPage = lazy(() => import('./pages/Tracking').then((m) => ({ default: m.TrackingPage })))
const OrdersPage = lazy(() => import('./pages/Orders').then((m) => ({ default: m.OrdersPage })))
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })))
const LoginPage = lazy(() => import('./pages/Login').then((m) => ({ default: m.LoginPage })))
const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })))
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })))

export default function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/medicines/:id" element={<MedicineDetails />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/prescription" element={<PrescriptionPage />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
            <Route path="/track/:id" element={<TrackingPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProviders>
  )
}
