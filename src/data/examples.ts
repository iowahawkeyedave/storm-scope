import type { MetricInput } from '../lib/types'

// Made-up setups for trying the analyzer. They are not real events.
export const EXAMPLE_SETUPS: Array<{ name: string; metrics: Partial<MetricInput> }> = [
  {
    name: 'Tornado setup',
    metrics: {
      mlcape: 2800, cin: -20, shear0to6: 55, srh0to1: 320, lclHeight: 650, lapseRate700to500: 7.9, dcape: 900,
      cape: 3200, mucape: 3400, shear0to1: 35, effectiveShear: 55, srh0to3: 420, lapseRateSfcTo3km: 7.5,
      freezingLevel: 3800, wind850to500: 48, ehi: 4.2, stp: 5, stpFixed: 4.5, scp: 14,
    },
  },
  {
    name: 'Large hail setup',
    metrics: {
      mlcape: 3200, cin: -50, shear0to6: 52, srh0to1: 60, lclHeight: 1600, lapseRate700to500: 8.6, dcape: 900,
      cape: 3400, mucape: 4100, shear0to1: 12, effectiveShear: 48, srh0to3: 160, lapseRateSfcTo3km: 8,
      freezingLevel: 2800, wind850to500: 30, ehi: 1.2, stp: 0.5, stpFixed: 0.4, scp: 10,
    },
  },
  {
    name: 'Damaging wind setup',
    metrics: {
      mlcape: 2000, cin: -35, shear0to6: 38, srh0to1: 80, lclHeight: 1700, lapseRate700to500: 6.8, dcape: 1650,
      cape: 2400, mucape: 2600, shear0to1: 18, effectiveShear: 35, srh0to3: 180, lapseRateSfcTo3km: 8.8,
      freezingLevel: 4200, wind850to500: 54, ehi: 1, stp: 0.4, stpFixed: 0.3, scp: 3,
    },
  },
  {
    name: 'Quiet day',
    metrics: {
      mlcape: 100, cin: -180, shear0to6: 15, srh0to1: 30, lclHeight: 2200, lapseRate700to500: 5.6, dcape: 250,
      cape: 200, mucape: 300, shear0to1: 6, srh0to3: 60, lapseRateSfcTo3km: 5.8,
      freezingLevel: 4200, wind850to500: 16, ehi: 0, stp: 0, stpFixed: 0, scp: 0,
    },
  },
]
