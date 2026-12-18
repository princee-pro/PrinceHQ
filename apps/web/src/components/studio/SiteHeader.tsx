import Link from 'next/link'

import {
  CONTACT_HREF,
  isNavGroup,
  linkPath,
  type NavGroup,
  type NavLink,
  type NavSection,
  PRIMARY_NAV,
  SEARCH_HREF,
} from '@/content/navigation'

import styles from './frame.module.css'
import { ArrowUpIcon, ChevronIcon, MenuIcon, SearchIcon } from './icons'

/** The header's name below 420 px (DESIGN.md §3.3); the full name stays in the title and the footer. */
export const SHORT_SITE_NAME = 'PrinceHQ'

/** Where the visitor is: the site section, and the path of the section's index page. */
export type CurrentPlace = { section: NavSection | null; path: string | null }

type ProfileLink = { network: string; url: string }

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

/** The desktop navigation: groups open a menu (<details>, upgraded by the enhancement layer). */
export function NavMenu({ place }: { place: CurrentPlace }) {
  return (
    <nav className={styles.nav} aria-label="Main">
      <ul className={styles.navList}>
        {PRIMARY_NAV.map((entry) =>
          isNavGroup(entry) ? (
            <li key={entry.label}>
              <NavDropdown group={entry} place={place} />
            </li>
          ) : (
            <li key={entry.label}>
              <Link
                className={styles.navLink}
                href={entry.href}
                aria-current={place.section === entry.section ? 'true' : undefined}
              >
                {entry.label}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  )
}

function NavDropdown({ group, place }: { group: NavGroup; place: CurrentPlace }) {
  const inGroup = place.section === group.section
  return (
    <details className={styles.drop} data-menu="">
      <summary className={styles.summary} data-current={inGroup ? '' : undefined}>
        {group.label}
        <ChevronIcon className={styles.chevron} />
      </summary>
      <ul className={styles.dropdown}>
        {group.links.map((link) => (
          <li key={link.href}>
            <Link className={styles.dropLink} href={link.href} aria-current={currentFor(link, place)}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}

/** Below 960 px: one disclosure with the whole map of the site. */
export function MobileMenu({ place, profiles }: { place: CurrentPlace; profiles: ProfileLink[] }) {
  return (
    <details className={styles.mobile} data-menu="" data-menu-modal="">
      <summary className={styles.menuButton}>
        <MenuIcon className={styles.icon} />
        Menu
      </summary>
      <div className={styles.mobilePanel}>
        <nav aria-label="Menu">
          {PRIMARY_NAV.map((entry) => (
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
 * The site header (DESIGN.md §5.2): brand, navigation, search and contact.
 * Without JavaScript every part works: menus are <details>, Search is a link
 * to /ask. The enhancement layer opens the search palette instead, marks the
 * header as scrolled after 24 px and draws the progress line.
 */
export function SiteHeader({ siteName, place, profiles }: { siteName: string; place: CurrentPlace; profiles: ProfileLink[] }) {
  return (
    <header className={styles.header} data-header="">
      <div className={styles.bar}>
        <Link className={styles.brand} href="/" aria-current={place.section === 'home' ? 'page' : undefined}>
          {/* The PrinceHQ mark (P2-03); the name beside it is the accessible label. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG from public/, no optimisation needed */}
          <img className={styles.mark} src="/favicon.svg" alt="" width={24} height={24} />
          {/* DESIGN.md §3.3: the name never wraps; below 420 px only the short name shows. */}
          <span className={styles.brandName}>{siteName}</span>
          <span className={styles.brandShort}>{SHORT_SITE_NAME}</span>
        </Link>
        <NavMenu place={place} />
        <div className={styles.tools}>
          {/* The visible label is the accessible name (WCAG 2.5.3): the shortcut hint
              is aria-hidden, and the enhancement layer, which makes the shortcut work,
              announces it with aria-keyshortcuts. Below 960 px the label is for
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
          <MobileMenu place={place} profiles={profiles} />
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
