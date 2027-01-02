import Link from 'next/link'

import type { NavEntry } from '@/content/navigation'

import { ComfortButton } from './ReadingComfort'

import styles from './footer.module.css'
import { BackToTop } from './SiteHeader'

/** "GitHub" for a github.com address; otherwise the link's own label. */
function hostName(url: string, label: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '') === 'github.com' ? 'GitHub' : label
  } catch {
    return label
  }
}

function Column({ title, links }: { title: string; links: { title: string; href: string }[] }) {
  if (links.length === 0) return null
  return (
    <div>
      <h2 className={styles.title}>{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.href}>{link.href.startsWith('/') ? <Link href={link.href}>{link.title}</Link> : <a href={link.href} rel="me noopener noreferrer">{link.title}</a>}</li>
        ))}
      </ul>
    </div>
  )
}

/**
 * The foot of every page (ADR-0050): whose site it is, the whole site in two
 * columns, and where else he is. The owner's name and location come from the
 * site settings and the profile; the source link is the PrinceHQ project's
 * repository.
 */
export function SiteFooter({
  ownerName,
  title,
  location,
  source,
  header,
  more,
  profiles,
  links = [],
}: {
  ownerName: string
  title: string | null
  location: string | null
  source: { url: string; label: string } | null
  header: NavEntry[]
  more: NavEntry[]
  profiles: { network: string; url: string }[]
  /** The owner's own pages that stand here (ADR-0035). */
  links?: { title: string; href: string }[]
}) {
  return (
    <footer className={styles.footer} data-surface="ink">
      <div className={styles.inner}>
        <div className={styles.owner}>
          <p className={styles.name}>{ownerName}</p>
          {title ? <p>{title}</p> : null}
          {location ? <p>{location}</p> : null}
        </div>
        <Column title="Site" links={header.map((entry) => ({ title: entry.label, href: entry.href }))} />
        <Column title="More" links={[...more.map((entry) => ({ title: entry.label, href: entry.href })), ...links]} />
        <Column title="Elsewhere" links={profiles.map((profile) => ({ title: profile.network, href: profile.url }))} />
      </div>
      <div className={styles.last}>
        <ComfortButton className={styles.comfort} />
        {source ? (
          <p>
            The source of this site is public on <a href={source.url}>{hostName(source.url, source.label)}</a>.
          </p>
        ) : null}
      </div>
      {/* Inside a landmark, so a screen reader finds it with the rest of the foot. */}
      <BackToTop />
    </footer>
  )
}
