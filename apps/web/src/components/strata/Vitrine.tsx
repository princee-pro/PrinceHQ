import Link from 'next/link'

import { type Climate, statusMark } from '@/content/climate'
import { labelFor, PROJECT_STATUSES } from '@/content/options'

import { Emblem } from './Emblem'
import ui from './ui.module.css'
import styles from './vitrine.module.css'

export type VitrineProps = {
  slug: string
  title: string
  summary: string | null
  status: string | null
  climate: Climate
  catalogue: string
  /** The stack's names: the vitrine's "medium" line. */
  medium: string[]
  headingLevel?: 'h2' | 'h3'
  size?: 'normal' | 'full'
}

/**
 * A flagship in its vault (P2-04 section 3): the gallery's climate and
 * spotlight, the catalogue number and status, the emblem, and the label.
 * The title is the link; it covers the whole case, so the case is one target.
 */
export function Vitrine({ slug, title, summary, status, climate, catalogue, medium, headingLevel = 'h3', size = 'normal' }: VitrineProps) {
  const Heading = headingLevel
  const statusLabel = labelFor(PROJECT_STATUSES, status)
  return (
    <article className={styles.vitrine} data-climate={climate} data-size={size}>
      <p className={styles.caption}>
        <span>{catalogue}</span>
        {statusLabel ? (
          <span className={styles.status}>
            <span aria-hidden="true">{statusMark(status)} </span>
            {statusLabel}
          </span>
        ) : null}
      </p>
      <div className={styles.case}>
        <span className={styles.lift}>
          <Emblem climate={climate} size={size === 'full' ? 'large' : 'normal'} />
        </span>
      </div>
      <div className={styles.label}>
        <Heading className={styles.title}>
          <Link className={ui.stretched} href={`/work/${slug}`}>
            {title}
          </Link>
        </Heading>
        {summary ? <p className={styles.summary}>{summary}</p> : null}
        {medium.length > 0 ? (
          <p className={styles.medium}>
            <span className={ui.srOnly}>Medium: </span>
            {medium.join(' · ')}
          </p>
        ) : null}
        <p className={styles.enter} aria-hidden="true">
          Enter the gallery →
        </p>
      </div>
    </article>
  )
}
