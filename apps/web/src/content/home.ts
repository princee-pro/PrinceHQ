// The homepage's fixed vocabularies (S1 section 4, DESIGN.md §9): sections,
// internal targets, motion levels, effects, scrims and project identities.
// Plain data shared by the `home` global (admin), the public-data module and
// the pages: no Payload or Next.js imports.

import type { Option } from './options'

// ADR-0050: who he is, what he builds, what he found out, and the record, in the order a visitor asks for them.
export const HOME_SECTIONS = [
  { value: 'hero', label: 'The introduction' },
  { value: 'bench', label: 'Selected projects' },
  { value: 'research', label: 'Research' },
  { value: 'capabilities', label: 'Technical capabilities' },
  { value: 'record', label: 'Experience' },
  { value: 'credentials', label: 'Education and credentials' },
  { value: 'recent', label: 'Recent work' },
  { value: 'contact', label: 'Contact' },
] as const satisfies readonly Option[]

export type HomeSection = (typeof HOME_SECTIONS)[number]['value']

/** The page's order when the owner has not chosen one: every section, shown. */
export const DEFAULT_SECTIONS: readonly HomeSection[] = HOME_SECTIONS.map((section) => section.value)

/**
 * Sections of earlier designs. They stay in the field's options, so rows already stored
 * remain valid and no schema change deletes data, but the admin no longer
 * offers them. A stored row reads as its successors.
 */
export const RETIRED_SECTIONS = [
  { value: 'desk', label: 'On my desk now (retired)', successors: [] },
  { value: 'focus', label: 'Focus strip (retired)', successors: [] },
  { value: 'flagships', label: 'Flagship showcases (retired: Selected projects)', successors: ['bench'] },
  { value: 'feature', label: 'Featured entry (retired: Selected projects)', successors: ['bench'] },
  { value: 'sides', label: 'Two sides (retired)', successors: [] },
  { value: 'axiis', label: 'AXIIS (retired: Selected projects)', successors: ['bench'] },
  { value: 'fxil', label: 'FX Intelligence Lab (retired: Selected projects)', successors: ['bench'] },
  { value: 'method', label: 'How I work (retired: it is on How this site works)', successors: [] },
  { value: 'tours', label: 'What brings you here (retired: Guided tours)', successors: [] },
] as const satisfies readonly (Option & { successors: readonly HomeSection[] })[]

/**
 * The select's options, which are also the database enum's values. The S1
 * values keep their stored order and the new ones follow, so the schema
 * change only adds enum values and never rebuilds the type.
 */
const S1_ORDER = ['hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact'] as const
const ALL_SECTIONS: readonly Option[] = [...HOME_SECTIONS, ...RETIRED_SECTIONS]
/** Added by S2, in the order they came. */
const S2_ORDER = ['desk', 'axiis', 'fxil', 'bench', 'method'] as const
/** Sections made after S2, in the order they came. */
const LATER = ['tours', 'sides', 'research', 'recent'] as const
export const SECTION_OPTIONS: Option[] = [
  ...S1_ORDER,
  ...S2_ORDER,
  ...LATER,
].flatMap((value) => ALL_SECTIONS.filter((section) => section.value === value).map(({ label }) => ({ value, label })))

/** The Studio II sections a stored value stands for: itself, a retired value's successors, or none. */
export function sectionsFor(value: unknown): HomeSection[] {
  if (isHomeSection(value)) return [value]
  return [...(RETIRED_SECTIONS.find((section) => section.value === value)?.successors ?? [])]
}

export const isRetiredSection = (value: unknown): boolean => RETIRED_SECTIONS.some((section) => section.value === value)

/**
 * The internal routes an action or a focus item may point at. A fixed list,
 * so a stored value can never become an arbitrary or external link.
 */
export const HOME_TARGETS = [
  { value: 'work', label: 'Projects (/projects)', path: '/projects' },
  // Two older targets. Stored values stay valid and lead to the same page.
  { value: 'collections', label: 'Projects: the library (/projects#kinds-title)', path: '/projects#kinds-title' },
  { value: 'laboratory', label: 'Projects: design studies', path: '/projects#proposed' },
  { value: 'research', label: 'Research (/research)', path: '/research' },
  { value: 'writing', label: 'Writing (/writing)', path: '/writing' },
  { value: 'record', label: 'Record (/experience)', path: '/experience' },
  { value: 'record-experience', label: 'Record: experience (/experience#roles)', path: '/experience#roles' },
  { value: 'record-education', label: 'Education (/education)', path: '/education' },
  { value: 'archive', label: 'Credentials (/credentials)', path: '/credentials' },
  { value: 'cv', label: 'CV (/cv)', path: '/cv' },
  { value: 'about', label: 'About (/about)', path: '/about' },
  { value: 'correspondence', label: 'Contact (/contact)', path: '/contact' },
  { value: 'ask', label: 'Search (/search)', path: '/search' },
  { value: 'colophon', label: 'Colophon (/colophon)', path: '/colophon' },
] as const

export type HomeTarget = (typeof HOME_TARGETS)[number]['value']

export const HOME_TARGET_OPTIONS: Option[] = HOME_TARGETS.map(({ value, label }) => ({ value, label }))

