import { Plate } from '@/components/museum'
import type { PublicBlock } from '@/server/public-data'

import styles from './figure.module.css'

type Block = Extract<PublicBlock, { type: 'figure' }>

export const RECONSTRUCTION_LABEL = 'Interface study (reconstruction)'

/**
 * A media plate. Public pages do not show uploaded images yet: media files are
 * served under /api, which is closed to public hosts until the public media
 * route (P1-05, ADR-0010 D9). Until then the plate shows the image's
 * description in its frame.
 */
export function Figure({ block }: { block: Block }) {
  return (
    <Plate
      label={block.reconstruction ? RECONSTRUCTION_LABEL : null}
      caption={block.caption}
      credit={block.credit}
    >
      <div className={styles.placeholder}>
        <p className={styles.alt}>{block.image?.alt ?? 'Image to come'}</p>
        <p className={styles.note}>Image shown once the public media route is in place.</p>
      </div>
    </Plate>
  )
}
