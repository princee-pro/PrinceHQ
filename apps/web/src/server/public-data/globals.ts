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
  isHomeSection,
  isMotionLevel,
  isScrim,
  type MotionLevel,
  type Scrim,
  targetPath,
} from '@/content/home'
import { HERO_SIZES, type MediaVariant, mediaPath, SERVABLE_TYPES } from '@/content/media'
import type { WingKey } from '@/content/wings'
import type { About } from '@/payload-types'

import { type PublicBlock, toPublicBlocks } from './blocks'
import { type PublicRecord, publicRelation, publicRelations } from './eligibility'
import { findPublishedGlobal } from './global-read'
import { httpUrl, number, PROJECT_REF_SELECT, type PublicMedia, type PublicRef, text, textList, toMedia, toRef } from './values'

// Globals: drafts, no visibility. Anonymous reads return the published
// version only; an unpublished global reads as null (global-read.ts).

export type PublicProfile = {
  name: string
  positioningLine: string | null
  nowLine: string | null
  location: string | null
}

export async function getProfile(): Promise<PublicProfile | null> {
  const doc = await findPublishedGlobal('profile', { name: true, positioningLine: true, nowLine: true, location: true })
  if (!doc) return null
  return {
    name: String(doc.name),
    positioningLine: text(doc.positioningLine),
    nowLine: text(doc.nowLine),
    location: text(doc.location),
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

export type PublicWingText = { label: string | null; intro: string | null }
export type PublicWings = Record<WingKey | 'atrium', PublicWingText> & {
  team: { member: string; responsibility: string }[]
  governance: string[]
}

const WING_KEYS: (WingKey | 'atrium')[] = [
  'atrium',
  'work',
  'collections',
  'laboratory',
  'archive',
  'record',
  'writing',
  'about',
  'colophon',
  'correspondence',
  'ask',
]

/** Wing intros and labels. Missing values are null; the pages fall back to defaults. */
export async function getWings(): Promise<PublicWings> {
  const doc = await findPublishedGlobal('wings', Object.fromEntries(WING_KEYS.map((key) => [key, true])))
  const group = (key: string): PublicRecord =>
    doc && typeof doc[key] === 'object' && doc[key] !== null ? (doc[key] as PublicRecord) : {}
  const wings = Object.fromEntries(
    WING_KEYS.map((key) => [key, { label: text(group(key).label), intro: text(group(key).intro) }]),
  ) as Record<WingKey | 'atrium', PublicWingText>
  const colophon = group('colophon')
  const team = Array.isArray(colophon.team)
    ? colophon.team.flatMap((row: PublicRecord) => {
        const member = text(row?.member)
        const responsibility = text(row?.responsibility)
        return member && responsibility ? [{ member, responsibility }] : []
      })
    : []
  return { ...wings, team, governance: textList(colophon.governance, 'rule') }
}

// The public part of the Contact global. publicEmail and whatsappNumber are
// deliberately absent from this select (P2-01 section 10): they are read only
// behind the POST routes, in src/server/correspondence/channels.ts.
export type PublicContact = {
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
  })
  return {
    bookingUrl: httpUrl(doc?.bookingUrl),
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
  portrait: PublicMedia | null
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
  )
  if (!doc) return null
  const portrait = publicRelation(doc.portrait, 'unversioned')
  const languages = Array.isArray(doc.languages)
    ? (doc.languages as PublicRecord[]).flatMap((row) => {
        const language = text(row?.language)
        const level = text(row?.level)
        return language && level ? [{ language, level: level as PublicAbout['languages'][number]['level'] }] : []
      })
    : []
  return {
    portrait: portrait ? toMedia(portrait) : null,
    blocks: toPublicBlocks(doc.blocks),
    location: text(doc.location),
    languages,
    interests: textList(doc.interests, 'interest'),
  }
}

// ---------------------------------------------------------------------------
// The homepage (S1 section 4). Every field is typed; a target becomes a path
// only through the fixed list in src/content/home.ts.

export type PublicAction = { label: string; href: string }
export type PublicFocusItem = { label: string; line: string | null; href: string | null }
export type PublicPortraitSource = { variant: MediaVariant; url: string; width: number; height: number }
export type PublicPortrait = {
  alt: string
  /** The widest source's size, for the img element's width and height. */
  width: number
  height: number
  /** Percent, in steps of 5. */
  focusX: number
  focusY: number
  scrim: Scrim
  sources: PublicPortraitSource[]
}
export type PublicMotion = {
  level: MotionLevel
  /** The effects that may run at this level: none at "off", only the reveal at "calm". */
  effects: Effect[]
}
export type PublicHome = {
  positioning: string | null
  description: string | null
  primaryAction: PublicAction | null
  secondaryAction: PublicAction | null
  /** Only while the owner shows it, and only for a public image. */
  portrait: PublicPortrait | null
  focusItems: PublicFocusItem[]
  /** Eligible projects in the owner's order; empty means "the flagship tier". */
  featuredProjects: PublicRef[]
  /** The visible sections, in order. */
  sections: HomeSection[]
  motion: PublicMotion
}

