import { describe, expect, it } from 'vitest'

import { deriveMetrics, helicity, type Level } from './sounding'

const level = (pressure: number, height: number, temperature: number, dewpoint: number, u: number, v: number): Level => ({
  pressure,
  height,
  temperature,
  dewpoint,
  u,
  v,
})

// A warm, moist, strongly sheared spring profile.
const unstable = [
  level(970, 0, 29, 21, -3, 8),
  level(925, 420, 24, 19, 2, 16),
  level(850, 1150, 19, 15, 10, 18),
  level(700, 2800, 9, -4, 18, 14),
  level(500, 5600, -12, -28, 28, 10),
  level(300, 9400, -42, -55, 40, 8),
  level(200, 12100, -58, -70, 45, 6),
  level(100, 16400, -65, -80, 30, 5),
]

describe('deriveMetrics', () => {
  it('finds instability, shear and rotation in a severe profile', () => {
    const m = deriveMetrics(unstable)

    expect(m.cape).toBeGreaterThan(1500)
    expect(m.mucape).toBeGreaterThanOrEqual(m.mlcape!)
    expect(m.shear0to6).toBeGreaterThan(40)
    expect(m.srh0to1).toBeGreaterThan(100)
    expect(m.stp).toBeGreaterThan(1)
    expect(m.freezingLevel).toBeGreaterThan(3500)
    expect(m.freezingLevel).toBeLessThan(4600)
    expect(m.lapseRate700to500).toBeCloseTo(7.5, 1)
    expect(Object.values(m).every(Number.isFinite)).toBe(true)
  })

  it('reports no instability in a cold stable profile', () => {
    const stable = unstable.map((l) => ({ ...l, temperature: -5, dewpoint: -15 }))
    const m = deriveMetrics(stable)

    expect(m.cape).toBe(0)
    expect(m.mucape).toBe(0)
    expect(m.stp).toBe(0)
    expect(m.scp).toBe(0)
    expect(m.freezingLevel).toBe(0)
    expect(m.effectiveShear).toBeUndefined()
  })

  it('computes helicity for a quarter-circle hodograph', () => {
    const points = Array.from({ length: 91 }, (_, i) => {
      const angle = (i * Math.PI) / 180
      return level(1000 - i, i * 10, 0, 0, -10 * Math.cos(angle), 10 * Math.sin(angle))
    })

    // Twice the area swept about the storm motion: radius² × angle.
    expect(helicity(points, 0, 900, { u: 0, v: 0 })).toBeCloseTo(100 * (Math.PI / 2), 0)
  })
})
