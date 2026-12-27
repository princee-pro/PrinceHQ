import type { ReactNode } from 'react'

import type { PublicBlock } from '@/server/public-data'

import { Diagram } from './Diagram'
import { Evidence } from './Evidence'
import styles from './exhibit-blocks.module.css'
import { Figure } from './Figure'
import { History } from './History'
import { InterfaceStudy } from './InterfaceStudy'
import { MaterialCard } from './MaterialCard'
import { Metrics } from './Metrics'
import { Narrative } from './Narrative'
import { Pipeline } from './Pipeline'
import { Principles } from './Principles'
import { DataTable, Decisions, Layers, Questions, Standings, Turns } from './RoomBlocks'
import { Specimen, type SpecimenFact } from './Specimen'
import { Timeline } from './Timeline'

export type { SpecimenFact }

/** Who wrote the page and where it lives, for the references a material offers. */
export type CiteAs = { author: string; path: string }

function renderBlock(block: PublicBlock, facts: SpecimenFact[], citeAs: CiteAs | null): ReactNode {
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
    case 'timeline':
      return <Timeline block={block} />
    case 'layers':
      return <Layers block={block} />
    case 'decisions':
      return <Decisions block={block} />
    case 'table':
      return <DataTable block={block} />
    case 'standings':
      return <Standings block={block} />
    case 'turns':
      return <Turns block={block} />
    case 'history':
      return <History block={block} />
    case 'questions':
      return <Questions block={block} />
    case 'material':
      return <MaterialCard material={block.material} citeAs={citeAs} />
  }
}

/** An exhibit a visitor can work, a drawing or a material takes the whole width. */
const isWide = (block: PublicBlock): boolean => block.type === 'interfaceStudy' || block.type === 'material' || block.type === 'history'

/** Table-of-contents entries: every block with a heading. */
export function tocEntries(blocks: PublicBlock[]): { id: string; label: string }[] {
  return blocks.flatMap((block) => (block.heading ? [{ id: block.id, label: block.heading }] : []))
}

/**
 * An exhibit, block by block. `facts` are the record's own metadata, shown by
 * a specimen block (status, discipline, stack; never a period, ADR-0013).
 */
export function ExhibitBlocks({ blocks, facts = [], citeAs = null, ground = 'dark', beside = false }: { blocks: PublicBlock[]; facts?: SpecimenFact[]; citeAs?: CiteAs | null; /** What the page stands on, so that a part on its own ground stands on the other. */ ground?: 'dark' | 'paper'; /** Something stands beside the parts, so a ground of its own stays in the column. */ beside?: boolean }) {
  const place = (block: PublicBlock) => ({
    id: block.id,
    className: `${styles.block} ${isWide(block) ? styles.wide : ''}`,
    'data-look': block.look || undefined,
    'data-surface': block.look.includes('apart') ? (ground === 'dark' ? ('paper' as const) : ('dark' as const)) : undefined,
    'data-kept': (beside && block.look.includes('apart')) || undefined,
    'data-reveal': '',
  })
  if (blocks.length === 0) return null
  return (
    <div className={styles.blocks} data-ground={ground}>
      {blocks.map((block) =>
        block.heading ? (
          <section key={block.id} {...place(block)} aria-labelledby={`${block.id}-title`}>
            <h2 id={`${block.id}-title`} className={styles.heading}>
              {block.heading}
            </h2>
            {renderBlock(block, facts, citeAs)}
          </section>
        ) : (
          <div key={block.id} {...place(block)}>
            {renderBlock(block, facts, citeAs)}
          </div>
        ),
      )}
    </div>
  )
}
