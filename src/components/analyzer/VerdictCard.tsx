import { LEVELS, type Level } from '../../data/levels'
import { LevelMeter, levelStyle } from './LevelMeter'

interface Props {
  level: Level | null
  summary: string
}

export function VerdictCard({ level, summary }: Props) {
  if (!level) {
    return (
      <section
        className="space-y-2 rounded-lg border border-slate-200 bg-white p-4 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        aria-live="polite"
      >
        <h2 className="text-xl font-bold">No overall level yet</h2>
        <p className="text-sm">{summary}</p>
      </section>
    )
  }

  return (
    <section className={`space-y-2 rounded-lg border p-4 ${levelStyle(level)}`} aria-live="polite">
      <p className="text-xs font-semibold uppercase tracking-wider">Storm Scope estimate</p>
      <h2 className="text-2xl font-bold">
        Level {level.level} of {LEVELS.length}: {level.name}
      </h2>
      <LevelMeter level={level} />
      <p className="text-sm font-medium">{level.meaning}</p>
      <p className="text-sm">{summary}</p>
    </section>
  )
}
