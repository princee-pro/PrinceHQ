import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { Credential, Project } from '@/payload-types'

import { assertPublic, isEligible, type PublicRecord, publicRelation, publicRelations, sanitizeRichText } from './eligibility'

// The only path from the database to anything public (ADR-0008 R2).
// Every call: anonymous (overrideAccess: false and no user), published
// versions only, an explicit allow-list of fields, relationship depth 1, and a
// final eligibility check on every document and every populated relationship.

const ANONYMOUS = { overrideAccess: false, draft: false } as const
const DEPTH = 1
const LIST_LIMIT = 500
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const ELIGIBILITY_FIELDS = { _status: true, visibility: true } as const
const SKILL_SELECT = { name: true, slug: true, discipline: true, ...ELIGIBILITY_FIELDS } as const
const ORGANIZATION_SELECT = { name: true, website: true, ...ELIGIBILITY_FIELDS } as const
const MEDIA_SELECT = { alt: true, filename: true, url: true, width: true, height: true, visibility: true } as const

export type PublicProfile = {
  name: string
  positioningLine: string | null
  nowLine: string | null
  location: string | null
}
export type PublicSiteSettings = { siteName: string; description: string | null; footerNote: string | null }
export type PublicSkill = { name: string; slug: string; discipline: string }
export type PublicOrganization = { name: string; website: string | null }
export type PublicMedia = { alt: string; url: string | null; width: number | null; height: number | null }
export type PublicProjectCard = {
  slug: string
  title: string
  tier: Project['tier']
  status: Project['status']
  summary: string | null
  skills: PublicSkill[]
}
export type PublicProject = PublicProjectCard & {
  body: Project['body'] | null
  cover: PublicMedia | null
  organizations: PublicOrganization[]
}
export type PublicCredential = {
  id: number
  title: string
  kind: Credential['kind']
  status: Credential['status']
  issuer: PublicOrganization | null
  credentialId: string | null
  verificationUrl: string | null
}
export type PublicProgram = PublicCredential & { courses: PublicCredential[] }
export type PublicCredentialGroups = { programs: PublicProgram[]; standalone: PublicCredential[] }

const text = (value: unknown): string | null => (typeof value === 'string' && value !== '' ? value : null)
const number = (value: unknown): number | null => (typeof value === 'number' ? value : null)

// Only absolute http(s) URLs leave the module, so a stored "javascript:" URL
// can never become a link.
function httpUrl(value: unknown): string | null {
  const candidate = text(value)
  if (!candidate) return null
  try {
    const url = new URL(candidate)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

function toSkill(record: PublicRecord): PublicSkill {
  return { name: String(record.name), slug: String(record.slug), discipline: String(record.discipline) }
}

function toOrganization(record: PublicRecord): PublicOrganization {
  return { name: String(record.name), website: httpUrl(record.website) }
}

function toMedia(record: PublicRecord): PublicMedia {
  return { alt: String(record.alt), url: text(record.url), width: number(record.width), height: number(record.height) }
}

function toProjectCard(record: PublicRecord): PublicProjectCard {
  return {
    slug: String(record.slug),
    title: String(record.title),
    tier: record.tier as Project['tier'],
    status: record.status as Project['status'],
    summary: text(record.summary),
    skills: publicRelations(record.skills).map(toSkill),
  }
}

function toCredential(record: PublicRecord): PublicCredential {
  const issuer = publicRelation(record.issuer)
  return {
    id: Number(record.id),
    title: String(record.title),
    kind: record.kind as Credential['kind'],
    status: record.status as Credential['status'],
    issuer: issuer ? toOrganization(issuer) : null,
    // Belt and braces: field access already hides it unless the flag is set.
    credentialId: record.publishCredentialId === true ? text(record.credentialId) : null,
    verificationUrl: httpUrl(record.verificationUrl),
  }
}

async function payloadClient() {
  return getPayload({ config })
}

async function findPublishedGlobal(slug: 'profile' | 'site-settings', select: Record<string, true>) {
  const payload = await payloadClient()
  try {
    const doc: unknown = await payload.findGlobal({ slug, ...ANONYMOUS, depth: 0, select })
    return isEligible(doc, 'global') ? doc : null
  } catch (error) {
    if (error instanceof Error && error.name === 'Forbidden') return null
    throw error
  }
}

export async function getProfile(): Promise<PublicProfile | null> {
  const doc = await findPublishedGlobal('profile', {
    name: true,
    positioningLine: true,
    nowLine: true,
    location: true,
    _status: true,
  })
  if (!doc) return null
  return {
    name: String(doc.name),
    positioningLine: text(doc.positioningLine),
    nowLine: text(doc.nowLine),
    location: text(doc.location),
  }
}

export async function getSiteSettings(): Promise<PublicSiteSettings | null> {
  const doc = await findPublishedGlobal('site-settings', {
    siteName: true,
    description: true,
    footerNote: true,
    _status: true,
  })
  if (!doc) return null
  return { siteName: String(doc.siteName), description: text(doc.description), footerNote: text(doc.footerNote) }
}

export async function listFlagshipProjects(): Promise<PublicProjectCard[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'projects',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: 'title',
    where: { tier: { equals: 'flagship' } },
    select: { title: true, slug: true, tier: true, status: true, summary: true, skills: true, ...ELIGIBILITY_FIELDS },
    populate: { skills: SKILL_SELECT },
  })
  return result.docs.map((doc) => toProjectCard(assertPublic(doc, 'project')))
}

