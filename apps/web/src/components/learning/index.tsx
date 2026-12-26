import Link from 'next/link'
import type { ReactNode } from 'react'

import type { Opening } from '@/components/openings'
import openings from '@/components/openings/openings.module.css'
import { LinkIcon } from '@/components/studio/icons'

import styles from './learning.module.css'

export { ConnectionMap, LearningMap } from './LearningMap'
export { styles as learningStyles }

export type Crumb = { label: string; href?: string }

/** The way back: every page above this one. The page itself is the heading below, so it is not repeated. */
export function Breadcrumb({ trail }: { trail: Crumb[] }) {
  if (trail.length === 0) return null
  return (
    <nav aria-label="Breadcrumb">
      <ol className={styles.trail}>
        {trail.map((crumb) => (
          <li key={crumb.label}>{crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}</li>
        ))}
      </ol>
    </nav>
  )
}

/**
 * The opening of a page: the way back, the title, one lede, and the drawing
 * that belongs to it (ADR-0020).
 */
export function PageOpening({ trail, title, lede, art, children }: { trail: Crumb[]; title: string; lede?: ReactNode; art?: Opening | null; children?: ReactNode }) {
  return (
    <header className={`${styles.opening} ${art ? styles.openingDrawn : ''}`} data-surface="dark">
      <div className={styles.wrap}>
        <Breadcrumb trail={trail} />
        <h1 className={`${styles.h1} ${title.length > 26 ? styles.h1Long : ''}`}>{title}</h1>
        {lede ? <p className={styles.openingLede}>{lede}</p> : null}
        {children}
        {art ? (
          <>
            <div className={openings.art} data-opening-drawing="">
              {art.drawing}
            </div>
            <p className={openings.caption}>{art.caption}</p>
          </>
        ) : null}
      </div>
    </header>
  )
}

/** A heading with a link to itself, so a part of a page can be shared. The enhancement layer copies the address. */
export function LinkedHeading({ id, title, className }: { id: string; title: string; className?: string }) {
  return (
    <div className={styles.linked}>
      <h2 id={id} className={className ?? styles.h2}>
        {title}
      </h2>
      <a className={styles.anchor} href={`#${id}`} aria-label={`Link to “${title}”`} data-copy-link="">
        <LinkIcon />
      </a>
    </div>
  )
}

export function Band({
  id,
  title,
  lede,
  surface = 'dark',
  tone,
  children,
}: {
  id: string
  title: string
  lede?: ReactNode
  surface?: 'dark' | 'paper'
  tone?: 'linen' | 'raised'
  children: ReactNode
}) {
  return (
    <section className={`${styles.band} ${tone ? styles[tone] : ''}`} data-surface={surface} aria-labelledby={id}>
      <div className={styles.wrap} data-reveal="">
        <div className={styles.bandHead}>
          <LinkedHeading id={id} title={title} />
          {lede ? <p className={styles.lede}>{lede}</p> : null}
        </div>
        {children}
      </div>
    </section>
  )
}

/**
 * A list that may grow long: the first entries, and the rest one press away.
 * Everything is in the page (a <details>), so it works without scripts, and
 * the browser's own search opens it.
 */
export function Folded({ className, items, limit = 12 }: { className?: string; items: ReactNode[]; limit?: number }) {
  // Folding two entries away costs more than it saves.
  if (items.length <= limit + 2) return <ul className={className}>{items}</ul>
  return (
    <>
      <ul className={className}>{items.slice(0, limit)}</ul>
      <details className={styles.folded}>
        <summary>Show the other {items.length - limit}</summary>
        <ul className={className}>{items.slice(limit)}</ul>
      </details>
    </>
  )
}

/** A large linked row: a title, one line of context, a summary. */
export function Row({ title, href, meta, children, level = 3 }: { title: string; href: string | null; meta?: string | null; children?: ReactNode; level?: 3 | 4 }) {
  const Heading = level === 3 ? 'h3' : 'h4'
  return (
    <li className={styles.row}>
      <div>
        <Heading className={styles.rowTitle}>{href ? <Link href={href}>{title}</Link> : title}</Heading>
        {meta ? <p className={styles.rowMeta}>{meta}</p> : null}
      </div>
      {children ? <div className={styles.rowBody}>{children}</div> : null}
    </li>
  )
}

export function SkillLinks({ skills, label }: { skills: { slug: string; name: string }[]; label: string }) {
  if (skills.length === 0) return null
  return (
    <ul className={styles.skillLinks} aria-label={label}>
      {skills.map((skill) => (
        <li key={skill.slug}>
          <Link href={`/skills/${skill.slug}`}>{skill.name}</Link>
        </li>
      ))}
    </ul>
  )
}

export function Facts({ facts }: { facts: { label: string; value: ReactNode }[] }) {
  return (
    <dl className={styles.facts}>
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The neighbours of a page in its own sequence. */
export function PreviousNext({ label, previous, next }: { label: string; previous: { title: string; href: string } | null; next: { title: string; href: string } | null }) {
  if (!previous && !next) return null
  return (
    <nav className={styles.pager} aria-label={label} data-surface="dark">
      <div className={styles.wrap}>
        {previous ? (
          <Link href={previous.href} rel="prev">
            <span>Previous</span>
            {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={next.href} rel="next">
            <span>Next</span>
            {next.title}
          </Link>
        ) : null}
      </div>
    </nav>
  )
}

export function Paragraphs({ text }: { text: string }) {
  return (
    <div className={styles.reading}>
      {text.split(/\n\s*\n/).map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  )
}
