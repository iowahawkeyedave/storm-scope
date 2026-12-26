import type { AnalysisResult as AnalysisResultData, HazardResult } from '../../lib/types'
import { VerdictCard } from './VerdictCard'

interface Props {
  result: AnalysisResultData | null
}

function ratingStyles(rating: number): string {
  if (rating >= 76) return 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-900 dark:text-red-100'
  if (rating >= 51) return 'bg-orange-50 dark:bg-orange-950 border-orange-200 dark:border-orange-800 text-orange-900 dark:text-orange-100'
  if (rating >= 26) return 'bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800 text-yellow-900 dark:text-yellow-100'
  return 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 text-green-900 dark:text-green-100'
}

function HazardPanel({ title, hazard }: { title: string; hazard: HazardResult }) {
  if (hazard.inputsUsed === 0) {
    return (
      <article className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-slate-700 dark:text-slate-300">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1 text-sm">Not enough data. None of the {hazard.inputsTotal} inputs for this hazard were entered.</p>
      </article>
    )
  }

  return (
    <article className={`rounded-lg border p-4 ${ratingStyles(hazard.rating)}`}>
      <div className="flex items-end justify-between">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm font-medium">{hazard.label}</p>
      </div>
      <p className="mt-1 text-2xl font-bold">{hazard.rating}/100</p>
      <p className="text-sm">
        Based on {hazard.inputsUsed} of {hazard.inputsTotal} inputs
      </p>
      {hazard.missingIngredients.length > 0 && (
        <p className="mt-2 text-sm font-semibold">Unconfirmed: enter {hazard.missingIngredients.join(' and ')}</p>
      )}
      {hazard.limiters.length > 0 && (
        <p className="mt-2 text-sm font-semibold">Limited by: {hazard.limiters.join(', ').toLowerCase()}</p>
      )}
      <h4 className="mt-3 text-xs font-semibold uppercase tracking-wider">Top Factors</h4>
      {hazard.factors.length > 0 ? (
        <ul className="mt-2 space-y-1 text-sm">
          {hazard.factors.map((factor) => (
            <li key={factor}>{factor}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm">No contributing factors yet.</p>
      )}
    </article>
  )
}

export function AnalysisResult({ result }: Props) {
  if (!result) {
    return (
      <section className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 text-sm text-slate-600 dark:text-slate-400" aria-live="polite">
        Load a location, try an example or enter values to see tornado, hail, and wind potential.
      </section>
    )
  }

  return (
    <section className="space-y-4" aria-live="polite" aria-label="Analysis results">
      <VerdictCard severity={result.overall} summary={result.summary} />
      <div className="grid gap-3 md:grid-cols-3">
        <HazardPanel title="Tornado" hazard={result.tornado} />
        <HazardPanel title="Hail" hazard={result.hail} />
        <HazardPanel title="Wind" hazard={result.wind} />
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Educational estimate, not a probability, forecast or warning. Follow National Weather Service alerts.
      </p>
    </section>
  )
}
