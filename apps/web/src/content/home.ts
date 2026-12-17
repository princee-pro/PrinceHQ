// The homepage's fixed vocabularies (S1 section 4, DESIGN.md §9): sections,
// internal targets, motion levels, effects, scrims and project identities.
// Plain data shared by the `home` global (admin), the public-data module and
// the pages: no Payload or Next.js imports.

import type { Option } from './options'

export const HOME_SECTIONS = [
  { value: 'hero', label: 'Hero' },
  { value: 'focus', label: 'Focus strip' },
  { value: 'flagships', label: 'Flagship showcases' },
  { value: 'feature', label: 'Featured entry (PrinceHQ)' },
  { value: 'capabilities', label: 'Capabilities' },
  { value: 'record', label: 'Record preview' },
  { value: 'credentials', label: 'Credentials preview' },
  { value: 'contact', label: 'Contact' },
] as const satisfies readonly Option[]

export type HomeSection = (typeof HOME_SECTIONS)[number]['value']

/** The page's order when the owner has not chosen one: every section, shown. */
export const DEFAULT_SECTIONS: readonly HomeSection[] = HOME_SECTIONS.map((section) => section.value)

/**
 * The internal routes an action or a focus item may point at. A fixed list,
 * so a stored value can never become an arbitrary or external link.
 */
export const HOME_TARGETS = [
  { value: 'work', label: 'Work: flagships (/work)', path: '/work' },
  { value: 'collections', label: 'Work: other projects (/collections)', path: '/collections' },
  { value: 'laboratory', label: 'Work: lab (/laboratory)', path: '/laboratory' },
  { value: 'writing', label: 'Writing (/writing)', path: '/writing' },
  { value: 'record', label: 'Record (/record)', path: '/record' },
  { value: 'record-experience', label: 'Record: experience (/record#record-work)', path: '/record#record-work' },
  { value: 'record-education', label: 'Record: education (/record#record-education)', path: '/record#record-education' },
  { value: 'archive', label: 'Credentials (/archive)', path: '/archive' },
  { value: 'cv', label: 'CV (/cv)', path: '/cv' },
  { value: 'about', label: 'About (/about)', path: '/about' },
  { value: 'correspondence', label: 'Contact (/correspondence)', path: '/correspondence' },
  { value: 'ask', label: 'Search (/ask)', path: '/ask' },
  { value: 'colophon', label: 'Colophon (/colophon)', path: '/colophon' },
] as const

export type HomeTarget = (typeof HOME_TARGETS)[number]['value']

export const HOME_TARGET_OPTIONS: Option[] = HOME_TARGETS.map(({ value, label }) => ({ value, label }))

/** The path of a stored target, or null for anything not on the list. */
export function targetPath(value: unknown): string | null {
  return HOME_TARGETS.find((target) => target.value === value)?.path ?? null
}

export const DEFAULT_ACTIONS = {
  primary: { label: 'Explore the work', target: 'work' },
  secondary: { label: 'Read the record', target: 'record' },
} as const satisfies Record<string, { label: string; target: HomeTarget }>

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

export type Effect = (typeof EFFECTS)[number]['value']
export const ALL_EFFECTS: readonly Effect[] = EFFECTS.map((effect) => effect.value)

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
const SHOWCASE_EXHIBITS: readonly string[] = ['axiis-architecture', 'fxil-pipeline', 'princehq-ledger']

/**
 * The exhibit a showcase shows: the first of the project's exhibits, in the
 * owner's block order, that is made to be a showcase; else its first exhibit.
 */
export function showcaseExhibit(keys: readonly string[]): string | null {
  return keys.find((key) => SHOWCASE_EXHIBITS.includes(key)) ?? keys[0] ?? null
}
