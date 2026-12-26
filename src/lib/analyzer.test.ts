import { describe, expect, it } from 'vitest'

import { EXAMPLE_SETUPS } from '../data/examples'
import { levelFor } from '../data/levels'
import { METRIC_DEFINITIONS } from '../data/metrics'
import { analyzeSetup } from './analyzer'
import type { MetricKey } from './types'

describe('analyzeSetup', () => {
  it('returns a safe empty result when no valid metrics are provided', () => {
    const result = analyzeSetup({})

    expect(result.overall).toBeNull()
    expect(result.tornado.rating).toBe(0)
    expect(result.hail.rating).toBe(0)
    expect(result.wind.rating).toBe(0)
    expect(result.summary).toContain('Enter at least one valid metric')
  })

  it('identifies a high-end tornado setup', () => {
    const result = analyzeSetup({
      cape: 3200,
      mlcape: 2800,
      mucape: 3400,
      cin: 20,
      shear0to1: 35,
      srh0to1: 320,
      srh0to3: 420,
      shear0to6: 55,
      effectiveShear: 55,
      lclHeight: 650,
      lapseRate700to500: 7.9,
      lapseRateSfcTo3km: 8.7,
      freezingLevel: 2300,
      dcape: 1250,
      wind850to500: 48,
      ehi: 4.2,
      stp: 5,
      stpFixed: 4.5,
      scp: 14,
    })

    expect(result.overall?.level).toBe(5)
    expect(result.tornado.rating).toBeGreaterThanOrEqual(85)
    expect(result.tornado.level?.level).toBe(5)
  })

  it('keeps overall low for weak severe setups', () => {
    const result = analyzeSetup({
      cape: 250,
      mlcape: 180,
      mucape: 300,
      cin: 220,
      shear0to1: 8,
      srh0to1: 45,
      srh0to3: 90,
      shear0to6: 15,
      effectiveShear: 18,
      lclHeight: 2200,
      lapseRate700to500: 5.6,
      lapseRateSfcTo3km: 5.8,
      freezingLevel: 4200,
      dcape: 250,
      wind850to500: 16,
      ehi: 0.3,
      stp: 0.2,
      stpFixed: 0.1,
      scp: 0.4,
    })

    expect(result.overall?.level).toBe(1)
    expect(result.tornado.rating).toBeLessThanOrEqual(25)
    expect(result.hail.rating).toBeLessThanOrEqual(25)
    expect(result.wind.rating).toBeLessThanOrEqual(25)
  })

  it('handles CIN provided as a negative value', () => {
    const result = analyzeSetup({
      cape: 1800,
      mlcape: 1600,
      mucape: 2200,
      cin: -40,
      shear0to1: 18,
      srh0to1: 160,
      srh0to3: 260,
      shear0to6: 40,
      effectiveShear: 42,
      lclHeight: 1400,
      lapseRate700to500: 7.1,
      lapseRateSfcTo3km: 8.1,
      freezingLevel: 2900,
      dcape: 1400,
      wind850to500: 42,
      ehi: 1.7,
      stp: 1.8,
      stpFixed: 1.1,
      scp: 6,
    })

    expect(result.wind.rating).toBeGreaterThan(0)
    expect(result.summary).toContain('Primary concern')
  })

  it('ignores invalid values without throwing', () => {
    const result = analyzeSetup({
      cape: Number.NaN,
      mlcape: 2100,
      cin: Number.POSITIVE_INFINITY,
      shear0to1: 25,
      lapseRate700to500: 7.4,
      dcape: 900,
      srh0to1: 220,
      stpFixed: Number.NaN,
    })

    expect(result.tornado.rating).toBeGreaterThan(0)
    expect(result.overall).not.toBeUndefined()
  })

  it('can produce an elevated tornado signal from tornado-specific metrics alone', () => {
    const result = analyzeSetup({
      srh0to1: 275,
      srh0to3: 390,
      effectiveShear: 48,
      lclHeight: 850,
      ehi: 2.8,
      stp: 3.4,
      stpFixed: 2.5,
    })

    expect(result.tornado.rating).toBeGreaterThanOrEqual(70)
    expect(result.tornado.level).toBeNull()
    expect(result.overall).toBeNull()
    expect(result.summary).toContain('Enter CAPE')
  })

  it('can produce a high hail signal from hail-specific metrics', () => {
    const result = analyzeSetup({
      mlcape: 3200,
      mucape: 4100,
      shear0to6: 52,
      lapseRate700to500: 8.4,
      freezingLevel: 1900,
      scp: 8,
    })

    expect(result.hail.rating).toBeGreaterThanOrEqual(80)
    expect(result.hail.level?.level).toBe(5)
    expect(result.summary).toContain('Primary concern: hail')
  })

  it('can produce a high wind signal from wind-specific metrics', () => {
    const result = analyzeSetup({
      dcape: 1650,
      lapseRateSfcTo3km: 8.8,
      wind850to500: 54,
      shear0to6: 38,
      cape: 2400,
      cin: 35,
    })

    expect(result.wind.rating).toBeGreaterThanOrEqual(80)
    expect(result.wind.level?.level).toBe(5)
    expect(result.summary).toContain('Primary concern: wind')
  })

  it('does not rate hail or tornado potential without instability', () => {
    const result = analyzeSetup({
      mlcape: 0,
      mucape: 0,
      srh0to1: 300,
      shear0to6: 60,
      lapseRate700to500: 8.5,
      freezingLevel: 1900,
    })

    expect(result.hail.rating).toBe(0)
    expect(result.tornado.rating).toBe(0)
    expect(result.hail.limiters).toContain('No instability')
  })

  it('keeps a low-CAPE, high-shear tornado signal', () => {
    const result = analyzeSetup({ mlcape: 300, srh0to1: 300, shear0to1: 35, lclHeight: 700 })

    expect(result.tornado.level?.level).toBe(3)
    expect(result.tornado.limiters).toContain('Capped at level 3: CAPE under 500')
  })

  it('flags missing ingredients and input coverage', () => {
    const result = analyzeSetup({ dcape: 1800 })

    expect(result.wind.inputsUsed).toBe(1)
    expect(result.wind.inputsTotal).toBe(6)
    expect(result.wind.missingIngredients).toEqual(['instability'])
    expect(result.overall).toBeNull()
    expect(result.summary).toContain('Enter CAPE')
    expect(result.tornado.inputsUsed).toBe(0)
  })

  it('does not jump at threshold boundaries', () => {
    const below = analyzeSetup({ cape: 500 })
    const above = analyzeSetup({ cape: 501 })

    expect(Math.abs(above.wind.rating - below.wind.rating)).toBeLessThanOrEqual(1)
  })
})

