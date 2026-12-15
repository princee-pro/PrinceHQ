import { labelFor, STAGE_STATUSES } from '@/content/options'
import type { PublicBlock } from '@/server/public-data'

import styles from './pipeline.module.css'

type Block = Extract<PublicBlock, { type: 'pipeline' }>

/** Filled for work done or under way; hollow for work planned or not authorised. */
const FILLED = new Set(['done', 'in-progress'])

/**
 * The roadmap rail (P2-04): a dot per stage on one line, filled or hollow by
 * status, across the page on wide screens and down it on narrow ones. The
 * status is always written out, never carried by the colour alone.
 */
export function Pipeline({ block }: { block: Block }) {
  return (
    <ol className={styles.rail}>
      {block.stages.map((stage, index) => (
        <li
          key={`${index}-${stage.name}`}
          className={styles.stage}
          data-filled={FILLED.has(stage.status) ? '' : undefined}
          data-next-filled={FILLED.has(block.stages[index + 1]?.status ?? '') ? '' : undefined}
        >
          <span className={styles.dot} aria-hidden="true" />
          <p className={styles.status}>{labelFor(STAGE_STATUSES, stage.status) || stage.status}</p>
          <p className={styles.name}>{stage.name}</p>
          {stage.description ? <p className={styles.description}>{stage.description}</p> : null}
        </li>
      ))}
    </ol>
  )
}
