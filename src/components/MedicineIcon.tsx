const palettes: Record<string, { bg: string; fg: string }> = {
  'pill-amber': { bg: '#FFE7A3', fg: '#C27800' },
  'pill-blue': { bg: '#CDE4FF', fg: '#2563EB' },
  'sachet-orange': { bg: '#FFD2A8', fg: '#EA580C' },
  'capsule-gold': { bg: '#F6E27A', fg: '#B45309' },
  'pill-white': { bg: '#E8EEF5', fg: '#475569' },
  'pill-yellow': { bg: '#FFF1A8', fg: '#CA8A04' },
  'pill-red': { bg: '#FFC9CF', fg: '#DC2626' },
  'pill-orange': { bg: '#FFD0A8', fg: '#C2410C' },
  'jar-green': { bg: '#B8F0D4', fg: '#047857' },
  'pill-teal': { bg: '#B8F3EC', fg: '#0F766E' },
  'pill-cream': { bg: '#F4E6C3', fg: '#A16207' },
  'bottle-amber': { bg: '#FFD7A1', fg: '#C2410C' },
  'device-white': { bg: '#D9E4F0', fg: '#334155' },
  'tube-green': { bg: '#C5F2C8', fg: '#15803D' },
  'box-red': { bg: '#FFC1C1', fg: '#B91C1C' },
  'bottle-pink': { bg: '#FFD0E8', fg: '#DB2777' },
  'box-blue': { bg: '#C9DBFF', fg: '#1D4ED8' },
  'bottle-white': { bg: '#E9EEF5', fg: '#64748B' },
}

export function MedicineIcon({ kind, className = '' }: { kind: string; className?: string }) {
  const pal = palettes[kind] ?? { bg: '#D9FFE8', fg: '#00A574' }
  const shape = kind.startsWith('bottle')
    ? 'bottle'
    : kind.startsWith('jar')
      ? 'jar'
      : kind.startsWith('tube')
        ? 'tube'
        : kind.startsWith('box') || kind.startsWith('device')
          ? 'box'
          : kind.startsWith('sachet')
            ? 'sachet'
            : 'pill'

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${className}`} style={{ background: pal.bg }}>
      <div className="absolute -right-6 -top-8 h-20 w-20 rounded-full bg-white/30" />
      <div className="absolute -bottom-8 -left-6 h-16 w-16 rounded-full bg-black/5" />
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden>
        {shape === 'pill' && (
          <>
            <rect x="12" y="24" width="40" height="16" rx="8" fill={pal.fg} />
            <rect x="12" y="24" width="20" height="16" rx="8" fill="white" opacity="0.35" />
          </>
        )}
        {shape === 'bottle' && (
          <>
            <rect x="26" y="8" width="12" height="8" rx="2" fill={pal.fg} />
            <rect x="20" y="16" width="24" height="36" rx="8" fill={pal.fg} />
            <rect x="24" y="22" width="16" height="18" rx="4" fill="white" opacity="0.35" />
          </>
        )}
        {shape === 'jar' && (
          <>
            <rect x="18" y="12" width="28" height="8" rx="3" fill={pal.fg} />
            <rect x="16" y="20" width="32" height="32" rx="10" fill={pal.fg} />
            <ellipse cx="32" cy="30" rx="10" ry="5" fill="white" opacity="0.28" />
          </>
        )}
        {shape === 'tube' && (
          <>
            <rect x="28" y="8" width="8" height="10" rx="2" fill={pal.fg} />
            <path d="M18 18h28l-6 34H24L18 18z" fill={pal.fg} />
          </>
        )}
        {shape === 'box' && (
          <>
            <rect x="14" y="16" width="36" height="32" rx="6" fill={pal.fg} />
            <rect x="20" y="22" width="24" height="8" rx="2" fill="white" opacity="0.35" />
          </>
        )}
        {shape === 'sachet' && (
          <>
            <path d="M20 12h24l4 40H16L20 12z" fill={pal.fg} />
            <path d="M24 20h16" stroke="white" strokeOpacity="0.4" strokeWidth="3" />
          </>
        )}
      </svg>
    </div>
  )
}
