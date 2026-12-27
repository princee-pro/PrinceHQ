import Link from 'next/link'
import type { ReactNode } from 'react'

import { formatDay } from '@/content/format'

import styles from './numbers.module.css'

const NUMBER = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 })

export type Claim = { value: number; unit: string | null; label: string; source: string; sourceUrl: string | null; countedOn: string | null }

/** What stands behind a number (ADR-0047): a document anyone can open, or the name of one that is private. It never says more than that. */
function Proof({ claim }: { claim: Claim }) {
  const inside = claim.sourceUrl?.startsWith('/')
  return (
    <>
      <span className={styles.mark} data-open={claim.sourceUrl ? '' : undefined}>
        {claim.sourceUrl ? 'You can check it' : 'The document is private'}
      </span>
      <span className={styles.source}>
        {claim.sourceUrl ? inside ? <Link href={claim.sourceUrl}>{claim.source}</Link> : <a href={claim.sourceUrl} rel="noopener noreferrer">{claim.source}</a> : claim.source}
        {/* The name of a report often says its day already. */}
        {claim.countedOn && !claim.source.includes(formatDay(claim.countedOn)) ? `. Counted on ${formatDay(claim.countedOn)}` : ''}
      </span>
    </>
  )
}

/** Numbers, one line each: how much, of what, and what it rests on. */
export function NumberRows({ claims, places }: { claims: Claim[]; /** Where on the site each of them stands. */ places?: (ReactNode | null)[] }) {
  return (
    <dl className={styles.rows}>
      {claims.map((claim, index) => (
        <div key={`${index}-${claim.label}`} className={styles.row}>
          <dt>{claim.label}</dt>
          <dd className={styles.value}>
            {NUMBER.format(claim.value)}
            {claim.unit ? <small> {claim.unit}</small> : null}
          </dd>
          <dd className={styles.proof}>
            <Proof claim={claim} />
            {places?.[index] ? <span className={styles.place}>{places[index]}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export type Count = { value: number; of: string; how: string; href: string; see: string }

/** Numbers the site counts by itself, with the list they are counted from. */
export function CountRows({ counts }: { counts: Count[] }) {
  return (
    <dl className={styles.rows}>
      {counts.map((count) => (
        <div key={count.of} className={styles.row}>
          <dt>{count.of}</dt>
          <dd className={styles.value}>{NUMBER.format(count.value)}</dd>
          <dd className={styles.proof}>
            <span className={styles.source}>{count.how}</span>
            <span className={styles.place}>
              <Link href={count.href}>{count.see}</Link>
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
