// The site's navigation (S1 section 2). Fixed in code: every link is a real
// route or a real anchor on a real page. Plain data, shared by the header,
// the mobile menu and the footer.

export type NavLink = { label: string; href: string }

/** The section of the site a page belongs to; the header marks it with aria-current. */
export type NavSection = 'home' | 'work' | 'writing' | 'record' | 'about' | 'search' | 'contact' | 'colophon'

export type NavGroup = { section: NavSection; label: string; links: NavLink[] }
export type NavItem = { section: NavSection; label: string; href: string }

export const WORK_LINKS: NavLink[] = [
  { label: 'Flagships', href: '/work' },
  { label: 'Other projects', href: '/collections' },
  { label: 'Lab', href: '/laboratory' },
]

// Experience and Education are sections of /record. Skills live on /about
// until S2 gives the record its own skills section (see the S1 report).
export const RECORD_LINKS: NavLink[] = [
  { label: 'Experience', href: '/record#record-work' },
  { label: 'Education', href: '/record#record-education' },
  { label: 'Skills', href: '/about#skills-title' },
  { label: 'Credentials', href: '/archive' },
  { label: 'CV', href: '/cv' },
]

/** The header, in order. A group opens a menu; an item is a link. */
export const PRIMARY_NAV: (NavGroup | NavItem)[] = [
  { section: 'work', label: 'Work', links: WORK_LINKS },
  { section: 'writing', label: 'Writing', href: '/writing' },
  { section: 'record', label: 'Record', links: RECORD_LINKS },
  { section: 'about', label: 'About', href: '/about' },
]

export const isNavGroup = (entry: NavGroup | NavItem): entry is NavGroup => 'links' in entry

export const SEARCH_HREF = '/ask'
export const CONTACT_HREF = '/correspondence'

/** The page a group's link points at, for marking the current one (anchors ignored). */
export const linkPath = (href: string): string => href.split('#')[0] ?? href

/** The footer's columns. */
export const FOOTER_NAV: { title: string; links: NavLink[] }[] = [
  { title: 'Work', links: WORK_LINKS },
  { title: 'Record', links: RECORD_LINKS.filter((link) => link.label !== 'Skills') },
  {
    title: 'Site',
    links: [
      { label: 'Writing', href: '/writing' },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: CONTACT_HREF },
      { label: 'Search', href: SEARCH_HREF },
      { label: 'Colophon', href: '/colophon' },
    ],
  },
]
