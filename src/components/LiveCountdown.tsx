import { formatCountdown } from '../lib/trackingEngine'

export function LiveCountdown({
  remaining,
  delivered,
  etaMinutes,
  compact = false,
}: {
  remaining: number
  delivered: boolean
  etaMinutes: number
  compact?: boolean
}) {
  if (compact) {
    return (
      <div className="flex items-center justify-between rounded-2xl bg-navy px-3 py-2.5 text-white">
        <p className="text-[11px] font-bold text-lime">{delivered ? 'Delivered' : 'Arriving in'}</p>
        <p className="text-lg font-black tabular-nums">{delivered ? 'Done' : formatCountdown(remaining)}</p>
      </div>
    )
  }

  return (
    <div className="rounded-[28px] bg-navy px-5 py-6 text-center text-white">
      <p className="text-[11px] font-black uppercase tracking-widest text-lime">
        {delivered ? 'Delivered' : 'Live SLA clock'}
      </p>
      <p
        className={`mt-1 font-black tabular-nums tracking-tight ${
          delivered ? 'text-3xl text-lime' : 'countdown-pulse text-5xl'
        }`}
      >
        {delivered ? 'You’re all set' : formatCountdown(remaining)}
      </p>
      <p className="mt-2 text-xs text-white/70">
        {delivered
          ? 'Dark-store run complete'
          : `${etaMinutes}-min promise · demo clock is compressed`}
      </p>
    </div>
  )
}
