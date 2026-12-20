// The site's navigation (S1 section 2). Fixed in code: every link is a real
// route or a real anchor on a real page. Plain data, shared by the header,
// the mobile menu and the footer.

export type NavLink = { label: string; href: string }

/** The section of the site a page belongs to; the header marks it with aria-current. */
export type NavSection = 'home' | 'work' | 'research' | 'writing' | 'record' | 'about' | 'search' | 'contact' | 'colophon'

export type NavGroup = { section: NavSection; label: string; links: NavLink[] }
export type NavItem = { section: NavSection; label: string; href: string }

export const WORK_LINKS: NavLink[] = [
  { label: 'Flagships', href: '/work' },
  { label: 'Other projects', href: '/collections' },
]

// Experience and Education are sections of /record. Skills live on /about
// until the record gets its own skills section (see the S1 report).
export const RECORD_LINKS: NavLink[] = [
  { label: 'Experience', href: '/record#record-work' },
  { label: 'Education', href: '/record#record-education' },
  { label: 'Skills', href: '/about#skills-title' },
  { label: 'Credentials', href: '/archive' },
  { label: 'CV', href: '/cv' },
]

/**
 * The header's links (Studio II, S2): plain links, as the reference draws
 * them. Research is the laboratory until S3 builds /research.
 */
export const HEADER_NAV: NavItem[] = [
  { section: 'work', label: 'Work', href: '/work' },
  { section: 'research', label: 'Research', href: '/laboratory' },
  { section: 'writing', label: 'Writing', href: '/writing' },
  { section: 'record', label: 'Record', href: '/record' },
  { section: 'about', label: 'About', href: '/about' },
]

/** The mobile menu: the whole map. A group lists its pages under a title; an item is a link. */
export const PRIMARY_NAV: (NavGroup | NavItem)[] = [
  { section: 'work', label: 'Work', links: WORK_LINKS },
  { section: 'research', label: 'Research', href: '/laboratory' },
  { section: 'writing', label: 'Writing', href: '/writing' },
  { section: 'record', label: 'Record', links: RECORD_LINKS },
  { section: 'about', label: 'About', href: '/about' },
]

export const isNavGroup = (entry: NavGroup | NavItem): entry is NavGroup => 'links' in entry

export const SEARCH_HREF = '/ask'
export const CONTACT_HREF = '/correspondence'

/** The page a group's link points at, for marking the current one (anchors ignored). */
export const linkPath = (href: string): string => href.split('#')[0] ?? href
