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
    <div className="relative grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-x-2">
      <div className="text-sm">
        <label htmlFor={name}>
          {label} <span className="text-mute">({unit})</span>
        </label>{' '}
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
        className="field w-full text-right text-sm font-semibold placeholder:font-normal aria-invalid:border-red"
      />
      <p id={errorId} className="col-span-2 min-h-1.5 text-xs text-red" role={error ? 'alert' : undefined}>
        {error}
      </p>
    </div>
  )
}
