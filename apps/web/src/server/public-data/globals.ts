import 'server-only'

import {
  ALL_EFFECTS,
  DEFAULT_ACTIONS,
  DEFAULT_MOTION_LEVEL,
  DEFAULT_SCRIM,
  DEFAULT_SECTIONS,
  type Effect,
  focusStep,
  type HomeSection,
  isMotionLevel,
  isScrim,
  type MotionLevel,
  type Scrim,
  sectionsFor,
  targetPath,
} from '@/content/home'
import type { NavRow } from '@/content/navigation'
import { readShares, type Share } from '@/content/shares'
import type { WingKey } from '@/content/wings'
import type { About } from '@/payload-types'

import { type PublicBlock, toPublicBlocks } from './blocks'
import { type PublicRecord, publicRelations } from './eligibility'
import { findPublishedGlobal } from './global-read'
import { remembered } from './remembered'
import {
  httpUrl,
  IMAGE_SELECT,
  number,
  PROJECT_REF_SELECT,
  type PublicImage,
  type PublicRef,
  text,
  textList,
  toImage,
  toRef,
} from './values'

// Globals: drafts, no visibility. Anonymous reads return the published
// version only; an unpublished global reads as null (global-read.ts).

export type PublicProfile = {
  name: string
  /** S2: the role line of the homepage hero. */
  title: string | null
  positioningLine: string | null
  nowLine: string | null
  location: string | null
  /** The paragraph under the name on the CV. */
  cvSummary: string | null
}

export async function getProfile(): Promise<PublicProfile | null> {
  const doc = await findPublishedGlobal('profile', { name: true, title: true, positioningLine: true, nowLine: true, location: true, cvSummary: true })
  if (!doc) return null
  return {
    name: String(doc.name),
    title: text(doc.title),
    positioningLine: text(doc.positioningLine),
    nowLine: text(doc.nowLine),
    location: text(doc.location),
    cvSummary: text(doc.cvSummary),
  }
}

export type PublicSiteSettings = {
  siteName: string
  ownerName: string | null
  description: string | null
  footerNote: string | null
}

export async function getSiteSettings(): Promise<PublicSiteSettings | null> {
  const doc = await findPublishedGlobal('site-settings', {
    siteName: true,
    ownerName: true,
    description: true,
    footerNote: true,
  })
  if (!doc) return null
  return {
    siteName: String(doc.siteName),
    ownerName: text(doc.ownerName),
    description: text(doc.description),
    footerNote: text(doc.footerNote),
  }
}

/** Other words for the link of a page, by its address (ADR-0045). */
export const getShares = (): Promise<Map<string, Share>> =>
  remembered('shares', async () => {
    const doc = await findPublishedGlobal('site-settings', { shares: true })
    return new Map(readShares(doc?.shares).map((share) => [share.address, share]))
  })

/** Whose site this is, as he signs his work. */
export async function getAuthor(): Promise<string | null> {
  const [settings, profile] = await Promise.all([getSiteSettings(), getProfile()])
  return settings?.ownerName ?? profile?.name ?? null
}

export type PublicWingText = { label: string | null; /** The sentence at the top, where a page has one. */ heading: string | null; intro: string | null; drawing: boolean }
export type PublicWings = Record<WingKey | 'atrium', PublicWingText> & {
  team: { member: string; responsibility: string }[]
  governance: string[]
  /** The rules of the research page. */
  researchRules: { rule: string; why: string | null }[]
  /** “In the order I met them” on the skills page: the owner's switch (ADR-0036). */
  showFirstMet: boolean
}

const WING_KEYS: (WingKey | 'atrium')[] = [
  'atrium',
  'work',
  'archive',
  'record',
  'writing',
  'about',
  'colophon',
  'correspondence',
  'ask',
  'research',
  'education',
  'skills',
]

