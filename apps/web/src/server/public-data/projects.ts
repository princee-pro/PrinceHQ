import 'server-only'

import type { Project } from '@/payload-types'

import { type PublicBlock, type RichTextData, toPublicBlocks } from './blocks'
import { assertPublic, type PublicRecord, publicRelation, publicRelations, sanitizeRichText } from './eligibility'
import {
  ANONYMOUS,
  DEPTH,
  ELIGIBILITY_FIELDS,
  LIST_LIMIT,
  MEDIA_SELECT,
  ORGANIZATION_SELECT,
  payloadClient,
  type PublicMedia,
  type PublicOrganization,
  type PublicPeriod,
  type PublicSkill,
  safeHref,
  SKILL_SELECT,
  SLUG_PATTERN,
  text,
  toMedia,
  toOrganization,
  toPeriod,
  toSkills,
} from './values'

export type Gallery = Project['gallery']

export type PublicProjectCard = {
  slug: string
  title: string
  gallery: Gallery
  labStatus: Project['labStatus'] | null
  tier: Project['tier']
  status: Project['status']
  discipline: string[]
  period: PublicPeriod | null
  summary: string | null
  skills: PublicSkill[]
}

export type PublicLink = { label: string; url: string; kind: string }

export type PublicProject = PublicProjectCard & {
  role: string | null
  body: RichTextData | null
  cover: PublicMedia | null
  stack: PublicSkill[]
  organizations: PublicOrganization[]
  links: PublicLink[]
  blocks: PublicBlock[]
}

const CARD_SELECT = {
  title: true,
  slug: true,
  gallery: true,
  labStatus: true,
  tier: true,
  status: true,
  discipline: true,
  startDate: true,
  endDate: true,
  periodPrecision: true,
  summary: true,
  skills: true,
  ...ELIGIBILITY_FIELDS,
} as const

function toProjectCard(record: PublicRecord): PublicProjectCard {
  return {
    slug: String(record.slug),
    title: String(record.title),
    gallery: (record.gallery as Gallery) ?? 'collection',
    labStatus: (record.labStatus as Project['labStatus']) ?? null,
    tier: record.tier as Project['tier'],
    status: record.status as Project['status'],
    discipline: Array.isArray(record.discipline) ? record.discipline.map(String) : [],
    period: toPeriod(record),
    summary: text(record.summary),
    skills: toSkills(record.skills),
  }
}

function toLinks(value: unknown): PublicLink[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((row: PublicRecord) => {
    const label = text(row?.label)
    const url = safeHref(row?.url)
    return label && url ? [{ label, url, kind: text(row.kind) ?? 'documentation' }] : []
  })
}

/** Published, public projects of one gallery (or of every gallery), by title. */
export async function listProjects(gallery?: Gallery): Promise<PublicProjectCard[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'projects',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: 'title',
    ...(gallery ? { where: { gallery: { equals: gallery } } } : {}),
    select: CARD_SELECT,
    populate: { skills: SKILL_SELECT },
  })
  return result.docs.map((doc) => toProjectCard(assertPublic(doc, 'project')))
}

export async function listFlagshipProjects(): Promise<PublicProjectCard[]> {
  return listProjects('flagship')
}

const PROJECT_SELECT = {
  ...CARD_SELECT,
  role: true,
  body: true,
  cover: true,
  stack: true,
  organizations: true,
  links: true,
  blocks: true,
} as const

function toProject(record: PublicRecord): PublicProject {
  const cover = publicRelation(record.cover, 'unversioned')
  return {
    ...toProjectCard(record),
    role: text(record.role),
    body: sanitizeRichText(record.body as RichTextData),
    cover: cover ? toMedia(cover) : null,
    stack: toSkills(record.stack),
    organizations: publicRelations(record.organizations).map(toOrganization),
    links: toLinks(record.links),
    blocks: toPublicBlocks(record.blocks),
  }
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
    select: PROJECT_SELECT,
    populate: { skills: SKILL_SELECT, organizations: ORGANIZATION_SELECT, media: MEDIA_SELECT },
  })
  const doc = result.docs[0]
  return doc ? toProject(assertPublic(doc, 'project')) : null
}

/** Every published, public project in full: for search. */
export async function listProjectsInFull(): Promise<PublicProject[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'projects',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: 'title',
    select: PROJECT_SELECT,
    populate: { skills: SKILL_SELECT, organizations: ORGANIZATION_SELECT, media: MEDIA_SELECT },
  })
  return result.docs.map((doc) => toProject(assertPublic(doc, 'project')))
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
