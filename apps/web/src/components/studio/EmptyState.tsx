import type { ReactNode } from 'react'

import styles from './content.module.css'

/** A purposeful empty state (DESIGN.md §8): says what will be here; never sample content. */
export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>{title}</p>
      {children ? <div className={styles.emptyText}>{children}</div> : null}
      {action ? <div>{action}</div> : null}
    </div>
  )
}
