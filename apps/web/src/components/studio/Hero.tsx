import type { PublicAction, PublicPortrait } from '@/server/public-data'

import { Button } from './Button'
import styles from './Hero.module.css'

/** The name as focal point: the last word (the surname) is the hero's one italic accent. */
function splitName(name: string): { given: string; surname: string | null } {
  const words = name.trim().split(/\s+/)
  if (words.length < 2) return { given: name.trim(), surname: null }
  return { given: words.slice(0, -1).join(' '), surname: words[words.length - 1] ?? null }
}

/**
 * The homepage hero, on dark (S1 section 7). Only owned words: the name, the
 * approved positioning line and the owner's description. No loader, no
 * availability badge. With a portrait, the image is full-bleed behind a
 * scrim; without one, the hero is typographic.
 */
export function Hero({
  name,
  positioning,
  description,
  primaryAction,
  secondaryAction,
  portrait,
}: {
  name: string
  positioning: string | null
  description: string | null
  primaryAction: PublicAction | null
  secondaryAction: PublicAction | null
  portrait: PublicPortrait | null
}) {
  const { given, surname } = splitName(name)
  const widest = portrait?.sources[portrait.sources.length - 1]
  return (
    <section className={styles.hero} data-surface="dark" data-spotlight="" aria-labelledby="hero-title">
      {portrait && widest ? (
        <div className={styles.media} data-drift="">
          {/* eslint-disable-next-line @next/next/no-img-element -- the media route serves pre-sized WebP variants (S1 section 5); next/image's optimiser is not used */}
          <img
            className={styles.portrait}
            src={widest.url}
            srcSet={portrait.sources.map((source) => `${source.url} ${source.width}w`).join(', ')}
            sizes="100vw"
            width={portrait.width}
            height={portrait.height}
            alt={portrait.alt}
            fetchPriority="high"
            decoding="async"
            data-fx={portrait.focusX}
            data-fy={portrait.focusY}
          />
        </div>
      ) : null}
      {portrait ? <div className={styles.scrim} data-scrim={portrait.scrim} aria-hidden="true" /> : null}
      <div className={styles.inner}>
        <h1 id="hero-title" className={`${styles.name} ${styles.enter}`}>
          {surname ? (
            <>
              {given} <span className={styles.surname}>{surname}</span>
            </>
          ) : (
            given
          )}
        </h1>
        {positioning ? <p className={`${styles.positioning} ${styles.enter}`}>{positioning}</p> : null}
        {description ? <p className={`${styles.description} ${styles.enter}`}>{description}</p> : null}
        {primaryAction || secondaryAction ? (
          <div className={styles.actions}>
            {primaryAction ? (
              <Button href={primaryAction.href} magnetic arrow>
                {primaryAction.label}
              </Button>
            ) : null}
            {secondaryAction ? (
              <Button href={secondaryAction.href} variant="secondary">
                {secondaryAction.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
