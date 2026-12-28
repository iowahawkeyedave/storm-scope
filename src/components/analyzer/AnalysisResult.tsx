import type { ReactNode } from 'react'
import type { AnalysisResult as AnalysisResultData, HazardResult, IngredientRating } from '../../lib/types'
import { LEVELS, type Level } from '../../data/levels'
import { INGREDIENT_GROUPS } from '../../data/metrics'
import { InfoTip } from '../shared/InfoTip'
import { SkyCover } from './SkyCover'
import { VerdictCard } from './VerdictCard'

interface Props {
  result: AnalysisResultData | null
}

const SHOWN_FACTORS = 2

// One line of the chart: circle, name, level, then the reasons.
function Row({ level, color, name, note, children }: {
  level: Level | null
  color: string
  name: ReactNode
  note: string
  children: ReactNode
}) {
  return (
    <li className="relative grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 border-b border-line py-2.5 @2xl:grid-cols-[2.25rem_11rem_8rem_minmax(0,1fr)]">
      <span className={color}>
        <SkyCover level={level} />
      </span>
      <div className="self-center font-bold @2xl:self-start @2xl:pt-1.5">{name}</div>
      <p className="self-center text-right text-lg font-extrabold @2xl:self-start @2xl:pt-1 @2xl:text-left">
        {level ? `${level.level} ${level.name}` : <span className="text-sm text-mute">{note}</span>}
      </p>
      <div className="col-span-2 col-start-2 text-sm @2xl:col-span-1 @2xl:col-start-4 @2xl:pt-2">{children}</div>
    </li>
  )
}

function HazardRow({ title, hazard }: { title: string; hazard: HazardResult }) {
  const top = hazard.factors.slice(0, SHOWN_FACTORS)
  const rest = hazard.factors.slice(SHOWN_FACTORS)

  return (
    <Row level={hazard.level} color="text-red" name={<h4>{title}</h4>} note={hazard.inputsUsed ? 'No level' : 'No data'}>
      {hazard.inputsUsed === 0 ? (
        <p>Not enough data. None of the {hazard.inputsTotal} inputs for this hazard were entered.</p>
      ) : (
        <>
          <p>
            {hazard.level ? `Score ${hazard.rating}/100. ` : <strong>Enter CAPE to get a level. </strong>}
            Based on {hazard.inputsUsed} of {hazard.inputsTotal} inputs
          </p>
          {hazard.level && hazard.missingIngredients.length > 0 && (
            <p className="font-bold">Unconfirmed: enter {hazard.missingIngredients.join(' and ')}</p>
          )}
          {hazard.limiters.length > 0 && <p className="font-bold">Limited by: {hazard.limiters.join('; ')}</p>}
          {top.length > 0 ? (
            <ul className="mt-1 text-mute" aria-label="Top Factors">
              {top.map((factor) => (
                <li key={factor}>{factor}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-mute">No contributing factors yet.</p>
          )}
          {rest.length > 0 && (
            <details className="text-mute">
              <summary className="cursor-pointer font-semibold text-ink">
                {rest.length} more {rest.length === 1 ? 'factor' : 'factors'}
              </summary>
              <ul>
                {rest.map((factor) => (
                  <li key={factor}>{factor}</li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </Row>
  )
}

function IngredientRow({ name, level, detail }: IngredientRating) {
  return (
    <Row
      level={level}
      color="text-blue"
      note="No data"
      name={
        <>
          {name}{' '}
          <InfoTip id={`ingredient-${name.split(' ')[0].toLowerCase()}-info`} label={name}>
            {INGREDIENT_GROUPS.find((group) => group.name === name)?.info}
          </InfoTip>
        </>
      }
    >
      <p>{detail}</p>
    </Row>
  )
}

function Scale() {
  return (
    <div className="mt-4 text-sm">
      <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="The five levels">
        {LEVELS.map((level) => (
          <li key={level.level} className="flex items-center gap-1.5">
            <span className="text-mute">
              <SkyCover level={level} className="size-5" />
            </span>
            {level.level} {level.name}
          </li>
        ))}
      </ul>
      <details className="mt-2">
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
    </div>
  )
}

export function AnalysisResult({ result }: Props) {
  if (!result) {
    return (
      <section className="border-y-2 border-ink py-6" aria-live="polite">
        <p className="max-w-[48ch] text-lg">Load a location, try an example or enter values to see tornado, hail, and wind potential.</p>
        <Scale />
      </section>
    )
  }

  return (
    <section className="@container" aria-live="polite" aria-label="Analysis results">
      <VerdictCard level={result.overall} summary={result.summary} />
      <h3 className="mt-4 text-lg font-extrabold">Hazards</h3>
      <ul>
        <HazardRow title="Tornado" hazard={result.tornado} />
        <HazardRow title="Hail" hazard={result.hail} />
        <HazardRow title="Wind" hazard={result.wind} />
      </ul>
      <h3 className="mt-4 text-lg font-extrabold">Ingredients</h3>
      <ul>
        {result.ingredients.map((ingredient) => (
          <IngredientRow key={ingredient.name} {...ingredient} />
        ))}
      </ul>
      <Scale />
      <p className="mt-3 max-w-[75ch] text-xs text-mute">
        This is Storm Scope's own scale, not a Storm Prediction Center outlook. It is an educational estimate, not a probability, forecast or warning. Follow National Weather Service alerts.
      </p>
    </section>
  )
}
