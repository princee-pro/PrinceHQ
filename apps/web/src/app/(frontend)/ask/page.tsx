import type { Metadata } from 'next'
import Link from 'next/link'

import { EmptyState } from '@/components/museum'
import { plural } from '@/content/format'
import { MAX_QUERY_LENGTH } from '@/content/text-search'
import { getWings, searchPublicRecords } from '@/server/public-data'
import ui from '@/components/strata/ui.module.css'

import { PageFrame } from '../_components/frame'
import pages from '../_components/pages.module.css'
import { queryValue, type SearchParams } from '../_components/query'
import { WingHeader } from '../_components/wing-header'

export const metadata: Metadata = { title: 'Ask the record' }

// A plain GET search across published, public records. No AI model yet.
export default async function AskPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const query = (queryValue(params, 'q') ?? '').slice(0, MAX_QUERY_LENGTH).trim()
  const [wings, results] = await Promise.all([getWings(), query ? searchPublicRecords(query) : Promise.resolve([])])

  return (
    <PageFrame wing="ask">
      <WingHeader wingKey="ask" wings={wings} />
      <div className={`${ui.wrap} ${ui.body}`}>
        <form className={pages.filters} method="get" action="/ask" role="search">
          <label className={pages.field}>
            <span className={pages.fieldLabel}>Search the record</span>
            <input
              className={pages.input}
              type="search"
              name="q"
              defaultValue={query}
              maxLength={MAX_QUERY_LENGTH}
              autoComplete="off"
            />
          </label>
          <button className={pages.button} type="submit">
            Search
          </button>
        </form>

        {query ? (
          <section aria-labelledby="results-title">
            <h2 id="results-title" className={pages.meta} role="status">
              {plural(results.length, 'result')} for “{query}”
            </h2>
            {results.length === 0 ? (
              <EmptyState>Nothing published matches every word. Try fewer or different words.</EmptyState>
            ) : (
              <ol className={pages.catalogue}>
                {results.map((result) => (
                  <li key={`${result.href}-${result.title}`} className={pages.row}>
                    <p className={pages.meta}>{result.kind}</p>
                    <h3 className={pages.rowTitle}>
                      <Link href={result.href}>{result.title}</Link>
                    </h3>
                    {result.excerpt ? <p className={pages.intro}>{result.excerpt}</p> : null}
                  </li>
                ))}
              </ol>
            )}
          </section>
        ) : null}
      </div>
    </PageFrame>
  )
}
