import Link from 'next/link'

import type { PublicAction, PublicPortrait } from '@/server/public-data'

import styles from './home.module.css'

/** The name in two lines, the last word on the second (the reference's indent). */
function nameLines(name: string): string[] {
  const words = name.trim().split(/\s+/)
  return words.length > 1 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : [name]
}

/**
 * The hero (S2 part B.1, docs/design/reference/home.html): the portrait full
 * bleed on the right, graded and faded into obsidian; the role line, the
 * lede and two plain buttons at the top left; the name in two lines across
 * the bottom. Below 720 px the portrait comes first, the name overlaps its
 * lower edge, then the copy. Without a portrait the composition stays, on
 * obsidian.
 */
export function HomeHero({
  name,
  title,
  location,
  lede,
  actions,
  portrait,
}: {
  name: string
  title: string | null
  location: string | null
  lede: string | null
  actions: PublicAction[]
  portrait: PublicPortrait | null
}) {
  const widest = portrait?.sources[portrait.sources.length - 1]
  return (
    <section className={styles.hero} aria-labelledby="home-name" data-scrim={portrait?.scrim}>
      <div className={styles.photo}>
        {portrait && widest ? (
          // A plain <img>: the public media route serves the sizes (S1 section 5).
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={styles.portrait}
            src={widest.url}
            srcSet={portrait.sources.map((source) => `${source.url} ${source.width}w`).join(', ')}
            sizes="(width <= 45rem) 100vw, min(64vw, 1060px)"
            width={portrait.width}
            height={portrait.height}
            alt={portrait.alt}
            fetchPriority="high"
            decoding="async"
            data-fx={portrait.focusX}
            data-fy={portrait.focusY}
          />
        ) : null}
      </div>
      <div className={`${styles.wrap} ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          {title || location ? (
            <p className={styles.role}>
              {title ? <b>{title}</b> : null}
              {title && location ? ' in ' : null}
              {location}
            </p>
          ) : null}
          {lede ? <p className={styles.heroLede}>{lede}</p> : null}
          {actions.length > 0 ? (
            <div className={styles.actions}>
              {actions.map((action, index) => (
                <Link key={action.href + action.label} className={`${styles.btn} ${index === 0 ? styles.solid : styles.line}`} href={action.href}>
                  {action.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
        <h1 className={styles.name} id="home-name">
          {nameLines(name).map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
      </div>
    </section>
  )
}
