import { useMemo } from 'react'
import { computePmMetrics, formatPct } from '../lib/analytics'
import { formatINR } from '../lib/pricing'
import { useAnalytics } from '../store/analytics'
import { Button } from './Button'

function Meter({
  label,
  value,
  hint,
  tone = 'lime',
}: {
  label: string
  value: string
  hint: string
  tone?: 'lime' | 'rose'
}) {
  return (
    <div className="rounded-2xl bg-white/10 px-3 py-3 ring-1 ring-white/10">
      <p className="text-[10px] font-black uppercase tracking-widest text-white/50">{label}</p>
      <p className={`mt-1 text-2xl font-black tabular-nums ${tone === 'rose' ? 'text-rose-300' : 'text-lime'}`}>
        {value}
      </p>
      <p className="mt-1 text-[11px] leading-snug text-white/55">{hint}</p>
    </div>
  )
}

export function PmMetricsDrawer() {
  const open = useAnalytics((s) => s.drawerOpen)
  const events = useAnalytics((s) => s.events)
  const setDrawer = useAnalytics((s) => s.setDrawer)
  const reset = useAnalytics((s) => s.reset)
  const metrics = useMemo(() => computePmMetrics(events), [events])
  const recent = events.slice(-8).reverse()

  if (!open) return null

  return (
    <div className="absolute inset-0 z-[95] flex items-end justify-center bg-navy/70 p-3">
      <button type="button" className="absolute inset-0" aria-label="Close PM metrics" onClick={() => setDrawer(false)} />
      <div className="relative mb-16 max-h-[82%] w-full overflow-y-auto rounded-[28px] bg-[#111] p-5 text-white shadow-2xl animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-lime">PM metrics drawer</p>
            <h3 className="mt-1 text-lg font-black">Session product analytics</h3>
            <p className="mt-1 text-xs text-white/55">⌘K / Ctrl+K · live from this demo, not mocked.</p>
          </div>
          <button type="button" className="text-xs font-bold text-white/60" onClick={() => setDrawer(false)}>
            Close
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Meter
            label="Cart conversion"
            value={formatPct(metrics.cartConversion)}
            hint={`${metrics.purchases} purchase${metrics.purchases === 1 ? '' : 's'} / ${metrics.adds} add${metrics.adds === 1 ? '' : 's'}`}
          />
          <Meter
            label="Rx upload drop-off"
            value={formatPct(metrics.rxDropoff)}
            hint={`${metrics.rxCompleted} completed / ${metrics.rxOpens} Rx opens`}
            tone={metrics.rxDropoff > 0.4 && metrics.rxOpens > 0 ? 'rose' : 'lime'}
          />
          <Meter
            label="Average order value"
            value={metrics.purchases ? formatINR(Math.round(metrics.aov)) : '—'}
            hint={`GMV ${formatINR(Math.round(metrics.gmv))}`}
          />
          <Meter
            label="FD threshold uplift"
            value={metrics.fdUnlocks ? formatINR(Math.round(metrics.fdUplift)) : '—'}
            hint={`${metrics.fdUnlocks} unlock${metrics.fdUnlocks === 1 ? '' : 's'} · ${formatPct(metrics.fdShare)} of orders shipped free`}
          />
        </div>
        <div className="mt-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/45">Live event stream</p>
          {recent.length === 0 ? (
            <p className="mt-2 text-xs text-white/45">Add to cart, open Rx, or check out — events appear here.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {recent.map((event, index) => (
                <li key={`${event.at}-${index}`} className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white/80">{event.name}</span>
                  <span className="tabular-nums text-white/40">
                    {new Date(event.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button variant="outline" className="mt-4 w-full border-white/20 bg-transparent text-white hover:bg-white/10" onClick={reset}>
          Reset session metrics
        </Button>
      </div>
    </div>
  )
}
