import type { OverallSeverity } from '../../lib/types'

interface Props {
  severity: OverallSeverity
  summary: string
}

const severityStyles: Record<OverallSeverity, string> = {
  none: 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950 text-green-900 dark:text-green-100',
  slight: 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950 text-yellow-900 dark:text-yellow-100',
  moderate: 'border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950 text-orange-900 dark:text-orange-100',
  high: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950 text-red-900 dark:text-red-100',
}

const severityLabels: Record<OverallSeverity, string> = {
  none: 'None',
  slight: 'Slight',
  moderate: 'Moderate',
  high: 'High',
}

export function VerdictCard({ severity, summary }: Props) {
  return (
    <section className={`rounded-lg border p-4 ${severityStyles[severity]}`} aria-live="polite">
      <p className="text-xs font-semibold uppercase tracking-wider">Overall Severity</p>
      <h2 className="mt-1 text-2xl font-bold">{severityLabels[severity]}</h2>
      <p className="mt-2 text-sm">{summary}</p>
    </section>
  )
}
