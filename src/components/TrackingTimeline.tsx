import { Check } from 'lucide-react'
import type { TrackingStep } from '../types'

export function TrackingTimeline({ steps }: { steps: TrackingStep[] }) {
  return (
    <ol className="space-y-0">
      {steps.map((step, i) => (
        <li key={step.key} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                step.current
                  ? 'border-teal bg-teal text-white shadow-[0_0_0_6px_rgba(15,157,138,0.15)]'
                  : step.completed
                    ? 'border-teal bg-teal text-white'
                    : 'border-slate-200 bg-white text-slate-300'
              }`}
            >
              {step.completed && !step.current ? <Check className="h-4 w-4" /> : <span className="h-2 w-2 rounded-full bg-current" />}
            </div>
            {i < steps.length - 1 && (
              <div className={`h-10 w-0.5 ${step.completed ? 'bg-teal' : 'bg-slate-200'}`} />
            )}
          </div>
          <div className="pb-6">
            <p className={`text-sm font-bold ${step.current ? 'text-teal' : 'text-navy'}`}>{step.label}</p>
            {step.time && <p className="text-xs text-muted">{step.time}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
