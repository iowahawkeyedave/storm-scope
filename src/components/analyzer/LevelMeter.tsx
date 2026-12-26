import { LEVELS, type Level } from '../../data/levels'

// Five bars, filled up to the current level. The level is also written out beside it.
export function LevelMeter({ level }: { level: Level }) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {LEVELS.map((step) => (
        <span
          key={step.level}
          className={`h-2 flex-1 rounded-full ${step.level <= level.level ? 'bg-current' : 'bg-current opacity-20'}`}
        />
      ))}
    </div>
  )
}

const levelStyles: Record<Level['level'], string> = {
  1: 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
  2: 'border-violet-200 bg-violet-50 text-violet-900 dark:border-violet-900 dark:bg-slate-900 dark:text-violet-200',
  3: 'border-violet-300 bg-violet-100 text-violet-950 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-100',
  4: 'border-violet-500 bg-violet-200 text-violet-950 dark:border-violet-500 dark:bg-violet-900 dark:text-violet-50',
  5: 'border-violet-800 bg-violet-700 text-white dark:border-violet-300 dark:bg-violet-700 dark:text-white',
}

export const levelStyle = (level: Level) => levelStyles[level.level]
