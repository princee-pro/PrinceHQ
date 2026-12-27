import Link from 'next/link'
import type { ReactNode } from 'react'

import { Drawing } from '@/components/drawing'
import { objectName } from '@/drawing'
import { CONTACT_HREF, markedEntry, type NavEntry, type NavSection, SEARCH_HREF } from '@/content/navigation'
import type { MenuLink, PublicMenu } from '@/server/public-data'

import styles from './frame.module.css'
import { ArrowUpIcon, ChevronIcon, MenuIcon, SearchIcon } from './icons'
import nav from './nav.module.css'

/** The header's name; the full name stays in the title and the footer. */
export const SHORT_SITE_NAME = 'PrinceHQ'

type ProfileLink = { network: string; url: string }

export function SkipLink() {
  return (
    <a className={styles.skip} href="#main">
      Skip to content
    </a>
  )
}

// ---------------------------------------------------------------------------
// The panels under the header links (ADR-0020). A label is always a link to
// its page; the arrow beside it opens the panel. Without scripts the arrow is
// a <details>; with them the panel also opens for a pointer resting there.

function PanelList({ title, href, links }: { title: string; href?: string; links: MenuLink[] }) {
  return (
    <div className={nav.group}>
      <p className={nav.groupTitle}>{href ? <Link href={href}>{title}</Link> : title}</p>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <Link className={nav.item} href={link.href}>
              <span>{link.title}</span>
              {link.detail ? <small>{link.detail}</small> : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

const pageLink = (entry: NavEntry): MenuLink => ({ title: entry.label, href: entry.href, detail: entry.note })

function ProjectsPanel({ menu }: { menu: PublicMenu }) {
  return (
    <div className={`${nav.panelGrid} ${nav.projects}`}>
      {menu.flagships.length > 0 ? (
        <ul className={nav.flagships} aria-label="Flagships">
          {menu.flagships.map((project) => (
            <li key={project.href}>
              <Link href={project.href}>
                {project.figure === 'gate' ? <Drawing name="core" /> : project.figure ? <Drawing name={objectName(project.figure, project.standing, 'dark')} /> : null}
                <span>{project.title}</span>
                {project.detail ? <small>{project.detail}</small> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {menu.shelves.map((shelf) => (
        <PanelList key={shelf.title} title={shelf.title} href={shelf.href} links={shelf.links.map((link) => ({ ...link, detail: null }))} />
      ))}
      {menu.navigation.more.some((entry) => entry.parent === 'projects') ? <PanelList title="Across them all" links={childrenOf(menu, 'projects').map((link) => ({ ...link, detail: null }))} /> : null}
    </div>
  )
}

/** Pages that belong with a header entry but are not in the header. */
const childrenOf = (menu: PublicMenu, key: NavSection): MenuLink[] => menu.navigation.more.filter((entry) => entry.parent === key).map(pageLink)

function panelFor(key: NavSection, menu: PublicMenu): ReactNode {
  if (key === 'projects' && (menu.flagships.length > 0 || menu.shelves.length > 0)) return <ProjectsPanel menu={menu} />
  if (key === 'experience' && menu.roles.length > 0) {
    return (
      <div className={nav.panelGrid}>
        <PanelList title="Roles" links={menu.roles} />
        <PanelList
          title="In one look"
          links={[{ title: 'The journey', href: '/experience#journey', detail: 'Study, work and training on one line of time.' }, ...childrenOf(menu, 'experience')]}
        />
      </div>
    )
  }
  if (key === 'education' && menu.studies.length > 0) {
    return (
      <div className={nav.panelGrid}>
        <PanelList title="Where I studied" links={menu.studies} />
        <PanelList
          title="What it adds up to"
          links={[{ title: 'The learning map', href: '/education#map', detail: 'From the course, to the skill, to the project.' }, ...childrenOf(menu, 'education')]}
        />
      </div>
    )
  }
  // A page of its own right, with pages that belong to it: how this site works, and the owner's own.
  const below = childrenOf(menu, key)
  if (below.length === 0) return null
  return (
    <div className={nav.panelGrid}>
      <PanelList title="Also here" links={below} />
    </div>
  )
}

export function NavMenu({ section, menu }: { section: NavSection | null; menu: PublicMenu }) {
  const marked = markedEntry(menu.navigation.header, section)
  return (
    <nav className={nav.nav} aria-label="Main">
      <ul className={nav.list}>
        {menu.navigation.header.map((entry) => {
          const panel = panelFor(entry.key, menu)
          return (
            <li key={entry.key} className={nav.entry} data-menu-hover={panel ? '' : undefined}>
              <Link className={nav.link} href={entry.href} aria-current={marked === entry.key ? 'true' : undefined}>
                {entry.label}
              </Link>
              {panel ? (
                <details className={nav.details} data-menu="">
                  <summary className={nav.toggle} aria-label={`More in ${entry.label}`}>
                    <ChevronIcon className={nav.chevron} />
                  </summary>
                  <div className={nav.panel}>
                    <div className={nav.panelInner}>{panel}</div>
                  </div>
                </details>
              ) : null}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/** Below 1080 px: one disclosure with the whole map of the site. */
export function MobileMenu({ section, menu, profiles }: { section: NavSection | null; menu: PublicMenu; profiles: ProfileLink[] }) {
  const { header, more } = menu.navigation
  const current = (key: NavSection) => (section === key ? 'true' : undefined)
  return (
    <details className={styles.mobile} data-menu="" data-menu-modal="">
      <summary className={styles.menuButton}>
        <MenuIcon className={styles.icon} />
        <span className={styles.menuLabel}>Menu</span>
      </summary>
      <div className={styles.mobilePanel}>
        <nav aria-label="Menu">
          <ul className={nav.mobileMain}>
            {header.map((entry) => (
              <li key={entry.key}>
                <Link href={entry.href} aria-current={current(entry.key)}>
                  <span>{entry.label}</span>
                  <small>{entry.note}</small>
                </Link>
              </li>
            ))}
          </ul>
          <ul className={nav.mobileMore}>
            {more.map((entry) => (
              <li key={entry.key}>
                <Link href={entry.href} aria-current={current(entry.key)}>
                  {entry.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={SEARCH_HREF} aria-current={current('search')}>
                Search
              </Link>
            </li>
            <li>
              <Link href={CONTACT_HREF} aria-current={current('contact')}>
                Contact
              </Link>
            </li>
          </ul>
          {profiles.length > 0 ? (
            <ul className={nav.mobileProfiles} aria-label="Elsewhere">
              {profiles.map((profile) => (
                <li key={`${profile.network}-${profile.url}`}>
                  <a href={profile.url} rel="me noopener noreferrer">
                    {profile.network}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </nav>
      </div>
    </details>
  )
}

/**
 * The site header (DESIGN.md §5.2, ADR-0020): brand, the owner's links with
 * their panels, search and contact. Without JavaScript every part works. The
 * enhancement layer opens the search palette instead of /search, opens a
 * panel under a resting pointer, marks the header as scrolled after 24 px
 * and draws the progress line.
 */
export function SiteHeader({ section, menu, profiles }: { section: NavSection | null; menu: PublicMenu; profiles: ProfileLink[] }) {
  return (
    <header className={styles.header} data-header="">
      <div className={styles.bar}>
        <Link className={styles.brand} href="/" aria-current={section === 'home' ? 'page' : undefined}>
          <span className={styles.brandName}>{SHORT_SITE_NAME}</span>
        </Link>
        <NavMenu section={section} menu={menu} />
        <div className={styles.tools}>
          {/* The visible label is the accessible name (WCAG 2.5.3): the shortcut hint
              is aria-hidden, and the enhancement layer, which makes the shortcut work,
              announces it with aria-keyshortcuts. Below 720 px the label is for
              assistive technology only and the icon shows. */}
          <Link className={styles.search} href={SEARCH_HREF} data-palette-open="" aria-current={section === 'search' ? 'true' : undefined}>
            <SearchIcon className={styles.icon} />
            <span className={styles.searchLabel}>Search</span>
            <kbd className={styles.kbd} data-shortcut="" aria-hidden="true">
              Ctrl K
            </kbd>
          </Link>
          <Link className={styles.contact} href={CONTACT_HREF} aria-current={section === 'contact' ? 'true' : undefined}>
            Contact
          </Link>
          <MobileMenu section={section} menu={menu} profiles={profiles} />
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
