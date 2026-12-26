import Link from 'next/link'

import { learningStyles as styles, PageOpening } from '@/components/learning'
import { wordsOpening } from '@/components/openings'
import words from '@/components/words/words.module.css'
import { numberInWords } from '@/content/format'
import { listWords, wordsWithPages } from '@/server/public-data'

import { missing } from '../_components/missing'
import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/words', { title: 'In plain words', description: 'The technical words this site uses, each explained in a sentence or two.' })

/** The glossary, with the pages that use each word (S6-C). */
export default async function WordsPage() {
  const list = await listWords()
  if (list.length === 0) missing()
  const pages = await wordsWithPages(list)
  return (
    <>
      <PageOpening
        trail={[]}
        title="In plain words"
        lede={`The ${numberInWords(list.length)} technical words I use most, for anyone who has never needed them. The project pages explain the ones they use as well.`}
        art={wordsOpening()}
      />
      <section className={styles.band} data-surface="paper" aria-label="Words">
        <div className={styles.wrap}>
          <dl className={words.glossary}>
            {list.map((entry) => (
              <div key={entry.slug} id={entry.slug}>
                <dt>
                  {entry.word}
                  {entry.also.length > 0 ? <span>also {entry.also.join(', ')}</span> : null}
                </dt>
                <dd>
                  <p>{entry.plain}</p>
                  {(pages.get(entry.slug) ?? []).length > 0 ? (
                    <p className={words.used}>
                      Used in{' '}
                      {(pages.get(entry.slug) ?? []).map((page, index) => (
                        <span key={page.href}>
                          {index > 0 ? ', ' : ''}
                          <Link href={page.href}>{page.title}</Link>
                        </span>
                      ))}
                    </p>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  )
}
