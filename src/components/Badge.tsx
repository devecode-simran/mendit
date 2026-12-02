import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  tone?: 'rx' | 'ok' | 'warn' | 'muted' | 'teal'
  className?: string
}

const tones: Record<NonNullable<Props['tone']>, string> = {
  rx: 'bg-amber-50 text-amber-800 border-amber-100',
  ok: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  warn: 'bg-orange-50 text-orange-700 border-orange-100',
  muted: 'bg-slate-100 text-slate-600 border-slate-200',
  teal: 'bg-mint text-teal-dark border-teal/10',
}

export function Badge({ children, tone = 'muted', className = '' }: Props) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  )
}
