import { createElement } from 'react'

import { diagramTitle, isDiagram } from '@/content/diagram-names'
import { Diagram } from '@/figures/diagrams'
import figures from '@/figures/figures.module.css'
import { resolveExhibit } from '@/server/exhibit-registry'
import type { PublicBlock } from '@/server/public-data'

import styles from './interface-study.module.css'

type Block = Extract<PublicBlock, { type: 'interfaceStudy' }>

/**
 * An exhibit component from src/exhibits or a technical diagram, by its key;
 * nothing for a key that no longer exists. The exhibit components carry their
 * own label. Inside this block the exhibit's title is an h3, below the
 * block's h2; without a block heading it is the h2 itself.
 */
export function InterfaceStudy({ block, number }: { block: Block; number?: number }) {
  if (isDiagram(block.exhibitKey)) {
    return (
      <figure className={figures.figure}>
        <Diagram name={block.exhibitKey} />
        <figcaption>
          <b>
            {number ? `Figure ${number}. ` : ''}
            {diagramTitle(block.exhibitKey)}.
          </b>
          {block.caption ? ` ${block.caption}` : ''}
        </figcaption>
      </figure>
    )
  }
  const Exhibit = resolveExhibit(block.exhibitKey)
  if (!Exhibit) return null
  return (
    <figure className={styles.study}>
      <div className={styles.stage}>{createElement(Exhibit, { headingLevel: block.heading ? 3 : 2 })}</div>
      {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
    </figure>
  )
}
