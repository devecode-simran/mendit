import { ArrowLeft, Bike, FileText, IndianRupee, Package } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { OrderStatus } from '../components/OrderStatus'
import { getAdminStats, getOrders, getPrescriptions } from '../services/api'
import type { AdminStats, Order, Prescription } from '../types'

export function Admin() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [rx, setRx] = useState<Prescription[]>([])

  useEffect(() => {
    getAdminStats().then(setStats).catch(() => undefined)
    getOrders().then(setOrders).catch(() => undefined)
    getPrescriptions().then(setRx).catch(() => undefined)
  }, [])

  const cards = [
    { label: 'Total Orders', value: stats?.total_orders ?? '—', icon: Package },
    { label: 'Revenue', value: stats ? `₹${stats.revenue}` : '—', icon: IndianRupee },
    { label: 'Active Deliveries', value: stats?.active_deliveries ?? '—', icon: Bike },
    { label: 'Pending Prescriptions', value: stats?.pending_prescriptions ?? '—', icon: FileText },
  ]

  const bars = [62, 78, 54, 90, 70, 88, 96]

  return (
    <div className="min-h-screen bg-fog py-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-teal">
            <ArrowLeft className="h-4 w-4" /> Back to store
          </Link>
          <h1 className="mt-2 font-serif text-4xl text-navy">Partner dashboard</h1>
          <p className="text-sm text-muted">Operations overview · demo data</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-3xl bg-white p-5 shadow-sm">
            <c.icon className="h-5 w-5 text-teal" />
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-muted">{c.label}</p>
            <p className="mt-1 text-3xl font-extrabold text-navy">{c.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-bold text-navy">Weekly order volume</h2>
          <div className="mt-6 flex h-40 items-end gap-3">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 rounded-t-xl bg-gradient-to-t from-teal-dark to-teal" style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-muted">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
        </section>
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-bold text-navy">Delivery status</h2>
          <svg viewBox="0 0 160 160" className="mx-auto mt-4 h-40 w-40">
            <circle cx="80" cy="80" r="54" fill="none" stroke="#e8eeec" strokeWidth="16" />
            <circle cx="80" cy="80" r="54" fill="none" stroke="#0f9d8a" strokeWidth="16" strokeDasharray="250 340" strokeLinecap="round" transform="rotate(-90 80 80)" />
            <text x="80" y="84" textAnchor="middle" className="fill-navy" fontSize="18" fontWeight="700">
              74%
            </text>
          </svg>
          <p className="text-center text-sm text-muted">On-time deliveries this week</p>
        </section>
      </div>
      <section className="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm">
        <div className="px-6 py-4 font-bold text-navy">Orders</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-fog text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-6 py-3">Order</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Payment</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-slate-100">
                  <td className="px-6 py-3 font-semibold">{o.id}</td>
                  <td className="px-6 py-3">₹{o.total}</td>
                  <td className="px-6 py-3">
                    <OrderStatus status={o.status} />
                  </td>
                  <td className="px-6 py-3 uppercase">{o.payment_method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="font-bold text-navy">Prescription verification queue</h2>
        <div className="mt-4 space-y-3">
          {rx.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-2xl bg-fog px-4 py-3 text-sm">
              <div>
                <p className="font-bold">{p.filename}</p>
                <p className="text-xs text-muted">{p.id}</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold capitalize">{p.status}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
