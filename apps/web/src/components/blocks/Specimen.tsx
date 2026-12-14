import type { PublicBlock } from '@/server/public-data'

import styles from './specimen.module.css'

type Block = Extract<PublicBlock, { type: 'specimen' }>
export type SpecimenFact = { label: string; value: string }

/** A monospace metadata grid: the catalogue ID, then the record's own facts, then any extra rows. */
export function Specimen({ block, facts }: { block: Block; facts: SpecimenFact[] }) {
  const rows = [...(block.specimenId ? [{ label: 'ID', value: block.specimenId }] : []), ...facts, ...block.rows]
  if (rows.length === 0) return null
  return (
    <dl className={styles.grid}>
      {rows.map((row) => (
        <div key={`${row.label}-${row.value}`} className={styles.row}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}
