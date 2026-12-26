import type { AnalysisResult as AnalysisResultData, HazardResult, IngredientRating } from '../../lib/types'
import { LEVELS } from '../../data/levels'
import { INGREDIENT_GROUPS } from '../../data/metrics'
import { InfoTip } from '../shared/InfoTip'
import { LevelMeter, levelStyle } from './LevelMeter'
import { VerdictCard } from './VerdictCard'

interface Props {
  result: AnalysisResultData | null
}

const noLevelStyle =
  'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'

function IngredientList({ ingredients }: { ingredients: IngredientRating[] }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <h3 className="text-lg font-semibold">Ingredients</h3>
      <ul className="mt-2 grid gap-3 md:grid-cols-2">
        {ingredients.map(({ name, level, detail }) => (
          <li key={name} className="space-y-1">
            <div className="relative text-sm font-semibold">
              {name}{' '}
              <InfoTip id={`ingredient-${name.split(' ')[0].toLowerCase()}-info`} label={name}>
                {INGREDIENT_GROUPS.find((group) => group.name === name)?.info}
              </InfoTip>
              : {level ? `Level ${level.level}, ${level.name}` : 'No data'}
            </div>
            {level && (
              <div className="text-violet-600 dark:text-violet-400">
                <LevelMeter level={level} />
              </div>
            )}
            <p className="text-xs text-slate-600 dark:text-slate-400">{detail}</p>
          </li>
        ))}
      </ul>
    </section>
  )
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
    <article className={`rounded-lg border p-4 ${hazard.level ? levelStyle(hazard.level) : noLevelStyle}`}>
      <div className="flex items-end justify-between">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm font-medium">{hazard.level?.name}</p>
      </div>
      {hazard.level ? (
        <>
          <p className="mt-1 mb-2 text-2xl font-bold">
            Level {hazard.level.level} <span className="text-sm font-medium">(score {hazard.rating}/100)</span>
          </p>
          <LevelMeter level={hazard.level} />
        </>
      ) : (
        <p className="mt-1 text-sm font-semibold">Enter CAPE to get a level.</p>
      )}
      <p className="mt-2 text-sm">
        Based on {hazard.inputsUsed} of {hazard.inputsTotal} inputs
      </p>
      {hazard.level && hazard.missingIngredients.length > 0 && (
        <p className="mt-2 text-sm font-semibold">Unconfirmed: enter {hazard.missingIngredients.join(' and ')}</p>
      )}
      {hazard.limiters.length > 0 && (
        <p className="mt-2 text-sm font-semibold">Limited by: {hazard.limiters.join('; ')}</p>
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
      <VerdictCard level={result.overall} summary={result.summary} />
      <IngredientList ingredients={result.ingredients} />
      <div className="grid gap-3 md:grid-cols-3">
        <HazardPanel title="Tornado" hazard={result.tornado} />
        <HazardPanel title="Hail" hazard={result.hail} />
        <HazardPanel title="Wind" hazard={result.wind} />
      </div>
      <details className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
        <summary className="cursor-pointer font-semibold">What the five levels mean</summary>
        <dl className="mt-2 space-y-1">
          {LEVELS.map((level) => (
            <div key={level.level}>
              <dt className="inline font-semibold">
                {level.level}. {level.name}:
              </dt>{' '}
              <dd className="inline">{level.meaning}</dd>
            </div>
          ))}
        </dl>
      </details>
      <p className="text-xs text-slate-600 dark:text-slate-400">
        This is Storm Scope's own scale, not a Storm Prediction Center outlook. It is an educational estimate, not a probability, forecast or warning. Follow National Weather Service alerts.
      </p>
    </section>
  )
}
