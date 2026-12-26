// Derives analyzer metrics from a forecast vertical profile.
// Composite formulas and cut-offs follow SHARPpy (sharppy/sharptab/params.py and winds.py).
// Thermodynamics use Bolton (1980) approximations. See METHODOLOGY.md.
import type { MetricInput } from './types'

export interface Level {
  pressure: number // hPa
  height: number // m above ground
  temperature: number // °C
  dewpoint: number // °C
  u: number // m/s
  v: number // m/s
}

const RD = 287.04
const CP = 1005
const LV = 2.501e6
const KAPPA = 0.2854
const STEP = 5 // hPa
const KT = 1.943844

const kelvin = (c: number) => c + 273.15
const vapourPressure = (c: number) => 6.112 * Math.exp((17.67 * c) / (c + 243.5))
const mixingRatio = (dewpoint: number, p: number) => (0.622 * vapourPressure(dewpoint)) / (p - vapourPressure(dewpoint))
const virtual = (tk: number, w: number) => tk * (1 + 0.61 * w)

interface Parcel {
  pressure: number
  tk: number
  w: number
}

function lcl({ pressure, tk, w }: Parcel) {
  const e = (w * pressure) / (0.622 + w)
  const ln = Math.log(e / 6.112)
  const td = kelvin((243.5 * ln) / (17.67 - ln))
  const t = Math.min(tk, 1 / (1 / (td - 56) + Math.log(tk / td) / 800) + 56)
  return { tk: t, pressure: pressure * (t / tk) ** (1 / KAPPA) }
}

// Follow a saturated parcel along the moist adiabat from one pressure to another.
function moist(tk: number, from: number, to: number): number {
  const steps = Math.max(1, Math.ceil(Math.abs(to - from) / STEP))
  const dp = (to - from) / steps
  const slope = (t: number, p: number) => {
    const rs = mixingRatio(t - 273.15, p)
    return (RD * t + LV * rs) / (CP + (LV * LV * rs * 0.622) / (RD * t * t)) / p
  }
  let p = from
  for (let i = 0; i < steps; i++) {
    const mid = tk + (slope(tk, p) * dp) / 2
    tk += slope(mid, p + dp / 2) * dp
    p += dp
  }
  return tk
}

// Resample the profile onto evenly spaced pressures, interpolating in ln(p).
function resample(levels: Level[]): Level[] {
  const grid = [levels[0]]
  let i = 0
  for (let p = levels[0].pressure - STEP; p >= levels[levels.length - 1].pressure; p -= STEP) {
    while (levels[i + 1].pressure > p) i++
    const a = levels[i]
    const b = levels[i + 1]
    const f = Math.log(a.pressure / p) / Math.log(a.pressure / b.pressure)
    const mix = (key: keyof Level) => a[key] + f * (b[key] - a[key])
    grid.push({ pressure: p, height: mix('height'), temperature: mix('temperature'), dewpoint: mix('dewpoint'), u: mix('u'), v: mix('v') })
  }
  return grid
}

function atHeight(grid: Level[], height: number): Level | null {
  const i = grid.findIndex((level) => level.height >= height)
  if (i === -1) return null
  if (i === 0) return grid[0]
  const a = grid[i - 1]
  const b = grid[i]
  const f = (height - a.height) / (b.height - a.height)
  const mix = (key: keyof Level) => a[key] + f * (b[key] - a[key])
  return { pressure: mix('pressure'), height, temperature: mix('temperature'), dewpoint: mix('dewpoint'), u: mix('u'), v: mix('v') }
}

function liftParcel(grid: Level[], parcel: Parcel) {
  const top = lcl(parcel)
  let moistT = top.tk
  let moistP = top.pressure
  let previous: { p: number; buoyancy: number } | null = null
  let cape = 0
  let cin = 0
  let reachedLfc = false
  let el: number | null = null

  for (const level of grid) {
    if (level.pressure > parcel.pressure) continue

    let tk: number
    let w: number
    if (level.pressure >= top.pressure) {
      tk = parcel.tk * (level.pressure / parcel.pressure) ** KAPPA
      w = parcel.w
    } else {
      moistT = moist(moistT, moistP, level.pressure)
      moistP = level.pressure
      tk = moistT
      w = mixingRatio(tk - 273.15, level.pressure)
    }

    const buoyancy = virtual(tk, w) - virtual(kelvin(level.temperature), mixingRatio(level.dewpoint, level.pressure))
    if (previous) {
      const area = RD * ((buoyancy + previous.buoyancy) / 2) * Math.log(previous.p / level.pressure)
      if (area > 0) {
        cape += area
        if (level.pressure <= top.pressure) {
          reachedLfc = true
          el = level.height
        }
      } else if (!reachedLfc) {
        cin += area
      }
    }
    previous = { p: level.pressure, buoyancy }
  }

  // Without a level of free convection there is no usable CAPE or CIN.
  return reachedLfc ? { cape, cin, el } : { cape: 0, cin: 0, el: null }
}

