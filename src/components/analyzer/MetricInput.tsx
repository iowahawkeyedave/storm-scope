import { InfoTip } from '../shared/InfoTip'

interface Props {
  label: string
  name: string
  unit: string
  description: string
  glossaryHref?: string
  min?: number
  max?: number
  placeholder?: string
  value: string
  onChange: (value: string) => void
}

function validate(raw: string, min: number, max: number): string | null {
  if (raw.trim() === '') return null
  const value = Number(raw)
  if (!Number.isFinite(value)) return 'Please enter a valid number.'
  if (value < min || value > max) return `Value must be between ${min} and ${max}.`
  return null
}

export function MetricInput({ label, name, unit, description, glossaryHref, min = 0, max = 9999, placeholder, value, onChange }: Props) {
  const error = validate(value, min, max)
  const errorId = `${name}-error`
  const helpId = `${name}-help`

  return (
    <div className="flex flex-col gap-1">
      <div className="relative flex items-center gap-1">
        <label htmlFor={name} className="text-sm font-medium text-slate-800 dark:text-slate-100">
          {label} <span className="text-slate-500 dark:text-slate-400">({unit})</span>
        </label>
        <InfoTip id={helpId} label={label}>
          {description}
          {glossaryHref && (
            <>
              {' '}
              <a className="underline" href={glossaryHref} target="_blank" aria-label={`${label} in the glossary (new tab)`}>
                Glossary
              </a>
            </>
          )}
        </InfoTip>
      </div>
      <input
        id={name}
        name={name}
        type="number"
        min={min}
        max={max}
        step="any"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${helpId} ${errorId}` : helpId}
        className="mt-auto rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-slate-100 outline-none ring-0 transition focus:border-slate-500"
      />
      <p id={errorId} className="min-h-5 text-xs text-red-600 dark:text-red-400" role={error ? 'alert' : undefined}>
        {error ?? ' '}
      </p>
    </div>
  )
}
