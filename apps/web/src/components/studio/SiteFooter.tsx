import Link from 'next/link'

import { FOOTER_NAV } from '@/content/navigation'

import { ArrowLink } from './ArrowLink'
import styles from './footer.module.css'

type ProfileLink = { network: string; url: string }

/**
 * The footer: the site's map, the owner's approved profile links, a
 * back-to-top anchor (it works without JavaScript) and the colophon line.
 */
export function SiteFooter({
  siteName,
  ownerName,
  year,
  timezoneLabel,
  footerNote,
  profiles,
}: {
  siteName: string
  ownerName: string
  year: number
  timezoneLabel: string | null
  footerNote: string | null
  profiles: ProfileLink[]
}) {
  return (
    <footer className={styles.footer} data-surface="dark">
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <p className={styles.name}>{siteName}</p>
            {footerNote ? <p>{footerNote}</p> : null}
            <p>
              <ArrowLink href="#main">Back to top</ArrowLink>
            </p>
          </div>
          <div className={styles.columns}>
            {FOOTER_NAV.map((column) => (
              <nav key={column.title} aria-label={`Footer: ${column.title}`}>
                <p className={styles.columnTitle}>{column.title}</p>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link className={styles.link} href={link.href}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            {profiles.length > 0 ? (
              <div>
                <p className={styles.columnTitle}>Elsewhere</p>
                <ul aria-label="Profiles">
                  {profiles.map((profile) => (
                    <li key={`${profile.network}-${profile.url}`}>
                      <a className={styles.link} href={profile.url} rel="me noopener noreferrer">
                        {profile.network}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
        <div className={styles.bottom}>
          <p>
            © {year} {ownerName}. All rights reserved.
          </p>
          <div className={styles.meta}>
            {timezoneLabel ? <p className={styles.mono}>{timezoneLabel}</p> : null}
            <Link className={styles.link} href="/colophon">
              Colophon
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
