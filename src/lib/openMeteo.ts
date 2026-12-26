import type { Level } from './sounding'

export interface Place {
  id: number | string
  name: string
  admin1?: string
  country?: string
  latitude: number
  longitude: number
}

export interface ForecastHour {
  time: string // local to the forecast location
  levels: Level[]
}

export interface Forecast {
  timezone: string
  hours: ForecastHour[]
}

const PRESSURES = Array.from({ length: 37 }, (_, i) => 1000 - i * 25) // 1000 to 100 hPa
const SURFACE = ['surface_pressure', 'temperature_2m', 'dew_point_2m', 'wind_speed_10m', 'wind_direction_10m']
const PRESSURE_VARIABLES = ['temperature', 'dew_point', 'wind_speed', 'wind_direction', 'geopotential_height']

async function getJson(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Weather service returned ${response.status}`)
  return response.json()
}

export async function searchPlaces(name: string): Promise<Place[]> {
  const query = new URLSearchParams({ name, count: '5' })
  const data = await getJson(`https://geocoding-api.open-meteo.com/v1/search?${query}`)
  return data.results ?? []
}

function wind(speed: number, direction: number) {
  const radians = (direction * Math.PI) / 180
  return { u: -speed * Math.sin(radians), v: -speed * Math.cos(radians) }
}

type Hourly = Record<string, Array<number | null>>

function toLevels(hourly: Hourly, i: number, elevation: number): Level[] {
  const read = (names: string[]) => {
    const values = names.map((name) => hourly[name]?.[i])
    return values.every((value): value is number => typeof value === 'number') ? values : null
  }

  const surface = read(SURFACE)
  if (!surface) return []
  const [pressure, temperature, dewpoint, speed, direction] = surface
  const levels: Level[] = [{ pressure, height: 0, temperature, dewpoint, ...wind(speed, direction) }]

  for (const p of PRESSURES) {
    const values = read(PRESSURE_VARIABLES.map((variable) => `${variable}_${p}hPa`))
    if (!values) continue
    const [t, td, s, d, z] = values
    // Skip levels that sit below the ground.
    if (p >= pressure || z - elevation <= 10) continue
    levels.push({ pressure: p, height: z - elevation, temperature: t, dewpoint: td, ...wind(s, d) })
  }

  // A profile that stops low in the atmosphere cannot be analyzed.
  return levels[levels.length - 1].pressure <= 200 ? levels : []
}

export async function fetchForecast(latitude: number, longitude: number): Promise<Forecast> {
  const variables = [...SURFACE, ...PRESSURE_VARIABLES.flatMap((v) => PRESSURES.map((p) => `${v}_${p}hPa`))]
  const query = new URLSearchParams({
    latitude: latitude.toFixed(3),
    longitude: longitude.toFixed(3),
    hourly: variables.join(','),
    wind_speed_unit: 'ms',
    timezone: 'auto',
    forecast_hours: '48',
  })
  const data = await getJson(`https://api.open-meteo.com/v1/gfs?${query}`)
  const hours = (data.hourly.time as string[])
    .map((time, i) => ({ time, levels: toLevels(data.hourly, i, data.elevation) }))
    .filter((hour) => hour.levels.length > 0)
  if (hours.length === 0) throw new Error('No usable forecast for this location')
  return { timezone: data.timezone, hours }
}
