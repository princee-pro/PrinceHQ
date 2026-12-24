import Link from 'next/link'

import { numberInWords } from '@/content/format'
import type { Word } from '@/content/words'

import styles from './words.module.css'

/** The technical words a page uses, explained in place. Closed until somebody wants them (S6-C). */
export function WordsOnPage({ words }: { words: Word[] }) {
  if (words.length === 0) return null
  const count = numberInWords(words.length)
  return (
    <details className={styles.onPage}>
      <summary>
        {words.length === 1 ? 'One technical word on this page' : `${count.charAt(0).toUpperCase()}${count.slice(1)} technical words on this page`}, explained
      </summary>
      <dl className={styles.list}>
        {words.map((entry) => (
          <div key={entry.slug}>
            <dt>{entry.word}</dt>
            <dd>{entry.plain}</dd>
          </div>
        ))}
      </dl>
      <p>
        <Link href="/words">Every word I explain</Link>
      </p>
    </details>
  )
}