function parcelAt(level: Level): Parcel {
  return { pressure: level.pressure, tk: kelvin(level.temperature), w: mixingRatio(level.dewpoint, level.pressure) }
}

function thetaE(level: Level): number {
  const parcel = parcelAt(level)
  return parcel.tk * (1000 / level.pressure) ** KAPPA * Math.exp((LV * parcel.w) / (CP * lcl(parcel).tk))
}

const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

function mixedLayerParcel(grid: Level[]): Parcel {
  const surface = grid[0].pressure
  const layer = grid.filter((level) => level.pressure >= surface - 100).map(parcelAt)
  const theta = average(layer.map((p) => p.tk * (1000 / p.pressure) ** KAPPA))
  return { pressure: surface, tk: theta * (surface / 1000) ** KAPPA, w: average(layer.map((p) => p.w)) }
}

// Right-moving supercell motion (Bunkers et al. 2000); left-moving south of the equator.
export function stormMotion(grid: Level[], southern = false) {
  const top = atHeight(grid, 6000)
  if (!top) return null
  const samples = Array.from({ length: 61 }, (_, i) => atHeight(grid, i * 100)!)
  const meanU = average(samples.map((s) => s.u))
  const meanV = average(samples.map((s) => s.v))
  const du = top.u - grid[0].u
  const dv = top.v - grid[0].v
  const magnitude = Math.hypot(du, dv)
  const scale = magnitude === 0 ? 0 : ((southern ? -1 : 1) * 7.5) / magnitude
  return { u: meanU + scale * dv, v: meanV - scale * du }
}

// Storm-relative helicity between two heights. Positive favours cyclonic rotation.
export function helicity(grid: Level[], bottom: number, top: number, motion: { u: number; v: number }) {
  const layer = [atHeight(grid, bottom)!, ...grid.filter((l) => l.height > bottom && l.height < top), atHeight(grid, top)!]
  let total = 0
  for (let i = 1; i < layer.length; i++) {
    const a = layer[i - 1]
    const b = layer[i]
    total += (b.u - motion.u) * (a.v - motion.v) - (a.u - motion.u) * (b.v - motion.v)
  }
  return total
}

function downdraftCape(grid: Level[]): number {
  const surface = grid[0].pressure
  let driest: { thetaE: number; mid: Level } | null = null
  for (const base of grid.filter((level) => level.pressure >= surface - 300)) {
    const layer = grid.filter((l) => l.pressure <= base.pressure && l.pressure >= base.pressure - 100)
    const mean = average(layer.map(thetaE))
    if (!driest || mean < driest.thetaE) driest = { thetaE: mean, mid: layer[Math.floor(layer.length / 2)] }
  }
  if (!driest) return 0

  // Start saturated at the wet-bulb temperature and descend to the ground.
  const { mid } = driest
  const top = lcl(parcelAt(mid))
  let tk = moist(top.tk, top.pressure, mid.pressure)
  let p = mid.pressure
  let previous = 0
  let energy = 0
  for (const level of grid.filter((l) => l.pressure >= mid.pressure).reverse()) {
    tk = moist(tk, p, level.pressure)
    const deficit =
      virtual(kelvin(level.temperature), mixingRatio(level.dewpoint, level.pressure)) -
      virtual(tk, mixingRatio(tk - 273.15, level.pressure))
    if (level.pressure > p) energy += RD * ((deficit + previous) / 2) * Math.log(level.pressure / p)
    previous = deficit
    p = level.pressure
  }
  return Math.max(0, energy)
}

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))
const lclTerm = (height: number) => clamp((2000 - height) / 1000, 0, 1)

function lclHeight(grid: Level[], parcel: Parcel): number {
  const { pressure } = lcl(parcel)
  const level = grid.find((l) => l.pressure <= pressure)
  return level ? level.height : 0
}

