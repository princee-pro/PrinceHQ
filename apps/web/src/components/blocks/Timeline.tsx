import { formatDate, machineDate } from '@/content/format'
import type { PublicBlock } from '@/server/public-data'

import styles from './timeline.module.css'

type Block = Extract<PublicBlock, { type: 'timeline' }>

/** Dated entries within one exhibit. */
export function Timeline({ block }: { block: Block }) {
  return (
    <ol className={styles.timeline}>
      {block.entries.map((entry, index) => (
        <li key={`${index}-${entry.title}`} className={styles.entry}>
          <time className={styles.date} dateTime={machineDate(entry.date, entry.precision)}>
            {formatDate(entry.date, entry.precision)}
          </time>
          <div>
            <p className={styles.title}>{entry.title}</p>
            {entry.description ? <p className={styles.description}>{entry.description}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
