import Link from 'next/link'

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

/**
 * The footer (Studio II, S2): the reference's two lines, and the panel for
 * reading comfort (S7-D). The owner's name
 * and location come from the site settings and the profile; the source link
 * is the PrinceHQ project's repository link, and the line is left out while
 * there is none.
 */
export function SiteFooter({
  ownerName,
  location,
  source,
  links = [],
}: {
  ownerName: string
  location: string | null
  source: { url: string; label: string } | null
  /** The owner's own pages that stand here (ADR-0035). */
  links?: { title: string; href: string }[]
}) {
  return (
    <footer className={styles.footer} data-surface="dark">
      <div className={styles.inner}>
        <p>{location ? `${ownerName}, ${location}` : ownerName}</p>
        {links.length > 0 ? (
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.title}</Link>
              </li>
            ))}
          </ul>
        ) : null}
        <ComfortButton className={styles.comfort} />
        {source ? (
          <p>
            This site’s source is public on <a href={source.url}>{hostName(source.url, source.label)}</a>
          </p>
        ) : null}
      </div>
      {/* Inside a landmark, so a screen reader finds it with the rest of the foot. */}
      <BackToTop />
    </footer>
  )
}
