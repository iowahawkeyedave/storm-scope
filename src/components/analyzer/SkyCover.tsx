import type { Level } from '../../data/levels'

// Weather-map sky cover: the circle fills by quarters as the level rises.
// The level is always written out beside it. No level draws a dashed circle.
const WEDGES: Partial<Record<Level['level'], string>> = {
  2: 'M0 0V-17A17 17 0 0 1 17 0Z',
  3: 'M0-17A17 17 0 0 1 0 17Z',
  4: 'M0 0V-17A17 17 0 1 1-17 0Z',
  5: 'M0-17A17 17 0 1 1 0 17A17 17 0 1 1 0-17Z',
}

export function SkyCover({ level, className = 'size-9' }: { level: Level | null; className?: string }) {
  const wedge = level && WEDGES[level.level]
  return (
    <svg viewBox="-20 -20 40 40" className={`shrink-0 ${className}`} aria-hidden="true">
      {wedge && <path d={wedge} fill="currentColor" />}
      <circle r="17" fill="none" strokeWidth="2" className="stroke-ink" strokeDasharray={level ? undefined : '4 4'} />
    </svg>
  )
}
