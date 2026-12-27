// The site's navigation (ADR-0020). The pages are fixed in code, because each
// is a real route; what they are called, whether they sit in the header and
// in which order is the owner's, in the Navigation global. Plain data, shared
// by the header, the menu, the search and the Control Room.

/** The section of the site a page belongs to; the header marks it with aria-current. */
export type NavSection =
  | 'home'
  | 'projects'
  | 'research'
  | 'experience'
  | 'education'
  | 'skills'
  | 'credentials'
  | 'writing'
  | 'about'
  | 'cv'
  | 'search'
  | 'contact'
  | 'colophon'
  | 'exhibits'
  | 'words'
  | 'tours'
  | 'numbers'
  /** A page the owner made himself (ADR-0035). */
  | `own:${string}`

export type NavEntry = {
  key: NavSection
  label: string
  href: string
  /** One line under the label in the menu and in search. */
  note: string
  /** The header entry that is marked while this page is not in the header itself. */
  parent?: NavSection
}

/** Every section a visitor can go to, in the site's own order. New ones go last (they are enum values in the database). */
export const NAV_ENTRIES: readonly NavEntry[] = [
  { key: 'projects', label: 'Projects', href: '/projects', note: 'Two systems I am building, and the library around them.' },
  { key: 'research', label: 'Research', href: '/research', note: 'The questions, the methods, and what I may not claim yet.' },
  { key: 'experience', label: 'Experience', href: '/experience', note: 'Four roles, and everything that ran beside them.' },
  { key: 'education', label: 'Education', href: '/education', note: 'Schools, programmes, and the map from each course to the work.' },
  { key: 'skills', label: 'Skills', href: '/skills', note: 'Each one next to its evidence.', parent: 'education' },
  { key: 'credentials', label: 'Credentials', href: '/credentials', note: 'Certificates, with links to check them at the issuer.', parent: 'education' },
  { key: 'writing', label: 'Writing', href: '/writing', note: 'Essays and engineering notes.' },
  { key: 'about', label: 'About', href: '/about', note: 'Who I am and how I got here.' },
  { key: 'cv', label: 'CV', href: '/cv', note: 'One page to read, print or save as a PDF.', parent: 'experience' },
  { key: 'colophon', label: 'How this site works', href: '/colophon', note: 'The team, the rules and the decisions behind PrinceHQ.', parent: 'about' },
  { key: 'exhibits', label: 'Things to try', href: '/exhibits', note: 'Exhibits you can work yourself, one lesson each.', parent: 'projects' },
  { key: 'words', label: 'In plain words', href: '/words', note: 'The technical words this site uses, explained.', parent: 'projects' },
  { key: 'tours', label: 'Guided tours', href: '/tours', note: 'Short ways through this site, for what you came for.', parent: 'about' },
  { key: 'numbers', label: 'Every number', href: '/numbers', note: 'What each one counts, and the document behind it.', parent: 'about' },
]

/** The header, until the owner arranges it. */
export const DEFAULT_HEADER: readonly NavSection[] = ['projects', 'research', 'experience', 'education', 'writing', 'about', 'cv']

export const SEARCH_HREF = '/search'
export const CONTACT_HREF = '/contact'

export type NavRow = { page: string | null; label: string | null; header: boolean }
export type Navigation = { header: NavEntry[]; more: NavEntry[] }

/**
 * The header and the rest of the menu. The owner's rows come first, in their
 * order and with their names; a page without a row keeps its own name and
 * stays reachable from the menu, so nothing can be lost by a setting.
 * `hidden`: sections with nothing published are linked nowhere.
 */
export function buildNavigation(rows: NavRow[], hidden: readonly NavSection[] = [], own: readonly (NavEntry & { header: boolean })[] = []): Navigation {
  const entryOf = new Map(NAV_ENTRIES.map((entry) => [entry.key as string, entry]))
  const seen = new Set<string>()
  const placed: { entry: NavEntry; header: boolean }[] = []
  for (const row of rows) {
    const entry = row.page ? entryOf.get(row.page) : undefined
    if (!entry || seen.has(entry.key)) continue
    seen.add(entry.key)
    placed.push({ entry: row.label ? { ...entry, label: row.label } : entry, header: row.header })
  }
  for (const entry of NAV_ENTRIES) {
    if (!seen.has(entry.key)) placed.push({ entry, header: rows.length === 0 && DEFAULT_HEADER.includes(entry.key) })
  }
  // His own pages say themselves where they stand, and come after the site's.
  for (const { header, ...entry } of own) placed.push({ entry, header })
  const shown = placed.filter(({ entry }) => !hidden.includes(entry.key))
  return { header: shown.filter(({ header }) => header).map(({ entry }) => entry), more: shown.filter(({ header }) => !header).map(({ entry }) => entry) }
}

/** The header entry to mark for a page of `section`: itself, else its parent, else none. */
export function markedEntry(header: readonly NavEntry[], section: NavSection | null): NavSection | null {
  if (!section) return null
  if (header.some((entry) => entry.key === section)) return section
  const parent = NAV_ENTRIES.find((entry) => entry.key === section)?.parent
  return parent && header.some((entry) => entry.key === parent) ? parent : null
}
