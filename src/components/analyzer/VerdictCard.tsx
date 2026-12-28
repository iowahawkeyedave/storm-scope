import { LEVELS, type Level } from '../../data/levels'

interface Props {
  level: Level | null
  summary: string
}

export function VerdictCard({ level, summary }: Props) {
  return (
    <section className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-2 border-ink pb-3" aria-live="polite">
      <h2 className="condensed text-[2rem] leading-none @sm:text-4xl font-extrabold text-balance @2xl:text-5xl">
        {level ? `Level ${level.level} of ${LEVELS.length}: ${level.name}` : 'No overall level yet'}
      </h2>
      <div className="max-w-[44ch] text-sm">
        {level && (
          <p>
            <strong>Storm Scope estimate.</strong> {level.meaning}
          </p>
        )}
        <p className="font-semibold">{summary}</p>
      </div>
    </section>
  )
}
