import Link from 'next/link'

import type { PublicFocusItem } from '@/server/public-data'

import { Arrow } from './Button'
import styles from './content.module.css'

/** The strip under the hero: what the owner is focused on. Hidden when empty. */
export function FocusStrip({ items }: { items: PublicFocusItem[] }) {
  if (items.length === 0) return null
  return (
    <section className={styles.strip} data-surface="dark" aria-label="Focus">
      <ul className={styles.stripList} data-reveal="">
        {items.map((item) => {
          const body = (
            <>
              <span className={styles.stripLabel}>{item.label}</span>
              {item.line ? <span className={styles.stripLine}>{item.line}</span> : null}
            </>
          )
          return (
            <li key={`${item.label}-${item.href ?? ''}`} className={styles.stripItem}>
              {item.href ? (
                <Link className={styles.stripLink} href={item.href}>
                  {body}
                  <Arrow />
                </Link>
              ) : (
                <div className={styles.stripLink}>{body}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
