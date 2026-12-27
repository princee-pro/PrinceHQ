import Link from 'next/link'

import type { PublicAction, PublicPortrait } from '@/server/public-data'
import ui from '@/styles/studio.module.css'

import styles from './home.module.css'

/** The name in two lines, the last word on the second. */
function nameLines(name: string): string[] {
  const words = name.trim().split(/\s+/)
  return words.length > 1 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : [name]
}

type Picture = Pick<PublicPortrait, 'sources' | 'width' | 'height'>

function Side({ picture, className, alt, first, focus }: { picture: Picture; className: string; alt: string; first?: boolean; focus?: PublicPortrait }) {
  const widest = picture.sources[picture.sources.length - 1]
  return (
    // A plain <img>: the public media route serves the sizes (S1 section 5).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={widest.url}
      srcSet={picture.sources.map((source) => `${source.url} ${source.width}w`).join(', ')}
      sizes="(width <= 45rem) 1000px, max(1440px, 100vw)"
      width={picture.width}
      height={picture.height}
      alt={alt}
      fetchPriority={first ? 'high' : 'auto'}
      decoding="async"
      data-fx={focus?.focusX}
      data-fy={focus?.focusY}
    />
  )
}

/**
 * The opening (ADR-0049): his portrait, and a seam through it. On one side
 * the photograph, on the other the same face drawn in lines. The seam is a
 * range input over the picture; without JavaScript both halves simply stand
 * there. With no drawing there is one photograph and no seam; with no
 * portrait the name stands on charcoal.
 */
export function HomeHero({ name, title, location, lede, actions, portrait }: { name: string; title: string | null; location: string | null; lede: string | null; actions: PublicAction[]; portrait: PublicPortrait | null }) {
  const drawing = portrait?.drawing && portrait.drawing.sources.length > 0 ? portrait.drawing : null
  return (
    <section className={styles.hero} aria-labelledby="home-name" data-scrim={portrait?.scrim} data-hero={drawing ? 'seam' : portrait ? 'photo' : 'plain'}>
      {portrait && portrait.sources.length > 0 ? (
        <div className={styles.sheet} data-sides="">
          <Side picture={portrait} className={styles.photo} alt={portrait.alt} first focus={portrait} />
          {drawing ? (
            <>
              <Side picture={drawing} className={styles.lines} alt="" />
              <span className={styles.seam} aria-hidden="true" />
              <span className={styles.knob} aria-hidden="true">
                <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 1 1 7l6 6M19 1l6 6-6 6" />
                </svg>
              </span>
              <p className={styles.names} aria-hidden="true">
                <span>How it is made</span>
                <span>What you see</span>
              </p>
              <input className={styles.range} type="range" min="36" max="98" step="0.5" defaultValue="66.5" aria-label="Move between the drawing and the photograph" data-seam="" disabled suppressHydrationWarning />
            </>
          ) : null}
        </div>
      ) : null}
      <div className={`${ui.wrap} ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          {lede ? <p className={`${ui.lead} ${styles.heroLede}`}>{lede}</p> : null}
          {title || location ? (
            <p className={`${ui.smallest} ${styles.role}`}>
              {title ? <span>{title}</span> : null}
              {location ? <span>{location}</span> : null}
            </p>
          ) : null}
        </div>
        <div className={styles.heroFoot}>
          <h1 className={styles.name} id="home-name">
            {nameLines(name).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>
          {actions.length > 0 ? (
            <div className={styles.heroActions}>
              {actions.map((action, index) => (
                <Link key={action.href + action.label} className={index === 0 ? ui.button : `${ui.button} ${ui.outline}`} href={action.href}>
                  {action.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
