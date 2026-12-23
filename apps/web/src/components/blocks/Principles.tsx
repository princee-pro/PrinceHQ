import type { PublicBlock } from '@/server/public-data'

import styles from './principles.module.css'

type Block = Extract<PublicBlock, { type: 'principles' }>

/** Numbered principles or constraints, each with a one-line rationale. */
export function Principles({ block }: { block: Block }) {
  return (
    <ol className={styles.principles}>
      {block.items.map((item, index) => (
        <li key={`${index}-${item.statement}`} className={styles.item}>
          <div>
            <p className={styles.statement}>{item.statement}</p>
            {item.rationale ? <p className={styles.rationale}>{item.rationale}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
