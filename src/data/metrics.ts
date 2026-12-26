import type { HazardIngredient, HazardKey, HazardWeight, MetricDefinition, MetricKey } from '../lib/types'

export const METRIC_DEFINITIONS: Record<MetricKey, MetricDefinition> = {
  cape: {
    key: 'cape',
    label: 'CAPE',
    unit: 'J/kg',
    min: 0,
    max: 6000,
    description: 'Convective Available Potential Energy (instability).',
    bands: [
      { max: 500, score: 15, label: 'Weak', interpretation: 'Weak instability' },
      { max: 1000, score: 40, label: 'Moderate', interpretation: 'Moderate instability' },
      { max: 2500, score: 70, label: 'Strong', interpretation: 'Strong instability' },
      { max: Number.POSITIVE_INFINITY, score: 95, label: 'Extreme', interpretation: 'Extreme instability' },
    ],
  },
  mlcape: {
    key: 'mlcape',
    label: 'MLCAPE',
    unit: 'J/kg',
    min: 0,
    max: 6000,
    description: 'Mixed-layer CAPE; often more representative of the inflow parcel than surface-based CAPE.',
    bands: [
      { max: 500, score: 15, label: 'Weak', interpretation: 'Weak mixed-layer instability' },
      { max: 1500, score: 45, label: 'Moderate', interpretation: 'Moderate mixed-layer instability' },
      { max: 3000, score: 78, label: 'Strong', interpretation: 'Strong mixed-layer instability' },
      { max: Number.POSITIVE_INFINITY, score: 96, label: 'Extreme', interpretation: 'Extreme mixed-layer instability' },
    ],
  },
  mucape: {
    key: 'mucape',
    label: 'MUCAPE',
    unit: 'J/kg',
    min: 0,
    max: 7000,
    description: 'Most-unstable CAPE; useful when elevated or near-surface parcels differ substantially.',
    bands: [
      { max: 750, score: 20, label: 'Weak', interpretation: 'Weak most-unstable parcel buoyancy' },
      { max: 2000, score: 50, label: 'Moderate', interpretation: 'Moderate most-unstable parcel buoyancy' },
      { max: 3500, score: 80, label: 'Strong', interpretation: 'Strong most-unstable parcel buoyancy' },
      { max: Number.POSITIVE_INFINITY, score: 97, label: 'Extreme', interpretation: 'Extreme most-unstable parcel buoyancy' },
    ],
  },
  cin: {
    key: 'cin',
    label: 'CIN',
    unit: 'J/kg',
    min: 0,
    max: 500,
    inputMode: 'absolute',
    description: 'Convective Inhibition; lower values generally favor storm initiation.',
    bands: [
      { max: 25, score: 90, label: 'Weak cap', interpretation: 'Minimal inhibition' },
      { max: 75, score: 70, label: 'Manageable cap', interpretation: 'Some inhibition present' },
      { max: 150, score: 40, label: 'Strong cap', interpretation: 'Inhibition may suppress storms' },
      { max: Number.POSITIVE_INFINITY, score: 15, label: 'Very strong cap', interpretation: 'Strongly suppressive inhibition' },
    ],
  },
  shear0to1: {
    key: 'shear0to1',
    label: '0-1 km Shear',
    unit: 'kt',
    min: 0,
    max: 80,
    description: 'Low-level wind shear, important for tornado potential.',
    bands: [
      { max: 10, score: 15, label: 'Weak', interpretation: 'Weak low-level shear' },
      { max: 20, score: 45, label: 'Moderate', interpretation: 'Moderate low-level shear' },
      { max: 30, score: 75, label: 'Strong', interpretation: 'Strong low-level shear' },
      { max: Number.POSITIVE_INFINITY, score: 95, label: 'Extreme', interpretation: 'Extreme low-level shear' },
    ],
  },
  shear0to6: {
    key: 'shear0to6',
    label: '0-6 km Shear',
    unit: 'kt',
    min: 0,
    max: 100,
    description: 'Deep-layer wind shear, supports storm organization.',
    bands: [
      { max: 20, score: 20, label: 'Weak', interpretation: 'Limited storm organization' },
      { max: 35, score: 50, label: 'Moderate', interpretation: 'Organized storms possible' },
      { max: 50, score: 80, label: 'Strong', interpretation: 'Strong supercell support' },
      { max: Number.POSITIVE_INFINITY, score: 95, label: 'Extreme', interpretation: 'Exceptional storm organization support' },
    ],
  },
  srh0to1: {
    key: 'srh0to1',
    label: '0-1 km SRH',
    unit: 'm²/s²',
    min: 0,
    max: 800,
    description: 'Storm-relative helicity in the lowest kilometer; higher values support low-level mesocyclone strength.',
    bands: [
      { max: 100, score: 20, label: 'Low', interpretation: 'Limited low-level streamwise vorticity' },
      { max: 200, score: 55, label: 'Moderate', interpretation: 'Supportive low-level helicity' },
      { max: 300, score: 80, label: 'High', interpretation: 'Strong low-level helicity' },
      { max: Number.POSITIVE_INFINITY, score: 98, label: 'Extreme', interpretation: 'Exceptional low-level helicity' },
    ],
  },
  srh0to3: {
    key: 'srh0to3',
    label: '0-3 km SRH',
    unit: 'm²/s²',
    min: 0,
    max: 1000,
    description: 'Storm-relative helicity through 3 km; captures deeper low-level hodograph curvature supportive of supercells.',
    bands: [
      { max: 150, score: 20, label: 'Low', interpretation: 'Limited deeper-layer helicity' },
      { max: 300, score: 50, label: 'Moderate', interpretation: 'Moderate deeper-layer helicity' },
      { max: 450, score: 78, label: 'High', interpretation: 'Strong deeper-layer helicity' },
      { max: Number.POSITIVE_INFINITY, score: 96, label: 'Extreme', interpretation: 'Exceptional deeper-layer helicity' },
    ],
  },
  effectiveShear: {
    key: 'effectiveShear',
    label: 'Effective Bulk Shear',
    unit: 'kt',
    min: 0,
    max: 100,
    description: 'Effective inflow-layer bulk shear; useful for diagnosing supercell organization in the storm inflow layer.',
    bands: [
      { max: 25, score: 20, label: 'Weak', interpretation: 'Weak effective-layer shear' },
      { max: 40, score: 55, label: 'Moderate', interpretation: 'Organized storms possible in the effective layer' },
      { max: 55, score: 82, label: 'Strong', interpretation: 'Strong effective-layer supercell support' },
      { max: Number.POSITIVE_INFINITY, score: 96, label: 'Extreme', interpretation: 'Exceptional effective-layer supercell support' },
    ],
  },
  lclHeight: {
    key: 'lclHeight',
    label: 'LCL Height',
    unit: 'm AGL',
    min: 0,
    max: 3000,
    description: 'Lifted Condensation Level; lower values tend to favor tornado potential.',
    bands: [
      { max: 750, score: 95, label: 'Very low', interpretation: 'Highly favorable cloud base height' },
      { max: 1200, score: 75, label: 'Low', interpretation: 'Favorable cloud base height' },
      { max: 1800, score: 45, label: 'Moderate', interpretation: 'Marginal cloud base height' },
      { max: Number.POSITIVE_INFINITY, score: 20, label: 'High', interpretation: 'Unfavorable cloud base height' },
    ],
  },
  lapseRate700to500: {
    key: 'lapseRate700to500',
    label: '700-500 mb Lapse Rate',
    unit: '°C/km',
    min: 4,
    max: 10,
    description: 'Mid-level lapse rate through the classic hail-growth layer; steeper rates support larger hail.',
    bands: [
      { max: 6, score: 20, label: 'Poor', interpretation: 'Poor mid-level lapse rate for hail growth' },
      { max: 7, score: 55, label: 'Moderate', interpretation: 'Moderately supportive mid-level lapse rate' },
      { max: 8, score: 82, label: 'Steep', interpretation: 'Steep mid-level lapse rate supportive of large hail' },
      { max: Number.POSITIVE_INFINITY, score: 98, label: 'Very steep', interpretation: 'Very steep mid-level lapse rate highly supportive of large hail' },
    ],
  },
  lapseRateSfcTo3km: {
    key: 'lapseRateSfcTo3km',
    label: 'Sfc-3 km Lapse Rate',
    unit: '°C/km',
    min: 4,
    max: 11,
    description: 'Low-level lapse rate through the boundary layer; steeper values support stronger downdrafts and severe wind.',
    bands: [
      { max: 6, score: 20, label: 'Weak', interpretation: 'Weak low-level lapse rate for downburst acceleration' },
      { max: 7.5, score: 55, label: 'Moderate', interpretation: 'Moderately supportive low-level lapse rate' },
      { max: 8.5, score: 82, label: 'Steep', interpretation: 'Steep low-level lapse rate supportive of damaging wind' },
      { max: Number.POSITIVE_INFINITY, score: 97, label: 'Very steep', interpretation: 'Very steep low-level lapse rate strongly supports damaging wind' },
    ],
  },
  freezingLevel: {
    key: 'freezingLevel',
    label: 'Freezing Level',
    unit: 'm AGL',
    min: 0,
    max: 5000,
    description: 'Approximate height of the 0°C level; lower heights favor hail survival to the surface.',
    bands: [
      { max: 2000, score: 95, label: 'Low', interpretation: 'Low freezing level favors hail survival' },
      { max: 3000, score: 72, label: 'Moderate', interpretation: 'Moderately favorable freezing level' },
      { max: 3800, score: 45, label: 'High', interpretation: 'Higher freezing level may limit hail survival' },
      { max: Number.POSITIVE_INFINITY, score: 20, label: 'Very high', interpretation: 'Very high freezing level is unfavorable for surface hail size' },
    ],
  },
  dcape: {
    key: 'dcape',
    label: 'DCAPE',
    unit: 'J/kg',
    min: 0,
    max: 2500,
    description: 'Downdraft CAPE; estimates the potential strength of convective downdrafts and downbursts.',
    bands: [
      { max: 500, score: 20, label: 'Low', interpretation: 'Limited downdraft buoyancy' },
      { max: 1000, score: 50, label: 'Moderate', interpretation: 'Moderate downdraft buoyancy' },
      { max: 1500, score: 80, label: 'High', interpretation: 'Strong downdraft buoyancy' },
      { max: Number.POSITIVE_INFINITY, score: 97, label: 'Extreme', interpretation: 'Extreme downdraft buoyancy' },
    ],
  },
  wind850to500: {
    key: 'wind850to500',
    label: '850-500 mb Wind',
    unit: 'kt',
    min: 0,
    max: 100,
    description: 'Layer-mean wind through the lower to mid troposphere; stronger flow favors momentum transfer and organized severe wind.',
    bands: [
      { max: 20, score: 20, label: 'Weak', interpretation: 'Weak lower-to-mid level flow' },
      { max: 35, score: 50, label: 'Moderate', interpretation: 'Moderate momentum available aloft' },
      { max: 50, score: 80, label: 'Strong', interpretation: 'Strong momentum available for transfer' },
      { max: Number.POSITIVE_INFINITY, score: 96, label: 'Extreme', interpretation: 'Exceptional lower-to-mid level flow' },
    ],
  },
  ehi: {
    key: 'ehi',
    label: 'EHI',
    unit: 'index',
    min: 0,
    max: 10,
    description: 'Energy-Helicity Index; combines buoyancy and helicity into a tornado-supportive composite signal.',
    bands: [
      { max: 1, score: 20, label: 'Low', interpretation: 'Low buoyancy-helicity overlap' },
      { max: 2.5, score: 60, label: 'Moderate', interpretation: 'Supportive buoyancy-helicity overlap' },
      { max: 4, score: 85, label: 'High', interpretation: 'Strong buoyancy-helicity overlap' },
      { max: Number.POSITIVE_INFINITY, score: 98, label: 'Extreme', interpretation: 'Extreme buoyancy-helicity overlap' },
    ],
  },
  stp: {
    key: 'stp',
    label: 'Effective STP',
    unit: 'index',
    min: 0,
    max: 15,
    description: 'Effective-layer Significant Tornado Parameter.',
    bands: [
      { max: 1, score: 20, label: 'Low', interpretation: 'Low significant tornado potential' },
      { max: 3, score: 65, label: 'Elevated', interpretation: 'Elevated tornado potential' },
      { max: 6, score: 85, label: 'High', interpretation: 'High significant tornado potential' },
      { max: Number.POSITIVE_INFINITY, score: 98, label: 'Extreme', interpretation: 'Extreme significant tornado potential' },
    ],
  },
  stpFixed: {
    key: 'stpFixed',
    label: 'Fixed-Layer STP',
    unit: 'index',
    min: 0,
    max: 15,
    description: 'Fixed-layer Significant Tornado Parameter.',
    bands: [
      { max: 1, score: 20, label: 'Low', interpretation: 'Low fixed-layer tornado potential' },
      { max: 3, score: 60, label: 'Elevated', interpretation: 'Elevated fixed-layer tornado potential' },
      { max: 6, score: 84, label: 'High', interpretation: 'High fixed-layer tornado potential' },
      { max: Number.POSITIVE_INFINITY, score: 97, label: 'Extreme', interpretation: 'Extreme fixed-layer tornado potential' },
    ],
  },
  scp: {
    key: 'scp',
    label: 'SCP',
    unit: 'index',
    min: 0,
    max: 30,
    description: 'Supercell Composite Parameter.',
    bands: [
      { max: 1, score: 20, label: 'Low', interpretation: 'Low supercell support' },
      { max: 4, score: 55, label: 'Moderate', interpretation: 'Moderate supercell support' },
      { max: 10, score: 80, label: 'High', interpretation: 'Strong supercell support' },
      { max: Number.POSITIVE_INFINITY, score: 95, label: 'Extreme', interpretation: 'Extreme supercell support' },
    ],
  },
}