const HOME_SELECT = {
  positioning: true,
  description: true,
  primaryAction: true,
  secondaryAction: true,
  portrait: true,
  portraitFocusX: true,
  portraitFocusY: true,
  showPortrait: true,
  scrim: true,
  focusItems: true,
  featuredProjects: true,
  sections: true,
  motionLevel: true,
  effects: true,
} as const

/** The image fields the portrait needs. The file names stay on the server. */
const PORTRAIT_SELECT = { alt: true, width: true, height: true, mimeType: true, sizes: true, visibility: true } as const

function motionOf(level: MotionLevel, switches: PublicRecord | null): PublicMotion {
  const enabled = ALL_EFFECTS.filter((effect) => switches?.[effect] !== false)
  if (level === 'off') return { level, effects: [] }
  if (level === 'calm') return { level, effects: enabled.filter((effect) => effect === 'reveal') }
  return { level, effects: enabled }
}

/** The homepage as the visitor sees it before the owner has published the global. */
export const DEFAULT_HOME: PublicHome = {
  positioning: null,
  description: null,
  primaryAction: { label: DEFAULT_ACTIONS.primary.label, href: targetPath(DEFAULT_ACTIONS.primary.target) ?? '/work' },
  secondaryAction: { label: DEFAULT_ACTIONS.secondary.label, href: targetPath(DEFAULT_ACTIONS.secondary.target) ?? '/record' },
  portrait: null,
  focusItems: [],
  featuredProjects: [],
  sections: [...DEFAULT_SECTIONS],
  motion: motionOf(DEFAULT_MOTION_LEVEL, null),
}

function toAction(value: unknown): PublicAction | null {
  const group = typeof value === 'object' && value !== null ? (value as PublicRecord) : {}
  const label = text(group.label)
  const href = targetPath(group.target)
  return label && href ? { label, href } : null
}

function toPortrait(doc: PublicRecord): PublicPortrait | null {
  if (doc.showPortrait !== true) return null
  const media = publicRelation(doc.portrait, 'unversioned')
  const id = number(media?.id)
  const alt = text(media?.alt)
  if (!media || id === null || !alt) return null
  const sizes = typeof media.sizes === 'object' && media.sizes !== null ? (media.sizes as Record<string, PublicRecord | undefined>) : {}
  // The WebP sizes that exist (a size wider than the original is not made);
  // the original only when there is none.
  let sources: PublicPortraitSource[] = HERO_SIZES.flatMap((size) => {
    const width = number(sizes[size.name]?.width)
    const height = number(sizes[size.name]?.height)
    return width && height ? [{ variant: size.name, url: mediaPath(id, size.name), width, height }] : []
  })
  if (sources.length === 0) {
    const width = number(media.width)
    const height = number(media.height)
    if (!width || !height || !SERVABLE_TYPES.has(String(media.mimeType))) return null
    sources = [{ variant: 'original', url: mediaPath(id, 'original'), width, height }]
  }
  const widest = sources[sources.length - 1]
  return {
    alt,
    width: widest.width,
    height: widest.height,
    focusX: focusStep(doc.portraitFocusX),
    focusY: focusStep(doc.portraitFocusY),
    scrim: isScrim(doc.scrim) ? doc.scrim : DEFAULT_SCRIM,
    sources,
  }
}

function toSections(value: unknown): HomeSection[] {
  if (!Array.isArray(value) || value.length === 0) return [...DEFAULT_SECTIONS]
  const seen = new Set<HomeSection>()
  for (const row of value as PublicRecord[]) {
    const section = row?.section
    if (isHomeSection(section) && row.visible !== false && !seen.has(section)) seen.add(section)
  }
  return [...seen]
}

function toFocusItems(value: unknown): PublicFocusItem[] {
  if (!Array.isArray(value)) return []
  return (value as PublicRecord[]).flatMap((row) => {
    const label = text(row?.label)
    return label ? [{ label, line: text(row.line), href: targetPath(row.target) }] : []
  })
}

/** The published homepage settings, or the defaults while there are none. */
export async function getHome(): Promise<PublicHome> {
  const doc = await findPublishedGlobal('home', HOME_SELECT, 1, { media: PORTRAIT_SELECT, projects: PROJECT_REF_SELECT })
  if (!doc) return DEFAULT_HOME
  return {
    positioning: text(doc.positioning),
    description: text(doc.description),
    primaryAction: toAction(doc.primaryAction),
    secondaryAction: toAction(doc.secondaryAction),
    portrait: toPortrait(doc),
    focusItems: toFocusItems(doc.focusItems),
    featuredProjects: publicRelations(doc.featuredProjects).map(toRef),
    sections: toSections(doc.sections),
    motion: motionOf(
      isMotionLevel(doc.motionLevel) ? doc.motionLevel : DEFAULT_MOTION_LEVEL,
      typeof doc.effects === 'object' && doc.effects !== null ? (doc.effects as PublicRecord) : null,
    ),
  }
}
