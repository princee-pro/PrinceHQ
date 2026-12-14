import { hasSource } from '@/content/exhibit-rules'
import type { PublicBlock } from '@/server/public-data'

import styles from './metrics.module.css'

type Block = Extract<PublicBlock, { type: 'metrics' }>

const NUMBER = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 })

/** Figures with their sources. An entry without a source is never rendered (no invented numbers). */
export function Metrics({ block }: { block: Block }) {
  const items = block.items.filter((item) => hasSource(item.source))
  if (items.length === 0) return null
  return (
    <dl className={styles.metrics}>
      {items.map((item, index) => (
        <div key={`${index}-${item.label}`} className={styles.metric}>
          <dt className={styles.label}>{item.label}</dt>
          <dd className={styles.value}>
            {NUMBER.format(item.value)}
            {item.unit ? <span className={styles.unit}> {item.unit}</span> : null}
          </dd>
          <dd className={styles.source}>
            Source:{' '}
            {item.sourceUrl ? (
              <a href={item.sourceUrl} rel="noopener noreferrer">
                {item.source}
              </a>
            ) : (
              item.source
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
