import Link from 'next/link'
import type { ReactNode } from 'react'

import { StructuredData } from '@/components/studio/StructuredData'
import type { Stage } from '@/content/stage'
import { STAGE_WORDS } from '@/content/stage'
import { siteUrl } from '@/content/site-url'

import kit from './kit.module.css'

// The page parts every rebuilt page shares (ADR-0050). Server components
// only; without scripts everything works.

export { kit }

export type Crumb = { label: string; href?: string }
export type Ground = 'ivory' | 'white' | 'beige' | 'ink'

/** The way back, for a visitor and, once the site has an address, for a search engine. */
export function Trail({ trail, title }: { trail: Crumb[]; title: string }) {
  if (trail.length === 0) return null
  const base = siteUrl()
  const above = trail.flatMap(({ label, href }) => (href ? [{ name: label, item: base + href }] : []))
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className={kit.trail}>
          {trail.map((crumb) => (
            <li key={crumb.label}>{crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}</li>
          ))}
        </ol>
      </nav>
      {base && above.length > 0 ? <StructuredData data={{ '@type': 'BreadcrumbList', itemListElement: [...above, { name: title }].map((step, index) => ({ '@type': 'ListItem', position: index + 1, ...step })) }} /> : null}
    </>
  )
}

/** The head of an inner page. Its content begins well inside the first screen of a laptop. */
export function PageHead({ trail = [], title, lede, aside, actions, children, ground = 'ivory' }: { trail?: Crumb[]; title: string; lede?: ReactNode; /** Beside the title where there is room, under it where there is not. */ aside?: ReactNode; actions?: ReactNode; children?: ReactNode; ground?: Ground }) {
  return (
    <header className={kit.head} data-surface={ground}>
      <div className={kit.wrap}>
        <Trail trail={trail} title={title} />
        <div className={aside ? kit.beside : undefined}>
          <div>
            <h1 className={kit.title}>{title}</h1>
            {lede ? <p className={kit.lede}>{lede}</p> : null}
          </div>
          {aside}
        </div>
        {children}
        {actions ? <div className={kit.actions}>{actions}</div> : null}
      </div>
    </header>
  )
}

export function PageSection({ id, title, lede, more, ground = 'ivory', same = false, className, children }: { id: string; title: string; lede?: ReactNode; more?: { label: string; href: string } | null; ground?: Ground; /** Stands on the same ground as the section above it: no space twice. */ same?: boolean; className?: string; children: ReactNode }) {
  return (
    <section className={`${kit.section} ${className ?? ''}`} data-surface={ground} data-same={same ? '' : undefined} aria-labelledby={id}>
      <div className={kit.wrap}>
        <div className={kit.sectionHead}>
          <div>
            <h2 className={kit.h2} id={id}>
              {title}
            </h2>
            {lede ? <p>{lede}</p> : null}
          </div>
          {more ? (
            <Link className={kit.link} href={more.href}>
              {more.label}
            </Link>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  )
}

/** Where a project stands, in plain words. */
export function Status({ stage, note }: { stage: Stage; note?: string | null }) {
  return (
    <span className={kit.status} data-stage={stage}>
      {note ?? STAGE_WORDS[stage]}
    </span>
  )
}

export function Facts({ facts }: { facts: { label: string; value: ReactNode }[] }) {
  if (facts.length === 0) return null
  return (
    <dl className={kit.facts}>
      {facts.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export type RailGroup = { title: string; links: { label: string; href: string; current?: boolean }[] }

/** The pages of one project, or the parts of one text, beside it. On a narrow screen: one button that opens them. */
export function Rail({ label, groups, open }: { label: string; groups: RailGroup[]; /** What the closed button says. */ open: string }) {
  const shown = groups.filter((group) => group.links.length > 0)
  if (shown.length === 0) return null
  const list = shown.map((group) => (
    <div key={group.title}>
      <p className={kit.railTitle}>{group.title}</p>
      {/* The parts of this page: the enhancement layer marks the one being read. */}
      <ul className={kit.railList} data-spy={group.links.every((link) => link.href.includes('#')) ? '' : undefined}>
        {group.links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} aria-current={link.current ? 'page' : undefined}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  ))
  return (
    <>
      <nav className={`${kit.rail} ${kit.railWide}`} aria-label={label}>
        {list}
      </nav>
      <nav className={`${kit.rail} ${kit.railNarrow}`} aria-label={label}>
        <details>
          <summary>{open}</summary>
          {list}
        </details>
      </nav>
    </>
  )
}
