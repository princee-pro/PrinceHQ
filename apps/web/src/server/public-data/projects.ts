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
  type PublicSkill,
  RECORD_ORDER,
  safeHref,
  SKILL_SELECT,
  SLUG_PATTERN,
  text,
  toMedia,
  toOrganization,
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

/** Published, public projects of one gallery (or of every gallery), by the owner's order, then title. */
export async function listProjects(gallery?: Gallery): Promise<PublicProjectCard[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'projects',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: [RECORD_ORDER, 'title'],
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
    sort: [RECORD_ORDER, 'title'],
    select: PROJECT_SELECT,
    populate: { skills: SKILL_SELECT, organizations: ORGANIZATION_SELECT, media: MEDIA_SELECT },
  })
  return result.docs.map((doc) => toProject(assertPublic(doc, 'project')))
}

/**
 * A homepage showcase (S1 section 7): a project card, the facts the panel
 * lists (role and main stack, DESIGN.md §3.1) and the exhibits it shows, in
 * block order.
 */
export type PublicShowcaseProject = PublicProjectCard & { role: string | null; stack: PublicSkill[]; exhibits: string[] }

const SHOWCASE_SELECT = { ...CARD_SELECT, role: true, stack: true, blocks: true } as const

/**
 * The homepage's projects: the owner's featured projects in their order, or,
 * when there are none, the flagship tier by the owner's order. Only
 * published, public projects; a featured slug that is not eligible is dropped.
 */
export async function listShowcaseProjects(featuredSlugs: readonly string[]): Promise<PublicShowcaseProject[]> {
  const slugs = featuredSlugs.filter((slug) => SLUG_PATTERN.test(slug))
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'projects',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: [RECORD_ORDER, 'title'],
    where: slugs.length > 0 ? { slug: { in: slugs } } : { tier: { equals: 'flagship' } },
    select: SHOWCASE_SELECT,
    populate: { skills: SKILL_SELECT, media: MEDIA_SELECT },
  })
  const projects = result.docs.map((doc) => {
    const record = assertPublic(doc, 'project')
    const exhibits = toPublicBlocks(record.blocks).flatMap((block) => (block.type === 'interfaceStudy' ? [block.exhibitKey] : []))
    return { ...toProjectCard(record), role: text(record.role), stack: toSkills(record.stack), exhibits }
  })
  if (slugs.length === 0) return projects
  const bySlug = new Map(projects.map((project) => [project.slug, project]))
  return slugs.flatMap((slug) => bySlug.get(slug) ?? [])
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