export const HAZARD_WEIGHTS: Record<HazardKey, HazardWeight[]> = {
  tornado: [
    { metric: 'stp', weight: 0.22 },
    { metric: 'stpFixed', weight: 0.12 },
    { metric: 'ehi', weight: 0.16 },
    { metric: 'srh0to1', weight: 0.16 },
    { metric: 'srh0to3', weight: 0.1 },
    { metric: 'shear0to1', weight: 0.1 },
    { metric: 'effectiveShear', weight: 0.08 },
    { metric: 'lclHeight', weight: 0.06 },
  ],
  hail: [
    { metric: 'mlcape', weight: 0.26 },
    { metric: 'mucape', weight: 0.22 },
    { metric: 'lapseRate700to500', weight: 0.22 },
    { metric: 'shear0to6', weight: 0.16 },
    { metric: 'freezingLevel', weight: 0.08 },
    { metric: 'scp', weight: 0.06 },
  ],
  wind: [
    { metric: 'dcape', weight: 0.26 },
    { metric: 'lapseRateSfcTo3km', weight: 0.22 },
    { metric: 'wind850to500', weight: 0.2 },
    { metric: 'shear0to6', weight: 0.14 },
    { metric: 'cape', weight: 0.12 },
    { metric: 'cin', weight: 0.06 },
  ],
}

