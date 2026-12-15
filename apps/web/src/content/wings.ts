// The museum's wings (P2-01 section 1). Plain data shared by the Wings global
// (admin) and the public pages: no Payload or Next.js imports.

export type WingKey =
  | 'work'
  | 'collections'
  | 'laboratory'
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
  /** P2-04: the wing's mark in the section, "Wing A" to "Desk J". */
  mark: string
  /** P2-04: metres below the Atrium, for the depth gauge. Null for the rooms, which sit beside the Atrium. */
  depth: number | null
}

export const WINGS: readonly Wing[] = [
  { key: 'work', path: '/work', name: 'Flagship galleries', nav: 'Work', defaultLabel: 'Wing A · Flagships', holds: 'The flagship projects, each a full exhibit.', mark: 'Wing A', depth: 8 },
  { key: 'collections', path: '/collections', name: 'Collections', nav: 'Collections', defaultLabel: 'Wing B · Cabinets', holds: 'Further projects, filed by discipline and status.', mark: 'Wing B', depth: 16 },
  { key: 'laboratory', path: '/laboratory', name: 'Laboratory', nav: 'Laboratory', defaultLabel: 'Wing C · Experiments', holds: 'Concepts and experiments: ideas, trials and paused work.', mark: 'Wing C', depth: 24 },
  { key: 'archive', path: '/archive', name: 'Archive of credentials', nav: 'Archive', defaultLabel: 'Wing D · Credentials', holds: 'Credentials with their issuers, dates and verification links.', mark: 'Wing D', depth: 32 },
  // ADR-0013: a record of background, by kind, not a timeline.
  { key: 'record', path: '/record', name: 'The Record', nav: 'Record', defaultLabel: 'Wing E · Background', holds: 'Formation, practice, credentials and works: a record of background.', mark: 'Wing E', depth: 40 },
  { key: 'writing', path: '/writing', name: 'Writing', nav: 'Writing', defaultLabel: 'Wing F · Essays and notes', holds: 'Essays and notes.', mark: 'Wing F', depth: 48 },
  { key: 'about', path: '/about', name: 'The Maker', nav: 'About', defaultLabel: 'Room G · The maker', holds: 'Who keeps this museum.', mark: 'Room G', depth: null },
  { key: 'colophon', path: '/colophon', name: 'Colophon', nav: 'Colophon', defaultLabel: 'Room H · How it is built', holds: 'How the site is built: the team, the rules and the decision records.', mark: 'Room H', depth: null },
  {
    key: 'correspondence',
    path: '/correspondence',
    name: 'Correspondence',
    nav: 'Correspondence',
    defaultLabel: 'Desk I · Correspondence',
    holds: 'How to get in touch.',
    mark: 'Desk I',
    depth: null,
  },
  { key: 'ask', path: '/ask', name: 'Ask the record', nav: 'Ask', defaultLabel: 'Desk J · Search', holds: 'Search across everything published here.', mark: 'Desk J', depth: null },
]

/** "−08 m"; the Atrium is "−00 m". The minus sign is U+2212, as on the drawings. */
export function depthLabel(depth: number): string {
  return `−${String(depth).padStart(2, '0')} m`
}

/** The wings drawn as strata in the Atrium's section, top to bottom. */
export const STRATA_WINGS = ['work', 'collections', 'laboratory', 'archive', 'record', 'writing'] as const satisfies readonly WingKey[]

/** The rooms beside the Atrium: the bottom row of the section. */
export const ROOM_WINGS = ['about', 'colophon', 'correspondence', 'ask'] as const satisfies readonly WingKey[]

/** Wings in the header navigation. The rest are linked from the footer and the floor plan. */
export const HEADER_WINGS: readonly WingKey[] = ['work', 'collections', 'laboratory', 'archive', 'record', 'writing', 'ask']

/** Wings linked from the footer. */
export const FOOTER_WINGS: readonly WingKey[] = ['about', 'colophon', 'correspondence']

export function wing(key: WingKey): Wing {
  const found = WINGS.find((candidate) => candidate.key === key)
  if (!found) throw new Error(`unknown wing: ${key}`)
  return found
}
