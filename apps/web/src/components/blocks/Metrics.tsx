import Link from 'next/link'

import { NumberRows } from '@/components/numbers/NumberRows'
import styles from '@/components/numbers/numbers.module.css'
import { hasSource } from '@/content/exhibit-rules'
import type { PublicBlock } from '@/server/public-data'

/** Numbers with what they rest on (ADR-0047). An entry without a source is never rendered. */
export function Metrics({ block }: { block: Extract<PublicBlock, { type: 'metrics' }> }) {
  const items = block.items.filter((item) => hasSource(item.source))
  if (items.length === 0) return null
  return (
    <>
      <NumberRows claims={items} />
      <p className={styles.all}>
        <Link href="/numbers">Every number on this site, with its proof</Link>
      </p>
    </>
  )
}