// Ingredients a hazard cannot occur without. The `full` values are deliberately low
// so that low-CAPE, high-shear setups are not suppressed. See METHODOLOGY.md.
const instability = (full: number): HazardIngredient => ({
  name: 'instability',
  sources: [
    { metric: 'mlcape', full },
    { metric: 'mucape', full },
    { metric: 'cape', full },
  ],
})

export const HAZARD_INGREDIENTS: Record<HazardKey, HazardIngredient[]> = {
  tornado: [
    instability(250),
    {
      name: 'low-level shear',
      sources: [
        { metric: 'srh0to1', full: 100 },
        { metric: 'shear0to1', full: 15 },
      ],
    },
  ],
  hail: [instability(500)],
  wind: [instability(250)],
}

// Rated individually so it is clear what is strong and what is holding a setup back.
export const INGREDIENT_GROUPS: Array<{ name: string; info: string; metrics: MetricKey[] }> = [
  {
    name: 'Instability (CAPE)',
    info: 'How much energy rising air has to work with. Warm, moist air near the ground under colder air aloft raises it. More instability means stronger updrafts, and without it thunderstorms cannot grow.',
    metrics: ['mlcape', 'mucape', 'cape'],
  },
  {
    name: 'Wind shear',
    info: 'The change in wind speed and direction with height. It tilts storms so that rain falls away from the updraft, helping them last longer and organize into supercells or damaging lines.',
    metrics: ['shear0to6', 'effectiveShear', 'shear0to1'],
  },
  {
    name: 'Rotation (helicity)',
    info: 'How much spin a storm can draw in from the air feeding it. Higher values favor a rotating updraft, which matters most for tornadoes.',
    metrics: ['srh0to1', 'srh0to3'],
  },
  {
    name: 'Cloud base height',
    info: 'How high above the ground the storm clouds are likely to form. Low bases mean moist air and favor tornadoes. High bases mean drier air below the cloud.',
    metrics: ['lclHeight'],
  },
]

// The highest level a hazard can reach for the largest CAPE entered.
export const CAPE_LIMITS: Array<{ applies: (cape: number) => boolean; level: number; reason: string }> = [
  { applies: (cape) => cape < 500, level: 3, reason: 'CAPE under 500' },
  { applies: (cape) => cape <= 1000, level: 4, reason: 'CAPE of 1000 or less' },
]
