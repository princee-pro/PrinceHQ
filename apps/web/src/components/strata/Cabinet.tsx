import Link from 'next/link'

import { Emblem } from './Emblem'
import styles from './cabinet.module.css'
import ui from './ui.module.css'

/**
 * A cabinet card (P2-04: Collections and Laboratory): the museum's specimen
 * mark, the title as the link, a placard of facts and the summary.
 */
export function Cabinet({
  href,
  title,
  facts,
  summary,
  headingLevel = 'h2',
}: {
  href: string
  title: string
  facts: { label: string; value: string }[]
  summary: string | null
  headingLevel?: 'h2' | 'h3'
}) {
  const Heading = headingLevel
  const shown = facts.filter((fact) => fact.value)
  return (
    <article className={styles.cabinet}>
      <span className={styles.mark}>
        <Emblem climate="museum" size="small" />
      </span>
      <Heading className={styles.title}>
        <Link className={ui.stretched} href={href}>
          {title}
        </Link>
      </Heading>
      {shown.length > 0 ? (
        <dl className={`${ui.placard} ${styles.placard}`}>
          {shown.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {summary ? <p className={styles.summary}>{summary}</p> : null}
    </article>
  )
}
