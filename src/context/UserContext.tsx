import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { ZONE_STORAGE_KEY } from '../lib/constants'
import { DEFAULT_ZONE, ZONES, etaRange, findZone, type Zone } from '../lib/zones'
import type { Address, Prescription } from '../types'

type User = {
  name: string
  email: string
  phone: string
}

type UserContextValue = {
  user: User
  location: string
  setLocation: (value: string) => void
  zone: Zone
  setZone: (zone: Zone) => void
  etaMinutes: number
  etaLabel: string
  etaRange: string
  addresses: Address[]
  activeAddress: Address
  setActiveAddress: (address: Address) => void
  prescription: Prescription | null
  setPrescription: (rx: Prescription | null) => void
  doctorCallback: boolean
  requestCallback: () => void
  rxUnlocked: boolean
}

const UserContext = createContext<UserContextValue | null>(null)

export const LOCATIONS = ZONES.map((zone) => zone.label)

export { ZONES }

function readStoredZone(): Zone {
  try {
    return findZone(localStorage.getItem(ZONE_STORAGE_KEY))
  } catch {
    return DEFAULT_ZONE
  }
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [zone, setZoneState] = useState<Zone>(readStoredZone)
  const [prescription, setPrescriptionState] = useState<Prescription | null>(() => {
    try {
      const raw = localStorage.getItem('medidash-rx')
      return raw ? (JSON.parse(raw) as Prescription) : null
    } catch {
      return null
    }
  })
  const [doctorCallback, setDoctorCallback] = useState(() => localStorage.getItem('medidash-rx-callback') === '1')

  const addresses = useMemo(() => ZONES.map((item) => item.address), [])

  function setZone(next: Zone) {
    setZoneState(next)
    localStorage.setItem(ZONE_STORAGE_KEY, next.id)
  }

  const value = useMemo(
    () => ({
      user: {
        name: 'Aditi Sharma',
        email: 'aditi.sharma@email.com',
        phone: '+91 98450 22110',
      },
      location: zone.label,
      setLocation: (value: string) => setZone(findZone(value)),
      zone,
      setZone,
      etaMinutes: zone.eta,
      etaLabel: `Delivery in ${zone.eta} minutes`,
      etaRange: etaRange(zone),
      addresses,
      activeAddress: zone.address,
      setActiveAddress: (address: Address) => {
        const match = ZONES.find((item) => item.address.label === address.label)
        if (match) setZone(match)
      },
      prescription,
      setPrescription: (rx: Prescription | null) => {
        setPrescriptionState(rx)
        if (rx) localStorage.setItem('medidash-rx', JSON.stringify(rx))
        else localStorage.removeItem('medidash-rx')
        if (!rx) {
          setDoctorCallback(false)
          localStorage.removeItem('medidash-rx-callback')
        }
      },
      doctorCallback,
      requestCallback: () => {
        setDoctorCallback(true)
        localStorage.setItem('medidash-rx-callback', '1')
      },
      rxUnlocked: Boolean(prescription) || doctorCallback,
    }),
    [zone, addresses, prescription, doctorCallback],
  )

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export function useUser() {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used within UserProvider')
  return ctx
}
