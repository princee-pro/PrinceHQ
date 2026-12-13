import 'server-only'

import type { WingKey } from '@/content/wings'
import type { About } from '@/payload-types'

import { type PublicBlock, toPublicBlocks } from './blocks'
import { isEligible, type PublicRecord, publicRelation } from './eligibility'
import { ANONYMOUS, httpUrl, MEDIA_SELECT, number, payloadClient, type PublicMedia, text, textList, toMedia } from './values'

// Globals: drafts, no visibility. Anonymous reads return the published
// version only; an unpublished global reads as null.

type GlobalSlug = 'profile' | 'site-settings' | 'wings' | 'contact' | 'profiles' | 'about'

async function findPublishedGlobal(slug: GlobalSlug, select: Record<string, true>, depth = 0): Promise<PublicRecord | null> {
  const payload = await payloadClient()
  try {
    const doc: unknown = await payload.findGlobal({
      slug,
      ...ANONYMOUS,
      depth,
      select: { ...select, _status: true },
      ...(depth > 0 ? { populate: { media: MEDIA_SELECT } } : {}),
    })
    return isEligible(doc, 'global') ? doc : null
  } catch (error) {
    if (error instanceof Error && error.name === 'Forbidden') return null
    throw error
  }
}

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
