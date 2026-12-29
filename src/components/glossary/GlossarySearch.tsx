import { useMemo, useState } from 'react'
import type { GlossaryTerm } from '../../lib/types'

interface Props {
  terms: GlossaryTerm[]
}

export function GlossarySearch({ terms }: Props) {
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()
  const filteredTerms = useMemo(() => {
    if (!normalizedQuery) {
      return terms
    }

    return terms.filter((term) => {
      const searchableText = `${term.term} ${term.definition}`.toLowerCase()
      return searchableText.includes(normalizedQuery)
    })
  }, [normalizedQuery, terms])

  return (
    <section className="space-y-4">
      <label htmlFor="glossary-search" className="block text-sm font-semibold">
        Search Terms
      </label>
      <input
        id="glossary-search"
        name="glossary-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by term or definition..."
        aria-label="Search glossary terms"
        aria-controls="glossary-results"
        className="field w-full"
      />

      <p className="text-sm text-mute" role="status" aria-live="polite">
        Showing {filteredTerms.length} of {terms.length} terms
      </p>

      <div id="glossary-results" className="border-t border-line" aria-live="polite">
        {filteredTerms.map((term) => (
          <article key={term.id} id={term.id} className="scroll-mt-4 border-b border-line px-1 py-4 target:bg-rail">
            <h2 className="text-lg font-extrabold">{term.term}</h2>
            <p className="mt-1 max-w-[70ch] text-sm">{term.definition}</p>
            {term.thresholds && (
              <dl className="mt-3 grid gap-2 text-sm md:grid-cols-3">
                <div>
                  <dt className="font-semibold text-mute">Low</dt>
                  <dd>{term.thresholds.low}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-mute">Moderate</dt>
                  <dd>{term.thresholds.moderate}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-mute">High</dt>
                  <dd>{term.thresholds.high}</dd>
                </div>
              </dl>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