describe('example setups', () => {
  it('show what their names promise', () => {
    const [tornado, hail, wind, quiet] = EXAMPLE_SETUPS.map((example) => analyzeSetup(example.metrics))

    expect(tornado.tornado.rating).toBeGreaterThanOrEqual(76)
    expect(hail.summary).toContain('Primary concern: hail')
    expect(wind.summary).toContain('Primary concern: wind')
    expect(quiet.overall?.level).toBe(1)
  })

  it('stay within the accepted input ranges', () => {
    for (const { metrics } of EXAMPLE_SETUPS) {
      for (const [key, value] of Object.entries(metrics)) {
        const { max } = METRIC_DEFINITIONS[key as MetricKey]
        expect(Math.abs(value)).toBeLessThanOrEqual(max)
      }
    }
  })
})

describe('five-level scale', () => {
  it('changes level at the documented scores', () => {
    const scores = [0, 25, 26, 45, 46, 60, 61, 79, 80, 100]

    expect(scores.map((score) => levelFor(score).level)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5])
  })
})

describe('CAPE limit and ingredient levels', () => {
  const shear = { shear0to1: 45, shear0to6: 70, srh0to1: 450, srh0to3: 550 }

  it('limits the level by the largest CAPE entered', () => {
    const levels = [300, 499, 500, 1000, 1001].map(
      (mlcape) => analyzeSetup({ mlcape, ...shear }).overall?.level,
    )

    expect(levels).toEqual([3, 3, 4, 4, 5])
  })

  it('rates each ingredient on its own', () => {
    const { ingredients } = analyzeSetup({ mlcape: 300, ...shear })

    expect(ingredients.map((item) => item.level?.level ?? null)).toEqual([1, 5, 5, null])
  })

  it('matches ingredient levels to the band names', () => {
    const levels = (input: Parameters<typeof analyzeSetup>[0]) =>
      analyzeSetup(input).ingredients.map((item) => item.level?.level)

    // Strong values are level 4, and only extreme values are level 5.
    expect(levels({ mlcape: 2200, shear0to6: 42, srh0to1: 250, lclHeight: 1000 })).toEqual([4, 4, 4, 4])
    expect(levels({ mlcape: 4000, shear0to6: 65, srh0to1: 400, lclHeight: 500 })).toEqual([5, 5, 5, 5])
  })
})
