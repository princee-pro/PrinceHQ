import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { type PublicRecord, publicRelations } from './eligibility'

// Shared pieces of the public-data module (ADR-0008 R2): the anonymous read
// options, the explicit field lists for populated relations, and the value
// converters. Only absolute http(s) URLs or site paths ever leave the module,
// so a stored "javascript:" URL can never become a link.

export const ANONYMOUS = { overrideAccess: false, draft: false } as const
export const DEPTH = 1
export const LIST_LIMIT = 500
/**
 * ADR-0013: Education, Experience and Projects are ordered by the owner's
 * `order` number, never by date. Their period fields (startDate, endDate,
 * periodPrecision) are never selected, so no date can reach a public page.
 */
export const RECORD_ORDER = 'order'
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const ELIGIBILITY_FIELDS = { _status: true, visibility: true } as const
export const SKILL_SELECT = { name: true, slug: true, discipline: true, kind: true, ...ELIGIBILITY_FIELDS } as const
export const ORGANIZATION_SELECT = { name: true, website: true, ...ELIGIBILITY_FIELDS } as const
export const MEDIA_SELECT = { alt: true, filename: true, url: true, width: true, height: true, visibility: true } as const
export const PROJECT_REF_SELECT = { title: true, slug: true, ...ELIGIBILITY_FIELDS } as const

export type PublicSkill = { name: string; slug: string; discipline: string; kind: 'skill' | 'tool' }
export type PublicOrganization = { name: string; website: string | null }
export type PublicMedia = { alt: string; url: string | null; width: number | null; height: number | null }
export type PublicRef = { slug: string; title: string }

export async function payloadClient() {
  return getPayload({ config })
}

export const text = (value: unknown): string | null => (typeof value === 'string' && value.trim() !== '' ? value : null)
export const number = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null)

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

/** An http(s) URL, or a path on this site ("/archive/x", never "//host"). */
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

export function toSkill(record: PublicRecord): PublicSkill {
  return {
    name: String(record.name),
    slug: String(record.slug),
    discipline: String(record.discipline),
    kind: record.kind === 'tool' ? 'tool' : 'skill',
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
