import { HAZARD_INGREDIENTS, HAZARD_WEIGHTS, METRIC_DEFINITIONS } from '../data/metrics'
import type { AnalysisResult, HazardKey, HazardLabel, HazardResult, MetricDefinition, MetricInput, MetricKey, OverallSeverity } from './types'

const EMPTY_HAZARD: HazardResult = {
  rating: 0,
  label: 'Low',
  factors: [],
  inputsUsed: 0,
  inputsTotal: 0,
  missingIngredients: [],
  limiters: [],
}

function emptyHazard(hazard: HazardKey): HazardResult {
  return { ...EMPTY_HAZARD, inputsTotal: HAZARD_WEIGHTS[hazard].length }
}

function toValidNumber(value: number | undefined): number | null {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    return null
  }

  return value
}

function normalizeMetricValue(metric: MetricKey, value: number): number {
  const definition = METRIC_DEFINITIONS[metric]
  const normalized = definition.inputMode === 'absolute' ? Math.abs(value) : value

  if (normalized < definition.min) return definition.min
  if (normalized > definition.max) return definition.max

  return normalized
}

function getMetricScore(metric: MetricKey, value: number): { score: number; interpretation: string } {
  const definition = METRIC_DEFINITIONS[metric]
  const normalizedValue = normalizeMetricValue(metric, value)
  const matchingBand = definition.bands.find((band) => normalizedValue <= band.max)

  if (!matchingBand) {
    return { score: 0, interpretation: 'No threshold match' }
  }

  return { score: interpolateScore(definition, normalizedValue), interpretation: matchingBand.interpretation }
}

// Bands keep their score except near an edge, where the score ramps into the
// neighbouring band so a tiny change in input never causes a large jump.
function interpolateScore({ min, bands }: MetricDefinition, value: number): number {
  let score = bands[0].score
  let lower = min

  for (let i = 0; i < bands.length - 1; i++) {
    const edge = bands[i].max
    const width = edge - lower
    const nextWidth = bands[i + 1].max - edge
    const reach = 0.2 * Math.min(width, nextWidth)
    const progress = Math.max(0, Math.min(1, (value - (edge - reach)) / (2 * reach)))
    score += progress * (bands[i + 1].score - bands[i].score)
    lower = edge
  }

  return score
}

function checkIngredients(hazard: HazardKey, input: Partial<MetricInput>) {
  let gate = 1
  const missingIngredients: string[] = []
  const limiters: string[] = []

  for (const { name, sources } of HAZARD_INGREDIENTS[hazard]) {
    const fractions = sources.flatMap(({ metric, full }) => {
      const value = toValidNumber(input[metric])
      return value === null ? [] : [Math.min(1, normalizeMetricValue(metric, value) / full)]
    })

    if (fractions.length === 0) {
      missingIngredients.push(name)
      continue
    }

    const present = Math.max(...fractions)
    if (present < 1) {
      gate *= present
      limiters.push(present === 0 ? `No ${name}` : `Weak ${name}`)
    }
  }

  return { gate, missingIngredients, limiters }
}

function toHazardLabel(score: number): HazardLabel {
  if (score >= 76) return 'High'
  if (score >= 51) return 'Elevated'
  if (score >= 26) return 'Moderate'
  return 'Low'
}

function toOverallSeverity(score: number): OverallSeverity {
  if (score >= 71) return 'high'
  if (score >= 46) return 'moderate'
  if (score >= 21) return 'slight'
  return 'none'
}

function buildHazardResult(hazard: HazardKey, input: Partial<MetricInput>): HazardResult {
  const weights = HAZARD_WEIGHTS[hazard]
  const scoredMetrics: Array<{ metric: MetricKey; contribution: number; interpretation: string }> = []
  let weightedScoreTotal = 0
  let weightTotal = 0

  for (const { metric, weight } of weights) {
    const value = toValidNumber(input[metric])
    if (value === null) continue

    const metricScore = getMetricScore(metric, value)
    const contribution = metricScore.score * weight

    weightedScoreTotal += contribution
    weightTotal += weight
    scoredMetrics.push({
      metric,
      contribution,
      interpretation: metricScore.interpretation,
    })
  }

  if (weightTotal === 0) {
    return emptyHazard(hazard)
  }

  const { gate, missingIngredients, limiters } = checkIngredients(hazard, input)
  const rating = Math.max(0, Math.min(100, Math.round((weightedScoreTotal / weightTotal) * gate)))
  const factors = scoredMetrics
    .sort((a, b) => b.contribution - a.contribution)
    .map(({ metric, interpretation }) => `${METRIC_DEFINITIONS[metric].label}: ${interpretation}`)

  return {
    rating,
    label: toHazardLabel(rating),
    factors,
    inputsUsed: scoredMetrics.length,
    inputsTotal: weights.length,
    missingIngredients,
    limiters,
  }
}

export function analyzeSetup(input: Partial<MetricInput>): AnalysisResult {
  try {
    const values = Object.values(input).filter((value) => toValidNumber(value) !== null)
    if (values.length === 0) {
      return {
        overall: 'none',
        tornado: emptyHazard('tornado'),
        hail: emptyHazard('hail'),
        wind: emptyHazard('wind'),
        summary: 'Enter at least one valid metric to generate an analysis.',
      }
    }

    const tornado = buildHazardResult('tornado', input)
    const hail = buildHazardResult('hail', input)
    const wind = buildHazardResult('wind', input)

    const overallScore = Math.max(tornado.rating, hail.rating, wind.rating)
    const overall = toOverallSeverity(overallScore)
    const [dominantName, dominant] = ([
      ['tornado', tornado],
      ['hail', hail],
      ['wind', wind],
    ] as const).slice().sort((a, b) => b[1].rating - a[1].rating)[0]

    let summary = `Overall ${overall} severe potential. Primary concern: ${dominantName}.`
    if (overallScore === 0) {
      summary = 'No severe potential indicated by the values entered.'
    } else if (dominant.missingIngredients.length > 0) {
      summary += ` Unconfirmed: no value entered for ${dominant.missingIngredients.join(' or ')}.`
    } else if (dominant.inputsUsed * 2 < dominant.inputsTotal) {
      summary += ` Based on limited data (${dominant.inputsUsed} of ${dominant.inputsTotal} inputs).`
    }

    return {
      overall,
      tornado,
      hail,
      wind,
      summary,
    }
  } catch (error) {
    console.error('Analyzer failed, returning safe fallback result.', error)
    return {
      overall: 'none',
      tornado: emptyHazard('tornado'),
      hail: emptyHazard('hail'),
      wind: emptyHazard('wind'),
      summary: 'Analysis unavailable. Please verify inputs and try again.',
    }
  }
}
