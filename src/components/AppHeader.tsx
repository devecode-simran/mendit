import { ChevronDown, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { useAuth } from '../store/auth'
import { LocationPicker } from './LocationPicker'
import { Modal } from './Modal'

export function AppHeader() {
  const { zone, etaLabel, etaMinutes } = useUser()
  const session = useAuth((s) => s.user)
  const [open, setOpen] = useState(false)

  return (
    <>
      <header className="relative z-20 bg-white px-4 pb-2 pt-1">
        <div className="flex w-full items-start justify-between gap-3">
          <button type="button" onClick={() => setOpen(true)} className="min-w-0 flex-1 text-left">
            <p className="text-[11px] font-bold text-teal">{etaLabel}</p>
            <div className="mt-0.5 flex items-center gap-1 text-[16px] font-bold text-navy">
              {zone.area}, {zone.city}
              <ChevronDown className="h-4 w-4" />
            </div>
            <p className="flex items-center gap-1 text-[12px] text-muted">
              <MapPin className="h-3 w-3" />
              {zone.store}
            </p>
          </button>
          <div className="flex flex-col items-end gap-1">
            <div className="rounded-md bg-navy px-2 py-1 text-[11px] font-bold text-lime">{etaMinutes} mins</div>
            <Link to={session ? '/profile' : '/login'} className="text-[11px] font-bold text-teal">
              {session ? session.name.split(' ')[0] : 'Sign in'}
            </Link>
          </div>
        </div>
      </header>
      <Modal open={open} title="Choose delivery location" onClose={() => setOpen(false)}>
        <LocationPicker onPicked={() => setOpen(false)} />
      </Modal>
    </>
  )
}
