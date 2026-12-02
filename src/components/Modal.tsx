import { X } from 'lucide-react'
import type { ReactNode } from 'react'

type Props = {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ open, title, onClose, children }: Props) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-[80] flex items-end justify-center bg-navy/50 p-3">
      <button type="button" className="absolute inset-0" aria-label="Close" onClick={onClose} />
      <div className="relative mb-20 w-full rounded-[28px] bg-white p-5 shadow-2xl animate-fade-up">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-black text-navy">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-slate-400">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
