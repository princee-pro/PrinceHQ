import { useId } from 'react'

import type { PublicBlock } from '@/server/public-data'

import styles from './figure.module.css'

type Block = Extract<PublicBlock, { type: 'figure' }>

export const RECONSTRUCTION_LABEL = 'A reconstruction, drawn for this page. Not a screenshot.'

/**
 * A picture on a page (S7-D), through the public media route, which serves it
 * only while a public page shows it. With the enhancement layer it opens at
 * full size in place; without, the link opens the file.
 */
export function Figure({ block }: { block: Block }) {
  const { image, caption, credit } = block
  const dialogId = `picture-${useId().replace(/[^a-z0-9]/gi, '')}`
  return (
    <figure className={styles.figure}>
      <a href={image.full.url} data-lightbox={dialogId}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.sources[image.sources.length - 1].url} srcSet={image.sources.map((source) => `${source.url} ${source.width}w`).join(', ')} sizes="(width <= 1000px) 100vw, 1180px" width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" />
      </a>
      {caption || credit || block.reconstruction ? (
        <figcaption>
          {block.reconstruction ? <span>{RECONSTRUCTION_LABEL}</span> : null}
          {caption ? <span className={styles.caption}>{caption}</span> : null}
          {credit ? <span>{credit}</span> : null}
        </figcaption>
      ) : null}
      <dialog id={dialogId} className={styles.dialog} aria-label={`At full size: ${image.alt}`}>
        <form method="dialog">
          <button type="submit">Close</button>
        </form>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.full.url} width={image.full.width} height={image.full.height} alt={image.alt} loading="lazy" decoding="async" />
      </dialog>
    </figure>
  )
}
