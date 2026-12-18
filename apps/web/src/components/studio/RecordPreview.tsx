import Link from 'next/link'

import styles from './content.module.css'
import { VisuallyHidden } from './Section'

export type PreviewRow = {
  id: string
  /** A short label: the kind of entry. */
  label: string
  title: string
  detail: string | null
  href: string | null
  /** An external verification link (credentials). */
  verifyUrl?: string | null
}

/**
 * A preview of published record entries or credentials, as numbered rows.
 * No dates (ADR-0013). The caller hides the section when there are no rows.
 */
export function RecordPreview({ rows }: { rows: PreviewRow[] }) {
  return (
    <ol className={styles.rows}>
      {rows.map((row) => (
        <li key={row.id} className={styles.row}>
          <p className={styles.rowLabel}>{row.label}</p>
          <div>
            <h3 className={styles.rowTitle}>{row.href ? <Link href={row.href}>{row.title}</Link> : row.title}</h3>
            {row.detail ? <p className={styles.rowDetail}>{row.detail}</p> : null}
          </div>
          {row.verifyUrl ? (
            <p className={styles.rowActions}>
              <a href={row.verifyUrl} rel="noopener">
                Verify<VisuallyHidden>: {row.title}</VisuallyHidden>
              </a>
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
