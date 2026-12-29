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
  const [example, setExample] = useState('')
  const resultsRef = useRef<HTMLDivElement>(null)

  // Replace every field with a set of values and analyze them straight away.
  const loadMetrics = (metrics: Partial<MetricInputData>, from: string, exampleName = '') => {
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
    setExample(exampleName)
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
    setExample('')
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
          setExample('')
        }}
      />
    )
  }

  const advancedFilled = ADVANCED_METRICS.filter((key) => fields[key]?.trim()).length

  return (
    <>
      <div className="space-y-4 bg-rail px-4 pb-4 lg:col-start-1 lg:row-start-2 lg:px-5">
        <div>
          <h1 className="text-lg font-extrabold">Severe Weather Setup Analyzer</h1>
          <p className="text-sm text-mute">Provide atmospheric metrics to estimate tornado, hail, and wind potential from this setup.</p>
        </div>

        <LocationLoader onLoad={(metrics) => loadMetrics(metrics, 'Showing forecast values for your chosen place and time.')} />

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-full text-base font-extrabold">Or try an example:</span>
          {EXAMPLE_SETUPS.map((item) => (
            <button
              key={item.name}
              type="button"
              className="btn"
              aria-pressed={example === item.name}
              onClick={() => loadMetrics(item.metrics, `Showing a made-up example: ${item.name.toLowerCase()}.`, item.name)}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <div ref={resultsRef} className="min-w-0 px-4 py-5 lg:col-start-2 lg:row-start-1 lg:row-span-4 lg:px-9">
        <div className="max-w-4xl">
          <p role="status" className="mb-2 text-sm empty:hidden">
            {source}
          </p>
          <AnalysisResult result={result} />
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="border-t border-line bg-rail px-4 py-4 lg:col-start-1 lg:row-start-3 lg:px-5"
        aria-label="Storm setup metric form"
      >
        <h2 className="text-base font-extrabold">Setup values</h2>
        <p className="mt-1 mb-3 text-sm text-mute">Enter what you have, or adjust the loaded values, then analyze.</p>

        <div>{CORE_METRICS.map(renderInput)}</div>

        <details className="mt-2 border-y border-line py-2">
          <summary className="cursor-pointer text-sm font-semibold">
            Advanced inputs ({advancedFilled} of {ADVANCED_METRICS.length} filled)
          </summary>
          {ADVANCED_GROUPS.map((group) => (
            <fieldset key={group.title} className="mt-3">
              <legend className="mb-2 text-sm font-extrabold">{group.title}</legend>
              <div>{group.metrics.map(renderInput)}</div>
            </fieldset>
          ))}
        </details>

        <div className="mt-4 flex gap-2">
          <button type="submit" className="btn btn-primary">
            Analyze Setup
          </button>
          <button type="button" onClick={clear} className="btn">
            Clear
          </button>
        </div>
      </form>
    </>
  )
}
