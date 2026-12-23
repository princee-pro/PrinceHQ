import Link from 'next/link'

import {
  CONTACT_HREF,
  HEADER_NAV,
  isNavGroup,
  linkPath,
  type NavLink,
  type NavSection,
  PRIMARY_NAV,
  SEARCH_HREF,
} from '@/content/navigation'

import styles from './frame.module.css'
import { ArrowUpIcon, MenuIcon, SearchIcon } from './icons'

/** The header's name below 420 px (DESIGN.md §3.3); the full name stays in the title and the footer. */
export const SHORT_SITE_NAME = 'PrinceHQ'

/** Where the visitor is: the site section, and the path of the section's index page. */
export type CurrentPlace = { section: NavSection | null; path: string | null }

type ProfileLink = { network: string; url: string }

/** A section with nothing published yet is not linked: no visitor is sent to an empty page. */
const visible = <T extends { section: NavSection }>(items: T[], hidden: readonly NavSection[]): T[] =>
  items.filter((item) => !hidden.includes(item.section))

/** `aria-current` for a link: "true" marks the visitor's section (the page may be a detail page in it). */
function currentFor(link: NavLink, place: CurrentPlace): 'true' | undefined {
  if (!place.path || link.href.includes('#')) return undefined
  return linkPath(link.href) === place.path ? 'true' : undefined
}

export function SkipLink() {
  return (
    <a className={styles.skip} href="#main">
      Skip to content
    </a>
  )
}

/** The header's links (Studio II, S2): plain links from 1080 px. */
export function NavMenu({ place, hidden = [] }: { place: CurrentPlace; hidden?: readonly NavSection[] }) {
  return (
    <nav className={styles.nav} aria-label="Main">
      <ul className={styles.navList}>
        {visible(HEADER_NAV, hidden).map((item) => (
          <li key={item.label}>
            <Link className={styles.navLink} href={item.href} aria-current={place.section === item.section ? 'true' : undefined}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Below 1080 px: one disclosure with the whole map of the site. */
export function MobileMenu({ place, profiles, hidden = [] }: { place: CurrentPlace; profiles: ProfileLink[]; hidden?: readonly NavSection[] }) {
  return (
    <details className={styles.mobile} data-menu="" data-menu-modal="">
      <summary className={styles.menuButton}>
        <MenuIcon className={styles.icon} />
        <span className={styles.menuLabel}>Menu</span>
      </summary>
      <div className={styles.mobilePanel}>
        <nav aria-label="Menu">
          {visible(PRIMARY_NAV, hidden).map((entry) => (
            <div key={entry.label} className={styles.mobileGroup}>
              {isNavGroup(entry) ? (
                <>
                  <p className={styles.mobileTitle}>{entry.label}</p>
                  <ul>
                    {entry.links.map((link) => (
                      <li key={link.href}>
                        <Link className={styles.mobileLink} href={link.href} aria-current={currentFor(link, place)}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <Link
                  className={styles.mobileLink}
                  href={entry.href}
                  aria-current={place.section === entry.section ? 'true' : undefined}
                >
                  {entry.label}
                </Link>
              )}
            </div>
          ))}
          <div className={styles.mobileGroup}>
            <Link
              className={styles.mobileLink}
              href={SEARCH_HREF}
              aria-current={place.section === 'search' ? 'true' : undefined}
            >
              Search
            </Link>
            <Link
              className={styles.mobileLink}
              href={CONTACT_HREF}
              aria-current={place.section === 'contact' ? 'true' : undefined}
            >
              Contact
            </Link>
          </div>
          {profiles.length > 0 ? (
            <div className={styles.mobileGroup}>
              <p className={styles.mobileTitle}>Elsewhere</p>
              <ul className={styles.mobileProfiles}>
                {profiles.map((profile) => (
                  <li key={`${profile.network}-${profile.url}`}>
                    <a href={profile.url} rel="me noopener noreferrer">
                      {profile.network}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </nav>
      </div>
    </details>
  )
}

/**
 * The site header (DESIGN.md §5.2, Studio II reference): brand, the five
 * links, search and contact. Without JavaScript every part works: the menu
 * is a <details>, Search is a link to /ask. The enhancement layer opens the search palette instead, marks the
 * header as scrolled after 24 px and draws the progress line.
 */
export function SiteHeader({ place, profiles, hidden }: { place: CurrentPlace; profiles: ProfileLink[]; hidden?: readonly NavSection[] }) {
  return (
    <header className={styles.header} data-header="">
      <div className={styles.bar}>
        <Link className={styles.brand} href="/" aria-current={place.section === 'home' ? 'page' : undefined}>
          {/* The reference's brand; the owner's full name is the hero's. */}
          <span className={styles.brandName}>{SHORT_SITE_NAME}</span>
        </Link>
        <NavMenu place={place} hidden={hidden} />
        <div className={styles.tools}>
          {/* The visible label is the accessible name (WCAG 2.5.3): the shortcut hint
              is aria-hidden, and the enhancement layer, which makes the shortcut work,
              announces it with aria-keyshortcuts. Below 720 px the label is for
              assistive technology only and the icon shows. */}
          <Link
            className={styles.search}
            href={SEARCH_HREF}
            data-palette-open=""
            aria-current={place.section === 'search' ? 'true' : undefined}
          >
            <SearchIcon className={styles.icon} />
            <span className={styles.searchLabel}>Search</span>
            <kbd className={styles.kbd} data-shortcut="" aria-hidden="true">
              Ctrl K
            </kbd>
          </Link>
          <Link
            className={styles.contact}
            href={CONTACT_HREF}
            aria-current={place.section === 'contact' ? 'true' : undefined}
          >
            Contact
          </Link>
          <MobileMenu place={place} profiles={profiles} hidden={hidden} />
        </div>
      </div>
      <span className={styles.progress} data-progress="" aria-hidden="true" />
    </header>
  )
}

/** The floating back-to-top anchor. Hidden until the enhancement layer shows it. */
export function BackToTop() {
  return (
    <a className={styles.backToTop} href="#main" data-back-to-top="" aria-label="Back to top">
      <ArrowUpIcon className={styles.icon} />
    </a>
  )
}
