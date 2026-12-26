import type { PublicImage } from '@/server/public-data'

import styles from './certificate.module.css'

const srcSet = (image: PublicImage) => image.sources.map((source) => `${source.url} ${source.width}w`).join(', ')

/**
 * A credential's certificate (S2 part C). The image links to its full-size
 * file; with the enhancement layer the link opens the <dialog> below
 * instead, and closing it returns focus to the link. Plain <img> elements:
 * the public media route serves the sizes (S1 section 5).
 */
export function Certificate({ image, title, dialogId = 'certificate-full' }: { image: PublicImage; title: string; dialogId?: string }) {
  return (
    <figure className={styles.certificate}>
      <a className={styles.open} href={image.full.url} data-lightbox={dialogId}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.image}
          src={image.sources[image.sources.length - 1].url}
          srcSet={srcSet(image)}
          sizes="(width <= 900px) 100vw, 720px"
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
        />
      </a>
      <figcaption className={styles.caption}>
        The certificate for {title}. Select it to see it at full size.
      </figcaption>
      <dialog id={dialogId} className={styles.dialog} aria-label={`The certificate for ${title}, at full size`}>
        <form method="dialog" className={styles.bar}>
          <button className={styles.close} type="submit">
            Close
          </button>
        </form>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.full}
          src={image.full.url}
          width={image.full.width}
          height={image.full.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
        />
      </dialog>
    </figure>
  )
}

/** A course's certificate, small, beside its name on a programme page. */
export function CertificateThumbnail({ image }: { image: PublicImage }) {
  const smallest = image.sources[0]
  return (
    // Decorative here: the course's name beside it says what it is.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={styles.thumbnail}
      src={smallest.url}
      width={smallest.width}
      height={smallest.height}
      alt=""
      loading="lazy"
      decoding="async"
    />
  )
}