/** `levels` must start at the surface and be ordered by falling pressure. */
export function deriveMetrics(levels: Level[], southern = false): Partial<MetricInput> {
  const grid = resample(levels)
  const surface = grid[0]
  const metrics: Partial<MetricInput> = {}
  const shearTo = (level: Level, from = surface) => Math.hypot(level.u - from.u, level.v - from.v)

  const sbParcel = parcelAt(surface)
  const mlParcel = mixedLayerParcel(grid)
  const sb = liftParcel(grid, sbParcel)
  const ml = liftParcel(grid, mlParcel)
  const lowest = grid.filter((l) => l.pressure >= surface.pressure - 300)
  const muLevel = lowest.reduce((best, level) => (thetaE(level) > thetaE(best) ? level : best))
  const mu = liftParcel(grid, parcelAt(muLevel))

  metrics.cape = sb.cape
  metrics.mlcape = ml.cape
  metrics.mucape = Math.max(mu.cape, sb.cape, ml.cape)
  metrics.cin = ml.cin
  const mlLcl = lclHeight(grid, mlParcel)
  metrics.lclHeight = mlLcl
  metrics.dcape = downdraftCape(grid)

  const freezing = grid.findIndex((l) => l.temperature <= 0)
  if (freezing === 0) metrics.freezingLevel = 0
  if (freezing > 0) {
    const a = grid[freezing - 1]
    const b = grid[freezing]
    metrics.freezingLevel = a.height + (a.temperature / (a.temperature - b.temperature)) * (b.height - a.height)
  }

  const p700 = grid.find((l) => l.pressure <= 700)
  const p500 = grid.find((l) => l.pressure <= 500)
  if (p700 && p500 && surface.pressure >= 700) {
    metrics.lapseRate700to500 = ((p700.temperature - p500.temperature) / (p500.height - p700.height)) * 1000
  }

  const midLevels = grid.filter((l) => l.pressure <= 850 && l.pressure >= 500)
  if (midLevels.length) metrics.wind850to500 = average(midLevels.map((l) => Math.hypot(l.u, l.v))) * KT

  const km1 = atHeight(grid, 1000)
  const km3 = atHeight(grid, 3000)
  const km6 = atHeight(grid, 6000)
  if (km3) metrics.lapseRateSfcTo3km = (surface.temperature - km3.temperature) / 3
  if (km1) metrics.shear0to1 = shearTo(km1) * KT
  if (km6) metrics.shear0to6 = shearTo(km6) * KT

  const motion = stormMotion(grid, southern)
  if (!motion || !km6) return metrics
  const sign = southern ? -1 : 1
  const srh = (bottom: number, top: number) => sign * helicity(grid, bottom, top, motion)

  const srh1 = srh(0, 1000)
  metrics.srh0to1 = srh1
  metrics.srh0to3 = srh(0, 3000)
  metrics.ehi = (ml.cape * srh1) / 160000
  const lowLevelShear = Math.min(shearTo(km6), 30)
  metrics.stpFixed =
    (sb.cape / 1500) * lclTerm(lclHeight(grid, sbParcel)) * (srh1 / 150) * (lowLevelShear < 12.5 ? 0 : lowLevelShear / 20)

  // Effective inflow layer: the first contiguous layer of parcels with CAPE >= 100 and CIN > -250.
  let base: Level | null = null
  let top: Level | null = null
  for (const level of grid) {
    if (level.pressure < 500) break
    const parcel = liftParcel(grid, parcelAt(level))
    if (parcel.cape >= 100 && parcel.cin > -250) {
      base ??= level
      top = level
    } else if (base) break
  }

  if (!base || !top || mu.el === null || mu.el <= base.height) {
    metrics.stp = 0
    metrics.scp = 0
    return metrics
  }

  const shearTop = atHeight(grid, base.height + (mu.el - base.height) / 2)!
  const ebwd = shearTo(shearTop, base)
  const esrh = srh(base.height, top.height)
  metrics.effectiveShear = ebwd * KT

  const stpShear = ebwd < 12.5 ? 0 : Math.min(ebwd, 30) / 20
  const cinTerm = clamp((ml.cin + 200) / 150, 0, 1)
  metrics.stp = Math.max(0, (ml.cape / 1500) * (esrh / 150) * stpShear * lclTerm(mlLcl) * cinTerm)
  const scpShear = ebwd < 10 ? 0 : Math.min(ebwd, 20) / 20
  metrics.scp = Math.max(0, (metrics.mucape / 1000) * (esrh / 50) * scpShear)

  return metrics
}
