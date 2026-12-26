import { useRef, useState, type FormEvent } from 'react'
import { fetchForecast, searchPlaces, type Forecast, type Place } from '../../lib/openMeteo'
import { deriveMetrics } from '../../lib/sounding'
import type { MetricInput } from '../../lib/types'

interface Props {
  onLoad: (metrics: Partial<MetricInput>) => void
}

const buttonStyles =
  'rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50'

const placeName = (place: Place) => [place.name, place.admin1, place.country].filter(Boolean).join(', ')

export function LocationLoader({ onLoad }: Props) {
  const [query, setQuery] = useState('')
  const [places, setPlaces] = useState<Place[]>([])
  const [loaded, setLoaded] = useState<{ label: string; southern: boolean; forecast: Forecast } | null>(null)
  const [hour, setHour] = useState(0)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const latest = useRef(0)

  // Run a request, ignoring its result if a newer one has started since.
  async function run<T>(message: string, request: () => Promise<T>, done: (value: T) => void) {
    const id = ++latest.current
    setStatus(message)
    setBusy(true)
    try {
      const value = await request()
      if (id !== latest.current) return
      setStatus('')
      done(value)
    } catch (error) {
      console.error(error)
      if (id === latest.current) setStatus('Could not load weather data. Try again in a moment.')
    } finally {
      if (id === latest.current) setBusy(false)
    }
  }

  const applyHour = (forecast: Forecast, index: number, southern: boolean) => {
    setHour(index)
    onLoad(deriveMetrics(forecast.hours[index].levels, southern))
  }

  const loadForecast = (label: string, latitude: number, longitude: number) => {
    setPlaces([])
    run('Loading forecast…', () => fetchForecast(latitude, longitude), (forecast) => {
      const southern = latitude < 0
      setLoaded({ label, southern, forecast })
      applyHour(forecast, 0, southern)
    })
  }

  const search = (e: FormEvent) => {
    e.preventDefault()
    if (query.trim().length < 2) return
    run('Searching…', () => searchPlaces(query.trim()), (found) => {
      // A single match needs no choosing.
      if (found.length === 1) {
        loadForecast(placeName(found[0]), found[0].latitude, found[0].longitude)
        return
      }
      setPlaces(found)
      setStatus(found.length === 0 ? 'No places found. Try a city name or postal code.' : 'Choose a place below.')
    })
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setStatus('This browser cannot share a location. Search instead.')
      return
    }
    setStatus('Waiting for location permission…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => loadForecast('your location', coords.latitude, coords.longitude),
      () => setStatus('Location unavailable. Search instead.'),
    )
  }

  return (
    <section className="space-y-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5" aria-label="Load values from a location">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Fill in from a location</h2>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Loads a forecast and fills in the form below. Your search or coordinates are sent to Open-Meteo.
      </p>

      <form onSubmit={search} className="flex flex-wrap gap-2">
        <label htmlFor="place" className="sr-only">
          City or postal code
        </label>
        <input
          id="place"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="City or postal code"
          className="min-w-0 flex-1 rounded-md border border-slate-300 dark:border-slate-600 px-3 py-2 text-slate-900 dark:text-slate-100"
        />
        <button type="submit" disabled={busy} className={buttonStyles}>
          Search
        </button>
        <button type="button" disabled={busy} onClick={useMyLocation} className={buttonStyles}>
          Use my location
        </button>
      </form>

      {places.length > 0 && (
        <ul className="flex flex-col gap-1">
          {places.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                className={`${buttonStyles} w-full text-left`}
                onClick={() => loadForecast(placeName(place), place.latitude, place.longitude)}
              >
                {placeName(place)}
              </button>
            </li>
          ))}
        </ul>
      )}

      <p role="status" className="text-sm text-slate-700 dark:text-slate-300">
        {status}
      </p>

      {loaded && (
        <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <label htmlFor="forecast-hour" className="block font-medium">
            Forecast time for {loaded.label} ({loaded.forecast.timezone})
          </label>
          <select
            id="forecast-hour"
            value={hour}
            onChange={(e) => applyHour(loaded.forecast, Number(e.target.value), loaded.southern)}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-slate-100"
          >
            {loaded.forecast.hours.map((item, index) => (
              <option key={item.time} value={index}>
                {item.time.replace('T', ' ')}
              </option>
            ))}
          </select>
          <p>Values are calculated from a computer model forecast, not an observed sounding. Treat them as approximate.</p>
        </div>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        <a className="underline" href="https://open-meteo.com/">
          Weather data by Open-Meteo.com
        </a>{' '}
        (
        <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">
          CC BY 4.0
        </a>
        ), values derived by Storm Scope. Place search uses{' '}
        <a className="underline" href="https://www.geonames.org/">
          GeoNames
        </a>
        .
      </p>
    </section>
  )
}
