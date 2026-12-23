// The museum's wings (P2-01 section 1). Plain data shared by the Wings global
// (admin) and the public pages: no Payload or Next.js imports.

export type WingKey =
  | 'work'
  | 'archive'
  | 'record'
  | 'writing'
  | 'about'
  | 'colophon'
  | 'correspondence'
  | 'ask'

export type Wing = {
  key: WingKey
  path: string
  /** The wing's name, as the floor plan and the depth ruler show it. */
  name: string
  /** The short label used in the header navigation. */
  nav: string
  /** The label shown when the owner has not written one in the Wings global. */
  defaultLabel: string
  /** What the wing holds, shown on the floor plan when the owner has not written an intro. */
  holds: string
}

export const WINGS: readonly Wing[] = [
  { key: 'work', path: '/projects', name: 'Projects', nav: 'Projects', defaultLabel: 'Projects', holds: 'The flagships, and the library of data, software and AI projects.' },
  { key: 'archive', path: '/archive', name: 'Credentials', nav: 'Archive', defaultLabel: 'Verified at the source', holds: 'Credentials with their issuers, dates and verification links.' },
  { key: 'record', path: '/record', name: 'Record', nav: 'Record', defaultLabel: 'Background', holds: 'Education, experience, credentials and projects.' },
  { key: 'writing', path: '/writing', name: 'Writing', nav: 'Writing', defaultLabel: 'Essays and notes', holds: 'Essays and notes.' },
  { key: 'about', path: '/about', name: 'About', nav: 'About', defaultLabel: 'The engineer', holds: 'Who builds these systems.' },
  { key: 'colophon', path: '/colophon', name: 'Colophon', nav: 'Colophon', defaultLabel: 'How it is built', holds: 'How the site is built: the team, the rules and the decision records.' },
  {
    key: 'correspondence',
    path: '/correspondence',
    name: 'Contact',
    nav: 'Correspondence',
    defaultLabel: 'Write, call or book',
    holds: 'How to get in touch.',
  },
  { key: 'ask', path: '/ask', name: 'Search', nav: 'Ask', defaultLabel: 'Everything published here', holds: 'Search across everything published here.' },
]

export function wing(key: WingKey): Wing {
  const found = WINGS.find((candidate) => candidate.key === key)
  if (!found) throw new Error(`unknown wing: ${key}`)
  return found
}
