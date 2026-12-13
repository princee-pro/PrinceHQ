import Link from 'next/link'
import type { ReactNode } from 'react'

import { initials } from '@/content/format'

import styles from './museum.module.css'

// Reusable pieces of the museum (P2-01 section 4). Server components that
// take already-public data only: none of them reads the database.

const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ')

export function HairlineRule({ className }: { className?: string }) {
  return <hr className={cx(styles.rule, className)} />
}

/** A specimen label: monospace, small caps, framed by hairlines. */
export function SpecimenLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx(styles.specimen, className)}>{children}</p>
}

export type Crumb = { label: string; href?: string }

/** Where a page sits: the Atrium (depth 0), then a wing (1), then an exhibit (2). */
export function DepthRuler({ trail }: { trail: Crumb[] }) {
  const crumbs: Crumb[] = [{ label: 'Atrium', href: '/' }, ...trail]
  return (
    <nav aria-label="Where you are" className={styles.ruler}>
      <ol>
        {crumbs.map((crumb, depth) => {
          const current = depth === crumbs.length - 1
          return (
            <li key={`${depth}-${crumb.label}`} className={cx(styles.rulerStep, current && styles.rulerCurrent)}>
              <span className={styles.rulerDepth} aria-hidden="true">
                {String(depth).padStart(2, '0')}
              </span>
              {current || !crumb.href ? (
                <span aria-current={current ? 'page' : undefined}>{crumb.label}</span>
              ) : (
                <Link href={crumb.href}>{crumb.label}</Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function ExhibitHeader({
  label,
  title,
  lede,
  children,
}: {
  label: ReactNode
  title: string
  lede?: string | null
  children?: ReactNode
}) {
  return (
    <header className={styles.exhibitHeader}>
      <SpecimenLabel>{label}</SpecimenLabel>
      <h1 className={styles.title}>{title}</h1>
      {lede ? <p className={styles.lede}>{lede}</p> : null}
      {children}
    </header>
  )
}

/** One entrance on the Atrium's floor plan, or one gallery entrance. The whole tile is the link. */
export function WingEntrance({
  href,
  label,
  name,
  intro,
  count,
  size = 'normal',
  headingLevel = 3,
}: {
  href: string
  label: string
  name: string
  intro?: string | null
  count?: string | null
  size?: 'normal' | 'large'
  headingLevel?: 2 | 3
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article className={cx(styles.entrance, size === 'large' && styles.entranceLarge)}>
      <SpecimenLabel>{label}</SpecimenLabel>
      <Heading className={styles.entranceName}>
        <Link className={styles.stretched} href={href}>
          {name}
        </Link>
      </Heading>
      {intro ? <p className={styles.entranceIntro}>{intro}</p> : null}
      {count ? <p className={styles.entranceCount}>{count}</p> : null}
    </article>
  )
}

/** A cabinet card in the Collections and the Laboratory. */
export function CabinetCard({
  href,
  title,
  meta,
  summary,
  tags = [],
}: {
  href: string
  title: string
  meta: string[]
  summary?: string | null
  tags?: string[]
}) {
  return (
    <article className={styles.cabinet}>
      <SpecimenLabel>{meta.filter(Boolean).join(' · ')}</SpecimenLabel>
      <h3 className={styles.cabinetTitle}>
        <Link className={styles.stretched} href={href}>
          {title}
        </Link>
      </h3>
      {summary ? <p className={styles.cabinetSummary}>{summary}</p> : null}
      {tags.length > 0 ? (
        <ul className={styles.tags} aria-label="Disciplines">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      ) : null}
    </article>
  )
}

/** A link to an issuer's verification page. */
export function VerifyLink({ href, subject }: { href: string; subject: string }) {
  return (
    <a className={styles.verify} href={href} rel="noopener noreferrer">
      Verify<span className={styles.srOnly}> {subject} on the issuer&apos;s site</span>
      <span aria-hidden="true"> ↗</span>
    </a>
  )
}

/** Initials in a square. Decorative: the organisation's name is always written beside it. */
export function OrgMonogram({ name, confidential = false }: { name: string; confidential?: boolean }) {
  return (
    <span className={styles.monogram} aria-hidden="true">
      {confidential ? '··' : initials(name)}
    </span>
  )
}

/** A framed plate: an image, an interface study or a placeholder, with its label and caption. */
export function Plate({
  children,
  label,
  caption,
  credit,
  className,
}: {
  children: ReactNode
  label?: string | null
  caption?: string | null
  credit?: string | null
  className?: string
}) {
  return (
    <figure className={cx(styles.plate, className)}>
      {label ? <p className={styles.plateLabel}>{label}</p> : null}
      <div className={styles.plateFrame}>{children}</div>
      {caption || credit ? (
        <figcaption className={styles.plateCaption}>
          {caption}
          {credit ? <span className={styles.plateCredit}>{credit}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  )
}

export function TableOfContents({ entries }: { entries: { id: string; label: string }[] }) {
  if (entries.length === 0) return null
  return (
    <nav aria-label="Contents" className={styles.toc}>
      <p className={styles.tocTitle}>Contents</p>
      <ol>
        {entries.map((entry) => (
          <li key={entry.id}>
            <a href={`#${entry.id}`}>{entry.label}</a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Profile links as small-caps typographic labels. No brand logos. */
export function ProfileLinks({ links, label }: { links: { network: string; url: string }[]; label: string }) {
  if (links.length === 0) return null
  return (
    <ul className={styles.profiles} aria-label={label}>
      {links.map((link) => (
        <li key={`${link.network}-${link.url}`}>
          <a href={link.url} rel="me noopener noreferrer">
            {link.network}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className={styles.empty}>{children}</p>
}

export function Section({
  id,
  title,
  children,
  className,
}: {
  id: string
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cx(styles.section, className)} aria-labelledby={id} data-reveal="">
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      {children}
    </section>
  )
}
