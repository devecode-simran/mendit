const PATH: Array<[number, number]> = [
  [80, 70],
  [140, 90],
  [180, 140],
  [240, 150],
  [280, 180],
  [330, 210],
  [340, 250],
]

function pointOnPath(progress: number): { x: number; y: number } {
  const t = Math.min(1, Math.max(0, progress))
  const scaled = t * (PATH.length - 1)
  const i = Math.min(PATH.length - 2, Math.floor(scaled))
  const local = scaled - i
  const [x1, y1] = PATH[i]
  const [x2, y2] = PATH[i + 1]
  return { x: x1 + (x2 - x1) * local, y: y1 + (y2 - y1) * local }
}

export function MockMap({ progress = 0.55, label = 'Partner en route' }: { progress?: number; label?: string }) {
  const rider = pointOnPath(progress)
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#d7ebe4]" style={{ minHeight: 320 }}>
      <svg viewBox="0 0 400 320" className="h-full w-full" aria-label="Delivery map">
        <rect width="400" height="320" fill="#d7ebe4" />
        <path d="M0 80 H400" stroke="#c3ddd5" strokeWidth="18" />
        <path d="M0 180 H400" stroke="#c3ddd5" strokeWidth="22" />
        <path d="M0 250 H400" stroke="#c3ddd5" strokeWidth="14" />
        <path d="M70 0 V320" stroke="#c3ddd5" strokeWidth="16" />
        <path d="M190 0 V320" stroke="#c3ddd5" strokeWidth="28" />
        <path d="M310 0 V320" stroke="#c3ddd5" strokeWidth="16" />
        <rect x="20" y="20" width="40" height="46" rx="6" fill="#b7d4cb" />
        <rect x="220" y="40" width="70" height="50" rx="8" fill="#b7d4cb" />
        <rect x="330" y="200" width="50" height="60" rx="8" fill="#b7d4cb" />
        <rect x="90" y="200" width="60" height="40" rx="8" fill="#b7d4cb" />
        <path d="M80 70 C 140 90, 180 140, 240 150 S 330 210, 340 250" stroke="#0f9d8a" strokeWidth="4" fill="none" strokeDasharray="8 6" />
        <circle cx="80" cy="70" r="10" fill="#0b1f33" />
        <circle cx="340" cy="250" r="10" fill="#0f9d8a" />
        <g>
          <circle cx={rider.x} cy={rider.y} r="14" fill="#0b1f33" />
          <circle cx={rider.x} cy={rider.y} r="22" fill="none" stroke="#0b1f33" strokeWidth="2" opacity="0.25">
            <animate attributeName="r" values="16;26;16" dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0;0.4" dur="1.8s" repeatCount="indefinite" />
          </circle>
        </g>
      </svg>
      <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-navy shadow">Pharmacy</div>
      <div className="absolute bottom-4 right-4 rounded-full bg-teal px-3 py-1 text-xs font-bold text-white shadow">Home</div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 rounded-full bg-navy px-3 py-1 text-xs font-bold text-white shadow">
        {label}
      </div>
    </div>
  )
}
