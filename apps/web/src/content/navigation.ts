// The site's navigation (S1 section 2). Fixed in code: every link is a real
// route or a real anchor on a real page. Plain data, shared by the header,
// the mobile menu and the footer.

export type NavLink = { label: string; href: string }

/** The section of the site a page belongs to; the header marks it with aria-current. */
export type NavSection = 'home' | 'projects' | 'record' | 'education' | 'writing' | 'about' | 'search' | 'contact' | 'colophon'

export type NavGroup = { section: NavSection; label: string; links: NavLink[] }
export type NavItem = { section: NavSection; label: string; href: string }

// Experience is a section of /record; the others have pages of their own (S3).
export const RECORD_LINKS: NavLink[] = [
  { label: 'Experience', href: '/record#record-work' },
  { label: 'Education', href: '/education' },
  { label: 'Skills', href: '/skills' },
  { label: 'Credentials', href: '/archive' },
  { label: 'CV', href: '/cv' },
]

/** The header's links (ADR-0019): what a visitor comes for, in plain words. */
export const HEADER_NAV: NavItem[] = [
  { section: 'projects', label: 'Projects', href: '/projects' },
  { section: 'record', label: 'Record', href: '/record' },
  { section: 'education', label: 'Education', href: '/education' },
  { section: 'writing', label: 'Writing', href: '/writing' },
  { section: 'about', label: 'About', href: '/about' },
]

/** The mobile menu: the whole map. A group lists its pages under a title; an item is a link. */
export const PRIMARY_NAV: (NavGroup | NavItem)[] = [
  { section: 'projects', label: 'Projects', href: '/projects' },
  { section: 'record', label: 'Record', links: RECORD_LINKS },
  { section: 'writing', label: 'Writing', href: '/writing' },
  { section: 'about', label: 'About', href: '/about' },
]

export const isNavGroup = (entry: NavGroup | NavItem): entry is NavGroup => 'links' in entry

export const SEARCH_HREF = '/ask'
export const CONTACT_HREF = '/correspondence'

/** The page a group's link points at, for marking the current one (anchors ignored). */
export const linkPath = (href: string): string => href.split('#')[0] ?? href
