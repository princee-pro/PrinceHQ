import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { machineDate, type Period } from '@/content/format'
import { type Met, readYear } from '@/content/skill-dates'
import { HERO_SIZES, type MediaVariant, mediaPath, SERVABLE_TYPES } from '@/content/media'

import { getPreview, previewReader, type Reader } from '../preview'
import { type PublicRecord, publicRelation, publicRelations } from './eligibility'

// Shared pieces of the public-data module (ADR-0008 R2): the anonymous read
// options, the explicit field lists for populated relations, and the value
// converters. Only absolute http(s) URLs or site paths ever leave the module,
// so a stored "javascript:" URL can never become a link.

export const ANONYMOUS = { overrideAccess: false, draft: false } as const
export const DEPTH = 1
export const LIST_LIMIT = 500
/**
 * Education, Experience and Projects are ordered by the owner's `order`
 * number. The periods of education and experience are public (ADR-0018); a
 * project's period is never selected, so it cannot reach a public page.
 */
export const RECORD_ORDER = 'order'
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const PERIOD_FIELDS = { startDate: true, endDate: true, periodPrecision: true } as const
export const ELIGIBILITY_FIELDS = { _status: true, visibility: true } as const
export const SKILL_SELECT = { name: true, slug: true, discipline: true, kind: true, groups: true, order: true, metYear: true, metUntil: true, metAbout: true, metHow: true, ...ELIGIBILITY_FIELDS } as const
export const ORGANIZATION_SELECT = { name: true, website: true, ...ELIGIBILITY_FIELDS } as const
export const MEDIA_SELECT = { alt: true, filename: true, url: true, width: true, height: true, mimeType: true, sizes: true, visibility: true } as const
export const PROJECT_REF_SELECT = { title: true, slug: true, ...ELIGIBILITY_FIELDS } as const

export type PublicSkill = {
  name: string
  slug: string
  discipline: string
  kind: 'skill' | 'tool'
  /** The CV groups it is listed under. */
  groups: string[]
  order: number | null
  /** His own word on when he first met it. */
  met: Met | null
}
export type PublicOrganization = { name: string; website: string | null }
export type PublicMedia = { alt: string; url: string | null; width: number | null; height: number | null }
export type PublicRef = { slug: string; title: string }

/**
 * Where every read of this module goes through. For the owner's preview
 * (ADR-0022) it reads the saved changes instead; the checks that follow are
 * the same for both.
 */
export async function payloadClient(): Promise<Reader> {
  const payload = await getPayload({ config })
  const preview = await getPreview()
  return preview ? ownersReader(payload, preview) : payload
}
/** One for the whole request: it answers the same question once. */
const ownersReader = cache(previewReader)

export const text = (value: unknown): string | null => (typeof value === 'string' && value.trim() !== '' ? value : null)
export const number = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null)

/** The year a record's own text last changed. Only for a citation: it is not a date of the thing described (ADR-0019, ADR-0024). */
export const yearOf = (value: unknown): number => new Date(typeof value === 'string' ? value : Date.now()).getUTCFullYear()

/** A stored start and end as a public period: months, never days, and nothing without a start. */
export function toPeriod(start: unknown, end: unknown, precision: unknown, edge: { precision?: unknown; unknown?: unknown } = {}): Period | null {
  const from = text(start)
  if (!from) return null
  const unit = precision === 'year' ? 'year' : 'month'
  // The date itself is not sent: a doubtful end stays in the Control Room.
  if (edge.unknown === true) return { start: machineDate(from, unit), end: null, precision: unit, endUnknown: true }
  const endUnit = edge.precision === 'year' || edge.precision === 'month' ? edge.precision : unit
  const until = text(end)
  return {
    start: machineDate(from, unit),
    end: until ? machineDate(until, endUnit) : null,
    precision: unit,
    ...(until && endUnit !== unit ? { endPrecision: endUnit } : {}),
  }
}

