import { Activity, Bell, ChevronRight, FileText, HelpCircle, MapPin, Package, User, Wifi } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { useAnalytics } from '../store/analytics'
import { useNetworkStore } from '../store/network'

const rows = [
  { icon: Package, label: 'Orders', to: '/orders' },
  { icon: FileText, label: 'Prescriptions', to: '/prescription' },
  { icon: MapPin, label: 'Saved addresses', to: '/checkout' },
  { icon: Bell, label: 'Notifications', to: '/profile' },
  { icon: HelpCircle, label: 'Help & Support', to: '/profile' },
]

export function Profile() {
  const { user, location, addresses, prescription, etaRange } = useUser()
  const openLab = useNetworkStore((s) => s.openLab)
  const profile = useNetworkStore((s) => s.profile)
  const toggleDrawer = useAnalytics((s) => s.toggleDrawer)

  return (
    <div className="pb-4 pt-2">
      <div className="rounded-[28px] bg-navy p-5 text-white">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime text-xl font-black text-navy">
          {user.name.charAt(0)}
        </div>
        <p className="mt-3 text-2xl font-black">{user.name}</p>
        <p className="text-sm text-white/60">{user.email}</p>
        <p className="text-sm text-white/60">{user.phone}</p>
      </div>
      <section className="mt-3 rounded-[24px] bg-white p-4">
        <p className="text-[11px] font-black uppercase tracking-widest text-teal">Addresses</p>
        {addresses.map((a) => (
          <div key={a.label} className="mt-3 rounded-2xl bg-fog px-4 py-3">
            <p className="font-black">{a.label}</p>
            <p className="text-sm text-muted">
              {a.line}, {a.city}
            </p>
          </div>
        ))}
        <p className="mt-2 text-xs text-muted">
          Delivering to {location} · {etaRange}
        </p>
      </section>
      <section className="mt-3 overflow-hidden rounded-[24px] bg-white">
        {rows.map((row) => (
          <Link key={row.label} to={row.to} className="flex items-center gap-3 px-4 py-3.5">
            <row.icon className="h-5 w-5 text-teal" />
            <span className="flex-1 font-bold">{row.label}</span>
            <ChevronRight className="h-4 w-4 text-slate-300" />
          </Link>
        ))}
      </section>
      <button
        type="button"
        onClick={toggleDrawer}
        className="mt-3 flex w-full items-center gap-3 rounded-[24px] bg-white px-4 py-3.5 text-left"
      >
        <Activity className="h-5 w-5 text-teal" />
        <span className="flex-1">
          <span className="block font-bold text-navy">PM metrics drawer</span>
          <span className="block text-xs text-muted">⌘K / Ctrl+K · live session conversion</span>
        </span>
        <ChevronRight className="h-4 w-4 text-slate-300" />
      </button>
      <button
        type="button"
        onClick={openLab}
        className="mt-3 flex w-full items-center gap-3 rounded-[24px] bg-white px-4 py-3.5 text-left"
      >
        <Wifi className="h-5 w-5 text-teal" />
        <span className="flex-1">
          <span className="block font-bold text-navy">Network lab</span>
          <span className="block text-xs text-muted">Latency / offline · currently {profile}</span>
        </span>
        <ChevronRight className="h-4 w-4 text-slate-300" />
      </button>
      <p className="mt-3 rounded-[24px] bg-white px-4 py-3 text-sm text-muted">
        <User className="mr-2 inline h-4 w-4 text-teal" />
        Rx on file: {prescription ? prescription.filename : 'none yet'}
      </p>
    </div>
  )
}
