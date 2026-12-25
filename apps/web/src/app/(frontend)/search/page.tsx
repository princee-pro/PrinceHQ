import type { Metadata } from 'next'
import Link from 'next/link'

import { Band, learningStyles } from '@/components/learning'
import { SearchIcon } from '@/components/studio/icons'
import { plural } from '@/content/format'
import { isSearchGroup, SEARCH_GROUPS, type SearchGroup } from '@/content/search-groups'
import { MAX_QUERY_LENGTH } from '@/content/text-search'
import { getSearchWords, listSearchIndex, searchPublicRecords } from '@/server/public-data'

import { pieces } from '../../../../public/enhance/search.js'
import { queryValue, type SearchParams } from '../_components/query'
import styles from './page.module.css'

export const metadata: Metadata = { title: 'Search', robots: { index: false } }

const address = (query: string, group: SearchGroup | null) => `/search?q=${encodeURIComponent(query)}${group ? `&in=${group}` : ''}`

function Marked({ text, words }: { text: string; words: string[] }) {
  return pieces(text, words).map((piece, index) => (piece.hit ? <mark key={index}>{piece.text}</mark> : piece.text))
}

function Tries({ label, words }: { label: string; words: string[] }) {
  if (words.length === 0) return null
  return (
    <div className={styles.tries}>
      <p>{label}</p>
      <ul>
        {words.map((word) => (
          <li key={word}>
            <Link href={address(word, null)}>{word}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Nothing asked yet: everything there is, by kind. */
async function Browse() {
  const index = (await listSearchIndex()).filter((entry) => entry.group !== 'actions' && entry.group !== 'pages')
  const groups = SEARCH_GROUPS.map((group) => ({ ...group, entries: index.filter((entry) => entry.group === group.key) })).filter((group) => group.entries.length > 0)
  return (
    <Band id="browse-title" title="Or look around" surface="paper" lede={`${plural(index.length, 'published record')}, by kind.`}>
      <div className={styles.browse}>
        {groups.map((group) => (
          <details key={group.key} open={group.entries.length <= 4}>
            <summary>
              <span>{group.label}</span>
              <span>{group.entries.length}</span>
            </summary>
            <ul>
              {group.entries.map((entry) => (
                <li key={`${entry.url}-${entry.title}`}>
                  <Link href={entry.url}>{entry.title}</Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </Band>
  )
}

/** The full search (ADR-0020): the palette's own ranking, with the text of every page. A plain GET form. */
export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const query = (queryValue(params, 'q') ?? '').slice(0, MAX_QUERY_LENGTH).trim()
  const asked = queryValue(params, 'in')
  const group = isSearchGroup(asked) ? asked : null
  const [{ results, counts, partial, words, close }, { suggestions }] = await Promise.all([searchPublicRecords(query, group), getSearchWords()])
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
  const shown = SEARCH_GROUPS.map((item) => ({ ...item, results: results.filter((result) => result.group === item.key) }))
    .filter((item) => item.results.length > 0)
    // The group with the best answer comes first.
    .sort((a, b) => results.indexOf(a.results[0]) - results.indexOf(b.results[0]))

  return (
    <>
      <header className={styles.opening} data-surface="dark">
        <div className={learningStyles.wrap}>
          <h1 className={styles.title}>Search</h1>
          <form className={styles.form} method="get" action="/search" role="search">
            <SearchIcon className={styles.icon} />
            <label className={styles.label} htmlFor="search-input">
              Search everything published here
            </label>
            <input id="search-input" className={styles.input} type="search" name="q" defaultValue={query} maxLength={MAX_QUERY_LENGTH} autoComplete="off" placeholder="A project, a skill, a question" />
            {group ? <input type="hidden" name="in" value={group} /> : null}
            <button className={styles.button} type="submit">
              Search
            </button>
          </form>
          {query ? null : <Tries label="Try" words={suggestions} />}
          {total > 0 ? (
            <nav className={styles.groups} aria-label="Kinds of result">
              <Link href={address(query, null)} aria-current={group ? undefined : 'true'}>
                Everything <span>{total}</span>
              </Link>
              {SEARCH_GROUPS.filter((item) => counts[item.key]).map((item) => (
                <Link key={item.key} href={address(query, item.key)} aria-current={group === item.key ? 'true' : undefined}>
                  {item.label} <span>{counts[item.key]}</span>
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </header>

      {query ? (
        <section className={`${learningStyles.band} ${styles.answers}`} data-surface="paper" aria-labelledby="results-title">
          <div className={learningStyles.wrap}>
            <h2 id="results-title" className={styles.count} role="status">
              {plural(group ? (counts[group] ?? 0) : total, 'result')} for “{query}”{partial ? '. No page has every word, so these have some of them.' : ''}
            </h2>
            {total === 0 ? (
              <>
                <p className={styles.nothing}>Nothing published here matches that.</p>
                {close.length > 0 ? (
                  <div className={styles.tries}>
                    <p>Did you mean</p>
                    <ul>
                      {close.map((entry) => (
                        <li key={entry.url}>
                          <Link href={entry.url}>{entry.title}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <Tries label="Or try" words={suggestions} />
              </>
            ) : null}
            {shown.map((item) => (
              <section key={item.key} className={styles.group} aria-labelledby={`in-${item.key}`}>
                <h3 id={`in-${item.key}`}>{item.label}</h3>
                <ol>
                  {item.results.map((result) => (
                    <li key={`${result.url}-${result.title}`}>
                      <h4>
                        <Link href={result.url}>
                          <Marked text={result.title} words={words} />
                        </Link>
                      </h4>
                      {result.note ? <p className={styles.note}>{result.note}</p> : null}
                      {result.excerpt ? (
                        <p className={styles.excerpt}>
                          <Marked text={result.excerpt} words={words} />
                        </p>
                      ) : null}
                      {result.links[0] ? (
                        <p className={styles.near}>
                          {result.links[0].label}:{' '}
                          {result.links[0].items.map((item, index) => (
                            <span key={item.url}>
                              {index > 0 ? ', ' : ''}
                              <Link href={item.url}>{item.title}</Link>
                            </span>
                          ))}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </section>
      ) : (
        <Browse />
      )}
    </>
  )
}
