import { ErrorBoundary } from '../shared/ErrorBoundary'
import { MetricForm } from './MetricForm'

// Astro only makes the component carrying client:load interactive. Anything nested
// inside it in an .astro file is static HTML, so the boundary and form are joined here.
export function Analyzer() {
  return (
    <ErrorBoundary fallbackTitle="Analyzer temporarily unavailable.">
      <MetricForm />
    </ErrorBoundary>
  )
}
