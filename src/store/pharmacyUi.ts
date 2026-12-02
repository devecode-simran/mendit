import { create } from 'zustand'
import type { Medicine } from '../types'
import { track } from './analytics'

type PharmacyUi = {
  rxOpen: boolean
  substituteFor: Medicine | null
  openRx: () => void
  closeRx: () => void
  openSubstitute: (medicine: Medicine) => void
  closeSubstitute: () => void
}

export const usePharmacyUi = create<PharmacyUi>((set) => ({
  rxOpen: false,
  substituteFor: null,
  openRx: () => {
    track('rx_modal_open')
    set({ rxOpen: true })
  },
  closeRx: () => set({ rxOpen: false }),
  openSubstitute: (medicine) => set({ substituteFor: medicine }),
  closeSubstitute: () => set({ substituteFor: null }),
}))
