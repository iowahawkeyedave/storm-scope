import { useRef, useState, type FormEvent } from 'react'
import { EXAMPLE_SETUPS } from '../../data/examples'
import { GLOSSARY_TERMS } from '../../data/glossary'
import { METRIC_DEFINITIONS } from '../../data/metrics'
import { analyzeSetup } from '../../lib/analyzer'
import type { AnalysisResult as AnalysisResultData, MetricInput as MetricInputData, MetricKey } from '../../lib/types'
import { AnalysisResult } from './AnalysisResult'
import { LocationLoader } from './LocationLoader'
import { MetricInput } from './MetricInput'

// Shown up front: enough to get a first reading for all three hazards.
const CORE_METRICS: MetricKey[] = ['mlcape', 'cin', 'shear0to6', 'srh0to1', 'lclHeight', 'lapseRate700to500', 'dcape']

const ADVANCED_GROUPS: Array<{ title: string; metrics: MetricKey[] }> = [
  { title: 'Instability', metrics: ['cape', 'mucape', 'lapseRateSfcTo3km'] },
  { title: 'Wind shear and rotation', metrics: ['shear0to1', 'effectiveShear', 'srh0to3', 'wind850to500'] },
  { title: 'Temperature', metrics: ['freezingLevel'] },
  { title: 'Composite indices', metrics: ['ehi', 'stp', 'stpFixed', 'scp'] },
]

const ADVANCED_METRICS = ADVANCED_GROUPS.flatMap((group) => group.metrics)
const METRIC_ORDER = [...CORE_METRICS, ...ADVANCED_METRICS]

// The most specific glossary entry for a metric.
function glossaryTerm(key: MetricKey) {
  return GLOSSARY_TERMS.filter((term) => term.relatedMetrics?.includes(key)).sort(
    (a, b) => a.relatedMetrics!.length - b.relatedMetrics!.length,
  )[0]
}

// The range a field accepts. CIN may be typed as a negative number.
function range(key: MetricKey) {
  const { min, max, inputMode } = METRIC_DEFINITIONS[key]
  return { min: inputMode === 'absolute' ? -max : min, max }
}

function parseValues(fields: Partial<Record<MetricKey, string>>): Partial<MetricInputData> {
  const values: Partial<MetricInputData> = {}
  for (const key of METRIC_ORDER) {
    const raw = fields[key]?.trim()
    if (!raw) continue
    const value = Number(raw)
    const { min, max } = range(key)
    if (Number.isFinite(value) && value >= min && value <= max) values[key] = value
  }
  return values
}

export function MetricForm() {
  const [fields, setFields] = useState<Partial<Record<MetricKey, string>>>({})
  const [result, setResult] = useState<AnalysisResultData | null>(null)
  const [source, setSource] = useState('')
  const resultsRef = useRef<HTMLDivElement>(null)

  // Replace every field with a set of values and analyze them straight away.
  const loadMetrics = (metrics: Partial<MetricInputData>, from: string) => {
    const next: Partial<Record<MetricKey, string>> = {}
    for (const key of METRIC_ORDER) {
      const value = metrics[key]
      if (value === undefined || !Number.isFinite(value)) continue
      const { min, max } = range(key)
      const places = METRIC_DEFINITIONS[key].unit === 'index' || METRIC_DEFINITIONS[key].unit === '°C/km' ? 1 : 0
      next[key] = String(Number(Math.max(min, Math.min(max, value)).toFixed(places)))
    }
    setFields(next)
    setSource(from)
    setResult(analyzeSetup(parseValues(next)))
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setResult(analyzeSetup(parseValues(fields)))
    resultsRef.current?.scrollIntoView({ block: 'start' })
  }

  const clear = () => {
    setFields({})
    setSource('')
    setResult(null)
  }

  const renderInput = (key: MetricKey) => {
    const metric = METRIC_DEFINITIONS[key]
    const term = glossaryTerm(key)
    return (
      <MetricInput
        key={key}
        label={metric.label}
        name={key}
        unit={metric.unit}
        description={term?.definition ?? metric.description}
        glossaryHref={term ? `/glossary#${term.id}` : undefined}
        {...range(key)}
        placeholder={`${metric.min} - ${metric.max}`}
        value={fields[key] ?? ''}
        onChange={(value) => {
          setFields((prev) => ({ ...prev, [key]: value }))
          setSource('')
        }}
      />
    )
  }

  const advancedFilled = ADVANCED_METRICS.filter((key) => fields[key]?.trim()).length

  return (
    <section className="space-y-5">
      <LocationLoader onLoad={(metrics) => loadMetrics(metrics, 'Showing forecast values for your chosen place and time.')} />

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-700 dark:text-slate-300">Or try an example:</span>
        {EXAMPLE_SETUPS.map((example) => (
          <button
            key={example.name}
            type="button"
            className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            onClick={() => loadMetrics(example.metrics, `Showing a made-up example: ${example.name.toLowerCase()}.`)}
          >
            {example.name}
          </button>
        ))}
      </div>

      <div ref={resultsRef} className="space-y-2">
        <p role="status" className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {source}
        </p>
        <AnalysisResult result={result} />
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5"
        aria-label="Storm setup metric form"
      >
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Setup values</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Enter what you have, or adjust the loaded values, then analyze.</p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">{CORE_METRICS.map(renderInput)}</div>

        <details className="mt-2 rounded-md border border-slate-200 dark:border-slate-700 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-slate-100">
            Advanced inputs ({advancedFilled} of {ADVANCED_METRICS.length} filled)
          </summary>
          {ADVANCED_GROUPS.map((group) => (
            <fieldset key={group.title} className="mt-4">
              <legend className="mb-2 text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                {group.title}
              </legend>
              <div className="grid gap-4 md:grid-cols-2">{group.metrics.map(renderInput)}</div>
            </fieldset>
          ))}
        </details>

        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            className="rounded-md bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 transition hover:bg-slate-700 dark:hover:bg-slate-300"
          >
            Analyze Setup
          </button>
          <button
            type="button"
            onClick={clear}
            className="rounded-md border border-slate-300 dark:border-slate-600 px-4 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Clear
          </button>
        </div>
      </form>
    </section>
  )
}
