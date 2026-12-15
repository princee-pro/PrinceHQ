import Link from 'next/link'
import type { ReactNode } from 'react'

import { initials } from '@/content/format'
import { depthLabel, FOOTER_WINGS, HEADER_WINGS, wing, type WingKey } from '@/content/wings'

import styles from './frame.module.css'
import ui from './ui.module.css'

// The frame of every public page (Strata II, P2-04 section 2): the header,
// the depth gauge, the trail and the footer. Server components that take
// already-public data only; none of them reads the database.

export type FrameWing = WingKey | 'atrium'

const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ')

/** "−08 m · Wing A · AXIIS", "−40 m · Wing E · The Record", "Room G · The Maker", "−00 m · Atrium". */
export function gaugeLabel(where: FrameWing, page?: string): string {
  if (where === 'atrium') return `${depthLabel(0)} · Atrium`
  const definition = wing(where)
  const name = page ?? definition.name
  return definition.depth === null
    ? `${definition.mark} · ${name}`
    : `${depthLabel(definition.depth)} · ${definition.mark} · ${name}`
}

export type Crumb = { label: string; depth?: string; href?: string }

/** The trail to a wing, or to an exhibit inside it: "Atrium −00 → Flagship galleries −08 → AXIIS". */
export function trailTo(where: WingKey, page?: string): Crumb[] {
  const definition = wing(where)
  const room: Crumb = {
    label: definition.name,
    depth: definition.depth === null ? definition.mark : depthLabel(definition.depth).replace(' m', ''),
    href: page ? definition.path : undefined,
  }
  return [{ label: 'Atrium', depth: depthLabel(0).replace(' m', ''), href: '/' }, room, ...(page ? [{ label: page }] : [])]
}

export function Trail({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Where you are" className={styles.trail}>
      <ol>
        {crumbs.map((crumb, index) => {
          const current = index === crumbs.length - 1
          const text = crumb.depth ? `${crumb.label} ${crumb.depth}` : crumb.label
          return (
            <li key={`${index}-${crumb.label}`}>
              {current || !crumb.href ? (
                <span aria-current={current ? 'page' : undefined} className={current ? styles.trailCurrent : undefined}>
                  {text}
                </span>
              ) : (
                <Link href={crumb.href}>{text}</Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** The fixed rail at the left edge, ticked every 24 px, with a lamp marker and the current depth. */
export function DepthGauge({ label }: { label: string }) {
  return (
    <div className={styles.gauge} aria-hidden="true" data-depth-gauge="">
      <span className={styles.rail} />
      <span className={styles.marker}>
        <span className={styles.markerBar} />
        <span className={styles.markerLabel}>{label}</span>
      </span>
    </div>
  )
}

export function SiteHeader({ ownerName, current }: { ownerName: string; current: FrameWing }) {
  const correspondence = wing('correspondence')
  return (
    <header className={styles.header}>
      <div className={cx(ui.wrap, styles.headerRow)}>
        <Link className={styles.brand} href="/" aria-current={current === 'atrium' ? 'page' : undefined}>
          <span className={styles.monogram} aria-hidden="true">
            {initials(ownerName)}
          </span>
          <span className={styles.ownerName}>{ownerName}</span>
        </Link>
        <nav aria-label="Wings" className={styles.nav}>
          <ul>
            {HEADER_WINGS.map((key) => (
              <li key={key}>
                <Link href={wing(key).path} aria-current={current === key ? 'page' : undefined}>
                  {wing(key).nav}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          className={styles.correspondence}
          href={correspondence.path}
          aria-current={current === 'correspondence' ? 'page' : undefined}
        >
          {correspondence.nav} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </header>
  )
}

export type FooterProfile = { network: string; url: string }

export function SiteFooter({
  ownerName,
  footerNote,
  profiles,
  timezoneLabel,
  year,
}: {
  ownerName: string
  footerNote: string | null
  profiles: FooterProfile[]
  timezoneLabel: string | null
  year: number
}) {
  return (
    <footer className={styles.footer} data-climate="museum">
      <div className={cx(ui.wrap, styles.footerMain)}>
        <div className={styles.footerName}>
          <p className={styles.footerOwner}>{ownerName}</p>
          {footerNote ? <p className={styles.footerNote}>{footerNote}</p> : null}
        </div>
        <nav aria-label="Rooms" className={styles.footerRooms}>
          <ul>
            {FOOTER_WINGS.map((key) => (
              <li key={key}>
                <Link href={wing(key).path}>{wing(key).nav}</Link>
              </li>
            ))}
          </ul>
        </nav>
        {profiles.length > 0 ? (
          <nav aria-label="Profiles" className={styles.footerProfiles}>
            <ul>
              {profiles.map((profile) => (
                <li key={`${profile.network}-${profile.url}`}>
                  <a href={profile.url} rel="me noopener noreferrer">
                    {profile.network}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
      <div className={cx(ui.wrap, styles.footerLine)}>
        <p>
          © {year} {ownerName}. All rights reserved.
        </p>
        {timezoneLabel ? <p>{timezoneLabel}</p> : null}
      </div>
    </footer>
  )
}

/** The page's own content area, after the header. */
export function Main({ children }: { children: ReactNode }) {
  return (
    <main id="main" className={styles.main} tabIndex={-1}>
      {children}
    </main>
  )
}