/** The path of a stored target, or null for anything not on the list. */
export function targetPath(value: unknown): string | null {
  return HOME_TARGETS.find((target) => target.value === value)?.path ?? null
}

export const DEFAULT_ACTIONS = {
  primary: { label: 'See the systems', target: 'work' },
  secondary: { label: 'Read my record', target: 'record' },
} as const satisfies Record<string, { label: string; target: HomeTarget }>

/**
 * "How I work": the reference's owner-approved copy (ADR-0017), offered as
 * the field's default in the Control Room. The page reads only what is
 * published; it never falls back to this.
 */
export const DEFAULT_METHOD = {
  heading: 'One engineer, a team of AI agents, and rules that keep them honest.',
  lede: 'I set the direction and the architecture; AI agents design, build and verify under written rules. No agent ever approves its own work, and nothing reaches the main line without my merge.',
  steps: [
    { title: 'Direction', detail: 'I decide what gets built and why.' },
    { title: 'Brief', detail: 'An architect agent turns it into a task with tests.' },
    { title: 'Build', detail: 'An implementer works on its own branch.' },
    { title: 'Verify', detail: 'A different agent checks it. Never the author.' },
    { title: 'Merge', detail: 'I merge, and the record stays public.' },
  ],
} as const

/**
 * The flagship bands and the PrinceHQ row (S2): each finds its project by
 * this slug, or else by the exhibit the project shows (its identity).
 */
export const BAND_SLUGS = { axiis: 'axiis', fxil: 'fxil', princehq: 'princehq' } as const

// Motion (DESIGN.md §5.3). `calm` keeps reveals and transitions only.
export const MOTION_LEVELS = [
  { value: 'full', label: 'Full: every enabled effect' },
  { value: 'calm', label: 'Calm: reveals and transitions only' },
  { value: 'off', label: 'Off: no motion' },
] as const satisfies readonly Option[]

export type MotionLevel = (typeof MOTION_LEVELS)[number]['value']
export const DEFAULT_MOTION_LEVEL: MotionLevel = 'calm'

export const EFFECTS = [
  { value: 'magnetic', label: 'Magnetic pull on the primary actions' },
  { value: 'spotlight', label: 'Cursor spotlight on the hero and flagship panels' },
  { value: 'tilt', label: 'Tilt of the flagship artwork' },
  { value: 'cursor', label: 'Custom cursor ring (fine pointers only)' },
  { value: 'drift', label: 'Slow drift of the hero background' },
  { value: 'reveal', label: 'Scroll reveal of sections' },
] as const satisfies readonly Option[]


export const SCRIMS = [
  { value: 'soft', label: 'Soft' },
  { value: 'standard', label: 'Standard' },
  { value: 'strong', label: 'Strong' },
] as const satisfies readonly Option[]

export type Scrim = (typeof SCRIMS)[number]['value']
export const DEFAULT_SCRIM: Scrim = 'strong'

export const isHomeSection = (value: unknown): value is HomeSection => HOME_SECTIONS.some((section) => section.value === value)
export const isMotionLevel = (value: unknown): value is MotionLevel => MOTION_LEVELS.some((level) => level.value === value)
export const isScrim = (value: unknown): value is Scrim => SCRIMS.some((scrim) => scrim.value === value)

/** A focal point in percent, clamped to 0–100 and rounded to the CSS steps of 5. */
export function focusStep(value: unknown): number {
  const number = typeof value === 'number' && Number.isFinite(value) ? value : 50
  return Math.min(100, Math.max(0, Math.round(number / 5) * 5))
}

// Project identities (DESIGN.md §2.4). A project takes the identity of the
// exhibit it shows: its colours stay inside its own showcase.
export type Identity = 'axiis' | 'fxil' | 'princehq' | 'site'

export function identityOf(exhibitKey: string | null): Identity {
  if (!exhibitKey) return 'site'
  if (exhibitKey.startsWith('axiis-')) return 'axiis'
  if (exhibitKey.startsWith('fxil-')) return 'fxil'
  if (exhibitKey.startsWith('princehq-')) return 'princehq'
  return 'site'
}

/** The exhibits made to stand as a showcase's visual (S1 section 7). */
const SHOWCASE_EXHIBITS: readonly string[] = ['diagram-axiis-system', 'diagram-fxil-split']

/**
 * The exhibit a showcase shows: the first of the project's exhibits, in the
 * owner's block order, that is made to be a showcase; else its first exhibit.
 */
export function showcaseExhibit(keys: readonly string[]): string | null {
  return keys.find((key) => SHOWCASE_EXHIBITS.includes(key)) ?? keys[0] ?? null
}

type BandCandidate = { slug: string; exhibits: readonly string[] }

/**
 * The project a homepage band (or the PrinceHQ bench row) shows: the one with
 * the band's slug, else the first, in the owner's order, whose showcase
 * exhibit belongs to the band's identity.
 */
export function bandProject<T extends BandCandidate>(projects: readonly T[], band: keyof typeof BAND_SLUGS): T | null {
  return (
    projects.find((project) => project.slug === BAND_SLUGS[band]) ??
    projects.find((project) => identityOf(showcaseExhibit(project.exhibits)) === band) ??
    null
  )
}