/** Wing intros and labels. Missing values are null; the pages fall back to defaults. */
export async function getWings(): Promise<PublicWings> {
  const doc = await findPublishedGlobal('wings', Object.fromEntries(WING_KEYS.map((key) => [key, true])))
  const group = (key: string): PublicRecord =>
    doc && typeof doc[key] === 'object' && doc[key] !== null ? (doc[key] as PublicRecord) : {}
  const wings = Object.fromEntries(
    WING_KEYS.map((key) => [key, { label: text(group(key).label), heading: text(group(key).heading), intro: text(group(key).intro), drawing: group(key).hideDrawing !== true }]),
  ) as Record<WingKey | 'atrium', PublicWingText>
  const colophon = group('colophon')
  const team = Array.isArray(colophon.team)
    ? colophon.team.flatMap((row: PublicRecord) => {
        const member = text(row?.member)
        const responsibility = text(row?.responsibility)
        return member && responsibility ? [{ member, responsibility }] : []
      })
    : []
  const rules = group('research').rules
  const researchRules = Array.isArray(rules)
    ? rules.flatMap((row: PublicRecord) => {
        const rule = text(row?.rule)
        return rule ? [{ rule, why: text(row.why) }] : []
      })
    : []
  return { ...wings, team, governance: textList(colophon.governance, 'rule'), researchRules, showFirstMet: group('skills').showFirstMet === true }
}

// The Navigation global (ADR-0020): names and order of the pages, and what the search knows.
export type PublicNavigation = { items: NavRow[]; suggestions: string[]; synonyms: { said: string; means: string }[] }

export async function getNavigation(): Promise<PublicNavigation> {
  const doc = await findPublishedGlobal('navigation', { items: true, suggestions: true, synonyms: true })
  const rows = (value: unknown): PublicRecord[] => (Array.isArray(value) ? (value as PublicRecord[]) : [])
  return {
    items: rows(doc?.items).map((row) => ({ page: text(row?.page), label: text(row?.label), header: row?.header !== false })),
    suggestions: textList(doc?.suggestions, 'text'),
    synonyms: rows(doc?.synonyms).flatMap((row) => {
      const said = text(row?.said)
      const means = text(row?.means)
      return said && means ? [{ said, means }] : []
    }),
  }
}

// The public part of the Contact global. publicEmail and whatsappNumber are
// deliberately absent from this select (P2-01 section 10): they are read only
// behind the POST routes, in src/server/correspondence/channels.ts.
export type PublicContact = {
  /** Whether the owner offers each private channel. The values themselves never come through here. */
  channels: { email: boolean; whatsapp: boolean }
  bookingUrl: string | null
  bookingLabel: string | null
  timezoneLabel: string | null
  /** Empty unless the owner turned "show open to" on. */
  openTo: string[]
}

export async function getContactPublic(): Promise<PublicContact> {
  const doc = await findPublishedGlobal('contact', {
    bookingUrl: true,
    bookingLabel: true,
    timezoneLabel: true,
    openTo: true,
    showOpenTo: true,
    showBooking: true,
    showEmail: true,
    showWhatsapp: true,
  })
  return {
    channels: { email: doc?.showEmail === true, whatsapp: doc?.showWhatsapp === true },
    // Off until the owner turns it on (ADR-0018 decision 8).
    bookingUrl: doc?.showBooking === true ? httpUrl(doc.bookingUrl) : null,
    bookingLabel: text(doc?.bookingLabel),
    timezoneLabel: text(doc?.timezoneLabel),
    openTo: doc?.showOpenTo === true ? textList(doc.openTo, 'line') : [],
  }
}

export type ProfilePlacement = 'header' | 'footer' | 'contact'
export type PublicProfileLink = { network: string; url: string; placements: ProfilePlacement[] }

