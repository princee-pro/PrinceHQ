import type { ReactNode } from 'react'

import type { PublicBlock } from '@/server/public-data'

import { Diagram } from './Diagram'
import { Evidence } from './Evidence'
import styles from './exhibit-blocks.module.css'
import { Figure } from './Figure'
import { InterfaceStudy } from './InterfaceStudy'
import { Lineage } from './Lineage'
import { Metrics } from './Metrics'
import { Narrative } from './Narrative'
import { Pipeline } from './Pipeline'
import { Principles } from './Principles'
import { Specimen, type SpecimenFact } from './Specimen'
import { Timeline } from './Timeline'

export type { SpecimenFact }

function renderBlock(block: PublicBlock, facts: SpecimenFact[]): ReactNode {
  switch (block.type) {
    case 'narrative':
      return <Narrative block={block} />
    case 'specimen':
      return <Specimen block={block} facts={facts} />
    case 'diagram':
      return <Diagram block={block} />
    case 'pipeline':
      return <Pipeline block={block} />
    case 'principles':
      return <Principles block={block} />
    case 'figure':
      return <Figure block={block} />
    case 'interfaceStudy':
      return <InterfaceStudy block={block} />
    case 'metrics':
      return <Metrics block={block} />
    case 'evidence':
      return <Evidence block={block} />
    case 'lineage':
      return <Lineage block={block} />
    case 'timeline':
      return <Timeline block={block} />
  }
}

/** "01", "02": the number a headed block carries in the gallery and in its index. */
export const roomNumber = (position: number) => String(position).padStart(2, '0')

/** Table-of-contents entries: every block with a heading, numbered as the gallery numbers them. */
export function tocEntries(blocks: PublicBlock[]): { id: string; label: string; number: string }[] {
  return blocks
    .filter((block) => block.heading)
    .map((block, index) => ({ id: block.id, label: block.heading ?? '', number: roomNumber(index + 1) }))
}

/**
 * An exhibit, block by block (Strata II: each block is a band of the gallery,
 * alternating with the climate's second ground). `facts` are the record's own
 * metadata, shown by a specimen block (status, discipline, stack; never a
 * period, ADR-0013).
 */
export function ExhibitBlocks({ blocks, facts = [] }: { blocks: PublicBlock[]; facts?: SpecimenFact[] }) {
  if (blocks.length === 0) return null
  const numbers = new Map(tocEntries(blocks).map((entry) => [entry.id, entry.number]))
  return (
    <div className={styles.blocks}>
      {blocks.map((block) =>
        block.heading ? (
          <section
            key={block.id}
            id={block.id}
            className={styles.block}
            data-block={block.type}
            aria-labelledby={`${block.id}-title`}
            data-reveal=""
          >
            <h2 id={`${block.id}-title`} className={styles.heading}>
              <span className={styles.number} aria-hidden="true">
                {numbers.get(block.id)}
              </span>
              {block.heading}
            </h2>
            {renderBlock(block, facts)}
          </section>
        ) : (
          <div key={block.id} id={block.id} className={styles.block} data-block={block.type} data-reveal="">
            {renderBlock(block, facts)}
          </div>
        ),
      )}
    </div>
  )
}
