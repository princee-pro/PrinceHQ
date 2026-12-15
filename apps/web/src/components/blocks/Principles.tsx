import { roman } from '@/content/climate'
import type { PublicBlock } from '@/server/public-data'

import styles from './principles.module.css'

type Block = Extract<PublicBlock, { type: 'principles' }>

/** Principles or constraints as engraved plaques (P2-04): a Roman numeral, the statement, its rationale. */
export function Principles({ block }: { block: Block }) {
  return (
    <ol className={styles.principles}>
      {block.items.map((item, index) => (
        <li key={`${index}-${item.statement}`} className={styles.plaque}>
          <span className={styles.numeral} aria-hidden="true">
            {roman(index + 1)}
          </span>
          <p className={styles.statement}>{item.statement}</p>
          {item.rationale ? <p className={styles.rationale}>{item.rationale}</p> : null}
        </li>
      ))}
    </ol>
  )
}