/** Profile links, in order. An entry without a valid URL never renders. */
export async function getProfiles(): Promise<PublicProfileLink[]> {
  const doc = await findPublishedGlobal('profiles', { entries: true })
  if (!doc || !Array.isArray(doc.entries)) return []
  return (doc.entries as PublicRecord[])
    .map((row, index) => ({ row, index, order: number(row?.order) ?? 0 }))
    .sort((a, b) => a.order - b.order || a.index - b.index)
    .flatMap(({ row }) => {
      const network = text(row?.network)
      const url = httpUrl(row?.url)
      const placements = Array.isArray(row?.placements)
        ? (row.placements as unknown[]).filter((placement): placement is ProfilePlacement =>
            placement === 'header' || placement === 'footer' || placement === 'contact',
          )
        : []
      return network && url ? [{ network, url, placements }] : []
    })
}

export type PublicAbout = {
  portrait: PublicImage | null
  blocks: PublicBlock[]
  location: string | null
  languages: { language: string; level: NonNullable<About['languages']>[number]['level'] }[]
  interests: string[]
}

export async function getAbout(): Promise<PublicAbout | null> {
  const doc = await findPublishedGlobal(
    'about',
    { portrait: true, blocks: true, location: true, languages: true, interests: true },
    1,
    { media: IMAGE_SELECT },
  )
  if (!doc) return null
  const languages = Array.isArray(doc.languages)
    ? (doc.languages as PublicRecord[]).flatMap((row) => {
        const language = text(row?.language)
        const level = text(row?.level)
        return language && level ? [{ language, level: level as PublicAbout['languages'][number]['level'] }] : []
      })
    : []
  return {
    portrait: toImage(doc.portrait),
    blocks: toPublicBlocks(doc.blocks),
    location: text(doc.location),
    languages,
    interests: textList(doc.interests, 'interest'),
  }
}

// ---------------------------------------------------------------------------
// The homepage (S1 section 4, Studio II in S2). Every field is typed; a
// target becomes a path only through the fixed list in src/content/home.ts.
// The S1 fields that Studio II no longer shows (description, focusItems)
// stay in the schema but are not read.

export type PublicAction = { label: string; href: string }
export type PublicPortrait = PublicImage & {
  /** Percent, in steps of 5. */
  focusX: number
  focusY: number
  scrim: Scrim
  /** The same picture drawn in lines, for the other side of the seam. */
  drawing: PublicImage | null
}
export type PublicMotion = {
  level: MotionLevel
  /** The effects that may run at this level: none at "off", only the reveal at "calm". */
  effects: Effect[]
}
export type PublicMethodStep = { title: string; detail: string | null }
export type PublicHome = {
  /** The hero's paragraph: the lede, else the S1 positioning line. */
  heroLede: string | null
  positioning: string | null
  primaryAction: PublicAction | null
  secondaryAction: PublicAction | null
  /** Only while the owner shows it, and only for a public image. */
  portrait: PublicPortrait | null
  /** Eligible projects in the owner's order; empty means "the flagship tier". */
  featuredProjects: PublicRef[]
  bench: { heading: string | null; lede: string | null }
  /** Null while it has no heading: the section is then left out. */
  method: { heading: string; lede: string | null; steps: PublicMethodStep[] } | null
  /** Null while it has no heading: the section is then left out. */
  sides: { heading: string; lede: string | null } | null
  recordHeading: string | null
  recordNote: string | null
  contactHeading: string | null
  /** The visible sections, in order. */
  sections: HomeSection[]
  motion: PublicMotion
}

const HOME_SELECT = {
  heroLede: true,
  positioning: true,
  primaryAction: true,
  secondaryAction: true,
  portrait: true,
  portraitDrawing: true,
  portraitFocusX: true,
  portraitFocusY: true,
  showPortrait: true,
  scrim: true,
  featuredProjects: true,
  bench: true,
  method: true,
  sides: true,
  recordHeading: true,
  recordNote: true,
  contactHeading: true,
  sections: true,
  motionLevel: true,
  effects: true,
} as const

function motionOf(level: MotionLevel, switches: PublicRecord | null): PublicMotion {
  const enabled = ALL_EFFECTS.filter((effect) => switches?.[effect] !== false)
  if (level === 'off') return { level, effects: [] }
  if (level === 'calm') return { level, effects: enabled.filter((effect) => effect === 'reveal') }
  return { level, effects: enabled }
}