export function httpUrl(value: unknown): string | null {
  const candidate = text(value)
  if (!candidate) return null
  try {
    const url = new URL(candidate)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

/** An http(s) URL, or a path on this site ("/credentials/x", never "//host"). */
export function safeHref(value: unknown): string | null {
  const candidate = text(value)
  if (candidate && /^\/(?!\/)[\w\-./#?=&%]*$/.test(candidate)) return candidate
  return httpUrl(candidate)
}

export function textList(values: unknown, key: string): string[] {
  if (!Array.isArray(values)) return []
  return values.flatMap((item) => {
    const value = typeof item === 'object' && item !== null ? text((item as PublicRecord)[key]) : null
    return value ? [value] : []
  })
}

/** His own word on when he first met a skill, or null: nothing is worked out for him. */
export function metOf(record: { metYear?: unknown; metUntil?: unknown; metAbout?: unknown; metHow?: unknown }): Met | null {
  const year = readYear(record.metYear)
  return year === null ? null : { year, until: readYear(record.metUntil), about: record.metAbout !== false, how: text(record.metHow) }
}

export function toSkill(record: PublicRecord): PublicSkill {
  return {
    name: String(record.name),
    slug: String(record.slug),
    discipline: String(record.discipline),
    kind: record.kind === 'tool' ? 'tool' : 'skill',
    groups: Array.isArray(record.groups) ? record.groups.map(String) : [],
    order: number(record.order),
    met: metOf(record),
  }
}

export function toSkills(values: unknown): PublicSkill[] {
  return publicRelations(values).map(toSkill)
}

export function toOrganization(record: PublicRecord): PublicOrganization {
  return { name: String(record.name), website: httpUrl(record.website) }
}

export function toMedia(record: PublicRecord): PublicMedia {
  return { alt: String(record.alt), url: text(record.url), width: number(record.width), height: number(record.height) }
}

export function toRef(record: PublicRecord): PublicRef {
  return { slug: String(record.slug), title: String(record.title) }
}

// ---------------------------------------------------------------------------
// Images through the public media route (S1 section 5, ADR-0010 D9): the hero
// portrait and, since S2, certificates. Only the route's URLs leave this
// module; storage file names and Payload's /api URLs never do.

/** The media fields a responsive image needs. The file names stay on the server. */
export const IMAGE_SELECT = { alt: true, width: true, height: true, mimeType: true, sizes: true, visibility: true } as const

export type PublicImageSource = { variant: MediaVariant; url: string; width: number; height: number }
export type PublicImage = {
  alt: string
  /** The widest source's size, for the img element's width and height. */
  width: number
  height: number
  /** Narrowest first. */
  sources: PublicImageSource[]
  /** The image at full size: the original when it is a type the route serves, else the widest source (S2). */
  full: PublicImageSource
}

/** A public media item as its WebP sizes (or the original when none was made), or null. */
export function toImage(value: unknown): PublicImage | null {
  const media = publicRelation(value, 'unversioned')
  const id = number(media?.id)
  const alt = text(media?.alt)
  if (!media || id === null || !alt) return null
  const sizes = typeof media.sizes === 'object' && media.sizes !== null ? (media.sizes as Record<string, PublicRecord | undefined>) : {}
  // A size wider than the original is not made.
  let sources: PublicImageSource[] = HERO_SIZES.flatMap((size) => {
    const width = number(sizes[size.name]?.width)
    const height = number(sizes[size.name]?.height)
    return width && height ? [{ variant: size.name, url: mediaPath(id, size.name), width, height }] : []
  })
  const width = number(media.width)
  const height = number(media.height)
  const original: PublicImageSource | null =
    width && height && SERVABLE_TYPES.has(String(media.mimeType)) ? { variant: 'original', url: mediaPath(id, 'original'), width, height } : null
  if (sources.length === 0) {
    if (!original) return null
    sources = [original]
  }
  const widest = sources[sources.length - 1]
  return { alt, width: widest.width, height: widest.height, sources, full: original ?? widest }
}
