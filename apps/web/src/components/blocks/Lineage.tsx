import { roman } from '@/content/climate'
import type { PublicBlock } from '@/server/public-data'

import styles from './lineage.module.css'

type Block = Extract<PublicBlock, { type: 'lineage' }>

/**
 * How a name or an idea became what it is (P2-04): stages in order, an arrow
 * between them, superseded names struck through, the last stage lit.
 */
export function Lineage({ block }: { block: Block }) {
  const last = block.stages.length - 1
  return (
    <ol className={styles.lineage}>
      {block.stages.map((stage, index) => (
        <li
          key={`${index}-${stage.name}`}
          className={styles.stage}
          data-superseded={stage.superseded ? '' : undefined}
          data-current={index === last ? '' : undefined}
        >
          <span className={styles.label}>
            {roman(index + 1)}
            {stage.label ? ` · ${stage.label}` : null}
          </span>
          {stage.superseded ? (
            <s className={styles.name}>
              <span className={styles.srOnly}>Superseded: </span>
              {stage.name}
            </s>
          ) : (
            <span className={styles.name}>{stage.name}</span>
          )}
        </li>
      ))}
    </ol>
  )
}