/** The homepage as the visitor sees it before the owner has published the global: no owner copy. */
export const DEFAULT_HOME: PublicHome = {
  heroLede: null,
  positioning: null,
  primaryAction: { label: DEFAULT_ACTIONS.primary.label, href: targetPath(DEFAULT_ACTIONS.primary.target) ?? '/projects' },
  secondaryAction: { label: DEFAULT_ACTIONS.secondary.label, href: targetPath(DEFAULT_ACTIONS.secondary.target) ?? '/experience' },
  portrait: null,
  featuredProjects: [],
  bench: { heading: null, lede: null },
  method: null,
  sides: null,
  recordHeading: null,
  recordNote: null,
  contactHeading: null,
  sections: [...DEFAULT_SECTIONS],
  motion: motionOf(DEFAULT_MOTION_LEVEL, null),
}

const groupOf = (value: unknown): PublicRecord => (typeof value === 'object' && value !== null ? (value as PublicRecord) : {})

function toAction(value: unknown): PublicAction | null {
  const group = groupOf(value)
  const label = text(group.label)
  const href = targetPath(group.target)
  return label && href ? { label, href } : null
}

function toPortrait(doc: PublicRecord): PublicPortrait | null {
  if (doc.showPortrait !== true) return null
  const image = toImage(doc.portrait)
  if (!image) return null
  return {
    ...image,
    focusX: focusStep(doc.portraitFocusX),
    focusY: focusStep(doc.portraitFocusY),
    scrim: isScrim(doc.scrim) ? doc.scrim : DEFAULT_SCRIM,
    drawing: toImage(doc.portraitDrawing),
  }
}

/** The visible sections once each, in order. A retired S1 row reads as its successors. */
function toSections(value: unknown): HomeSection[] {
  if (!Array.isArray(value) || value.length === 0) return [...DEFAULT_SECTIONS]
  const seen = new Set<HomeSection>()
  for (const row of value as PublicRecord[]) {
    if (row?.visible === false) continue
    for (const section of sectionsFor(row?.section)) seen.add(section)
  }
  return [...seen]
}

function toMethod(value: unknown): PublicHome['method'] {
  const group = groupOf(value)
  const heading = text(group.heading)
  if (!heading) return null
  const steps = Array.isArray(group.steps)
    ? (group.steps as PublicRecord[]).flatMap((row) => {
        const title = text(row?.title)
        return title ? [{ title, detail: text(row.detail) }] : []
      })
    : []
  return { heading, lede: text(group.lede), steps }
}

/** The published homepage settings, or the defaults while there are none. */
export async function getHome(): Promise<PublicHome> {
  const doc = await findPublishedGlobal('home', HOME_SELECT, 1, { media: IMAGE_SELECT, projects: PROJECT_REF_SELECT })
  if (!doc) return DEFAULT_HOME
  const bench = groupOf(doc.bench)
  const sides = groupOf(doc.sides)
  const sidesHeading = text(sides.heading)
  return {
    heroLede: text(doc.heroLede),
    positioning: text(doc.positioning),
    primaryAction: toAction(doc.primaryAction),
    secondaryAction: toAction(doc.secondaryAction),
    portrait: toPortrait(doc),
    featuredProjects: publicRelations(doc.featuredProjects).map(toRef),
    bench: { heading: text(bench.heading), lede: text(bench.lede) },
    method: toMethod(doc.method),
    sides: sidesHeading ? { heading: sidesHeading, lede: text(sides.lede) } : null,
    recordHeading: text(doc.recordHeading),
    recordNote: text(doc.recordNote),
    contactHeading: text(doc.contactHeading),
    sections: toSections(doc.sections),
    motion: motionOf(
      isMotionLevel(doc.motionLevel) ? doc.motionLevel : DEFAULT_MOTION_LEVEL,
      typeof doc.effects === 'object' && doc.effects !== null ? (doc.effects as PublicRecord) : null,
    ),
  }
}
