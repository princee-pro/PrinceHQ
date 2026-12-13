import { EVIDENCE_KINDS, labelFor } from '@/content/options'
import type { PublicBlock } from '@/server/public-data'

import styles from './evidence.module.css'

type Block = Extract<PublicBlock, { type: 'evidence' }>

/** Links to repositories, documents, verification pages and decision records. */
export function Evidence({ block }: { block: Block }) {
  return (
    <ul className={styles.evidence}>
      {block.items.map((item, index) => {
        const external = /^https?:\/\//.test(item.url)
        return (
          <li key={`${index}-${item.url}`} className={styles.item}>
            <span className={styles.kind}>{labelFor(EVIDENCE_KINDS, item.kind) || item.kind}</span>
            <a href={item.url} rel={external ? 'noopener noreferrer' : undefined}>
              {item.label}
              {external ? <span aria-hidden="true"> ↗</span> : null}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
