import type { TrackingStep } from '../types'

export type LiveStepKey = 'confirmed' | 'rx' | 'packed' | 'rider' | 'out' | 'delivered'

export type PipelineStep = {
  key: LiveStepKey
  label: string
  at: number
  rxOnly?: boolean
}

export const LIVE_PIPELINE: PipelineStep[] = [
  { key: 'confirmed', label: 'Order confirmed', at: 0 },
  { key: 'rx', label: 'Pharmacist verified Rx', at: 40, rxOnly: true },
  { key: 'packed', label: 'Packed in 2 mins', at: 120 },
  { key: 'rider', label: 'Rider assigned', at: 200 },
  { key: 'out', label: 'Out for delivery', at: 280 },
  { key: 'delivered', label: 'Delivered', at: Number.POSITIVE_INFINITY },
]

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function liveSnapshot(opts: { etaMinutes: number; elapsedSec: number; needsRx: boolean }) {
  const etaSec = Math.max(60, Math.round(opts.etaMinutes * 60))
  const elapsed = Math.max(0, opts.elapsedSec)
  const remaining = Math.max(0, etaSec - elapsed)
  const delivered = remaining === 0

  const pipeline = LIVE_PIPELINE.map((step) => (step.key === 'delivered' ? { ...step, at: etaSec } : step))

  let activeIndex = 0
  for (let i = 0; i < pipeline.length; i += 1) {
    const step = pipeline[i]
    if (step.rxOnly && !opts.needsRx) continue
    if (elapsed >= step.at) activeIndex = i
  }
  if (delivered) activeIndex = pipeline.length - 1

  const steps: TrackingStep[] = pipeline.map((step, index) => {
    const skippedRx = Boolean(step.rxOnly && !opts.needsRx)
    const isCurrent = !skippedRx && index === activeIndex
    const completed =
      skippedRx || index < activeIndex || (delivered && step.key === 'delivered')
    let time: string | null = null
    if (skippedRx) time = 'OTC · skipped'
    else if (step.key === 'confirmed') time = 'Just now'
    else if (completed || isCurrent) {
      const mins = Math.max(1, Math.round(step.at / 60))
      time = step.key === 'packed' ? '2 min' : `${mins} min`
    }
    if (step.key === 'delivered') time = delivered ? 'Done' : skippedRx ? time : null
    if (isCurrent && !delivered) time = 'Now'
    return {
      key: step.key,
      label: step.label,
      completed: completed || isCurrent,
      current: isCurrent && !delivered ? true : delivered && step.key === 'delivered',
      time,
    }
  })

  const current = pipeline[activeIndex]
  const progress = Math.min(1, elapsed / etaSec)

  return {
    remaining,
    etaSec,
    progress,
    delivered,
    currentKey: current.key,
    status: delivered ? 'Delivered' : current.label,
    steps,
  }
}
