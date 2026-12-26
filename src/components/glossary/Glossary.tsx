import type { GlossaryTerm } from '../../lib/types'
import { ErrorBoundary } from '../shared/ErrorBoundary'
import { GlossarySearch } from './GlossarySearch'

// Joined here so that client:load makes the search itself interactive.
export function Glossary({ terms }: { terms: GlossaryTerm[] }) {
  return (
    <ErrorBoundary fallbackTitle="Glossary search is temporarily unavailable.">
      <GlossarySearch terms={terms} />
    </ErrorBoundary>
  )
}
