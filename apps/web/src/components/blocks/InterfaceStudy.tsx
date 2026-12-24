import { createElement } from 'react'

import { Plate } from '@/components/museum'
import { resolveExhibit } from '@/server/exhibit-registry'
import type { PublicBlock } from '@/server/public-data'

import styles from './interface-study.module.css'

type Block = Extract<PublicBlock, { type: 'interfaceStudy' }>

/**
 * An exhibit component from the P2-02 exhibits module, when it is installed
 * and offers this key; otherwise a labelled placeholder plate. The exhibit
 * components carry their own "reconstruction" label. Inside this block the
 * exhibit's title is an h3, below the block's h2; without a block heading it
 * is the h2 itself.
 */
export function InterfaceStudy({ block }: { block: Block }) {
  const Exhibit = resolveExhibit(block.exhibitKey)
  if (Exhibit) {
    return (
      <figure className={styles.study}>
        <div className={styles.stage}>{createElement(Exhibit, { headingLevel: block.heading ? 3 : 2 })}</div>
        {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
      </figure>
    )
  }
  return (
    <Plate label="Interface study · in preparation" caption={block.caption}>
      <div className={styles.placeholder}>
        <p className={styles.key}>{block.exhibitKey}</p>
        <p className={styles.note}>This exhibit is being prepared. It will appear here when it is installed.</p>
      </div>
    </Plate>
  )
}