export async function getProjectBySlug(slug: string): Promise<PublicProject | null> {
  if (!SLUG_PATTERN.test(slug)) return null
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'projects',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
    select: {
      title: true,
      slug: true,
      tier: true,
      status: true,
      summary: true,
      body: true,
      cover: true,
      skills: true,
      organizations: true,
      ...ELIGIBILITY_FIELDS,
    },
    populate: { skills: SKILL_SELECT, organizations: ORGANIZATION_SELECT, media: MEDIA_SELECT },
  })
  const doc = result.docs[0]
  if (!doc) return null
  const record = assertPublic(doc, 'project')
  const cover = publicRelation(record.cover, 'unversioned')
  return {
    ...toProjectCard(record),
    body: sanitizeRichText(record.body as Project['body']),
    cover: cover ? toMedia(cover) : null,
    organizations: publicRelations(record.organizations).map(toOrganization),
  }
}

export async function listProjectSlugs(): Promise<string[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'projects',
    ...ANONYMOUS,
    depth: 0,
    limit: LIST_LIMIT,
    pagination: false,
    select: { slug: true, ...ELIGIBILITY_FIELDS },
  })
  return result.docs.map((doc) => String(assertPublic(doc, 'project').slug))
}

export async function listCredentialsGrouped(): Promise<PublicCredentialGroups> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'credentials',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: 'title',
    select: {
      title: true,
      kind: true,
      parent: true,
      issuer: true,
      status: true,
      credentialId: true,
      publishCredentialId: true,
      verificationUrl: true,
      ...ELIGIBILITY_FIELDS,
    },
    populate: { organizations: ORGANIZATION_SELECT, credentials: ELIGIBILITY_FIELDS },
  })
  const records = result.docs.map((doc) => assertPublic(doc, 'credential'))

  const programs: PublicProgram[] = records
    .filter((record) => record.kind === 'program')
    .map((record) => ({ ...toCredential(record), courses: [] }))
  const programsById = new Map(programs.map((program) => [program.id, program]))
  const standalone: PublicCredential[] = []

  for (const record of records) {
    if (record.kind === 'program') continue
    // A course under a private or unpublished program is shown on its own;
    // the private program is never named (ADR-0008 R9).
    const parent = record.kind === 'course' ? publicRelation(record.parent) : null
    const program = parent ? programsById.get(Number(parent.id)) : undefined
    if (program) program.courses.push(toCredential(record))
    else standalone.push(toCredential(record))
  }
  return { programs, standalone }
}
