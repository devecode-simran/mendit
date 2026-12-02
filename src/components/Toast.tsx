import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react'
import { useToast } from '../context/ToastContext'

export function Toast() {
  const { toasts, dismiss } = useToast()
  if (!toasts.length) return null
  return (
    <div className="pointer-events-none absolute inset-x-4 top-14 z-[70] flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-navy px-4 py-3 text-white shadow-xl animate-fade-up"
        >
          {t.tone === 'error' ? (
            <CircleAlert className="mt-0.5 h-4 w-4 text-rose-300" />
          ) : t.tone === 'info' ? (
            <Info className="mt-0.5 h-4 w-4 text-sky-300" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-lime" />
          )}
          <p className="flex-1 text-sm font-bold">{t.message}</p>
          <button type="button" onClick={() => dismiss(t.id)} className="text-white/50">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
