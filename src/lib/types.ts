import type { Level } from '../data/levels'

export type HazardKey = 'tornado' | 'hail' | 'wind'

export type MetricKey =
  | 'cape'
  | 'mlcape'
  | 'mucape'
  | 'cin'
  | 'shear0to1'
  | 'shear0to6'
  | 'srh0to1'
  | 'srh0to3'
  | 'effectiveShear'
  | 'lclHeight'
  | 'lapseRate700to500'
  | 'lapseRateSfcTo3km'
  | 'freezingLevel'
  | 'dcape'
  | 'wind850to500'
  | 'ehi'
  | 'stp'
  | 'stpFixed'
  | 'scp'

export interface MetricInput {
  cape: number
  mlcape: number
  mucape: number
  cin: number
  shear0to1: number
  shear0to6: number
  srh0to1: number
  srh0to3: number
  effectiveShear: number
  lclHeight: number
  lapseRate700to500: number
  lapseRateSfcTo3km: number
  freezingLevel: number
  dcape: number
  wind850to500: number
  ehi: number
  stp: number
  stpFixed: number
  scp: number
}

export interface MetricBand {
  max: number
  score: number
  label: string
  interpretation: string
}

export interface MetricDefinition {
  key: MetricKey
  label: string
  unit: string
  min: number
  max: number
  description: string
  inputMode?: 'direct' | 'absolute'
  bands: MetricBand[]
}

export interface HazardWeight {
  metric: MetricKey
  weight: number
}

export interface HazardIngredient {
  name: string
  // Any one of these metrics can satisfy the ingredient. The ingredient is fully
  // present once a value reaches `full`, and scales down to nothing at zero.
  sources: Array<{ metric: MetricKey; full: number }>
}

export interface HazardResult {
  rating: number
  level: Level | null // null until CAPE is entered
  factors: string[]
  inputsUsed: number
  inputsTotal: number
  missingIngredients: string[]
  limiters: string[]
}

export interface IngredientRating {
  name: string
  level: Level | null
  detail: string
}

export interface AnalysisResult {
  overall: Level | null
  ingredients: IngredientRating[]
  tornado: HazardResult
  hail: HazardResult
  wind: HazardResult
  summary: string
}

export interface GlossaryTerm {
  id: string
  term: string
  definition: string
  thresholds?: {
    low: string
    moderate: string
    high: string
  }
  relatedMetrics?: MetricKey[]
}
