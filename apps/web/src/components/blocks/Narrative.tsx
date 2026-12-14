import type { PublicBlock } from '@/server/public-data'

import { Prose } from './Prose'
import styles from './narrative.module.css'

type Block = Extract<PublicBlock, { type: 'narrative' }>

export function Narrative({ block }: { block: Block }) {
  return (
    <div className={block.pullQuote ? `${styles.narrative} ${styles.withQuote}` : styles.narrative}>
      {block.body ? <Prose data={block.body} dropCap={block.dropCap} /> : null}
      {block.pullQuote ? (
        <blockquote className={styles.pullQuote}>
          <p>{block.pullQuote}</p>
        </blockquote>
      ) : null}
    </div>
  )
}
