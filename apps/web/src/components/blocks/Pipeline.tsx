import { labelFor, STAGE_STATUSES } from '@/content/options'
import type { PublicBlock } from '@/server/public-data'

import styles from './pipeline.module.css'

type Block = Extract<PublicBlock, { type: 'pipeline' }>

const STATUS_CLASS: Record<string, string | undefined> = {
  done: styles.done,
  'in-progress': styles.inProgress,
  planned: styles.planned,
  'not-authorised': styles.notAuthorised,
}

/** Ordered stages: horizontal on wide screens, vertical on narrow ones. The status is always written out. */
export function Pipeline({ block }: { block: Block }) {
  return (
    <ol className={styles.pipeline}>
      {block.stages.map((stage, index) => (
        <li key={`${index}-${stage.name}`} className={styles.stage}>
          <span className={styles.index} aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <p className={styles.name}>{stage.name}</p>
          <p className={`${styles.status} ${STATUS_CLASS[stage.status] ?? ''}`}>
            {labelFor(STAGE_STATUSES, stage.status) || stage.status}
          </p>
          {stage.description ? <p className={styles.description}>{stage.description}</p> : null}
        </li>
      ))}
    </ol>
  )
}
