import type { PublicBlock } from '@/server/public-data'

import styles from './timeline.module.css'

type Block = Extract<PublicBlock, { type: 'timeline' }>

/** Milestones within one exhibit, in date order. ADR-0013: their dates are not shown. */
export function Timeline({ block }: { block: Block }) {
  return (
    <ol className={styles.timeline}>
      {block.entries.map((entry, index) => (
        <li key={`${index}-${entry.title}`} className={styles.entry}>
          <p className={styles.title}>{entry.title}</p>
          {entry.description ? <p className={styles.description}>{entry.description}</p> : null}
        </li>
      ))}
    </ol>
  )
}
