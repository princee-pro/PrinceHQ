import 'server-only'

import { isProjectFigure, type ProjectFigureKey } from '@/content/project-figures'
import { standingOf } from '@/content/projects'
import type { Standing } from '@/drawing/scene'
import type { Project } from '@/payload-types'

import { type PublicBlock, type RichTextData, toPublicBlocks } from './blocks'
import { assertPublic, type PublicRecord, publicRelation, publicRelations, sanitizeRichText } from './eligibility'
import { MATERIAL_SELECT } from './materials'
import {
  ANONYMOUS,
  DEPTH,
  ELIGIBILITY_FIELDS,
  LIST_LIMIT,
  MEDIA_SELECT,
  ORGANIZATION_SELECT,
  payloadClient,
  PROJECT_REF_SELECT,
  type PublicMedia,
  type PublicOrganization,
  type PublicRef,
  type PublicSkill,
  RECORD_ORDER,
  safeHref,
  SKILL_SELECT,
  SLUG_PATTERN,
  text,
  toMedia,
  toOrganization,
  toRef,
  toSkills,
  yearOf,
} from './values'

export type Gallery = Project['gallery']
export type ProjectCategory = NonNullable<Project['category']>
export type ProjectNature = NonNullable<Project['nature']>

export type PublicProjectCard = {
  /** What it is made with, in the owner's words; else the names of its stack are shown. */
  madeWith: string | null
  slug: string
  title: string
  gallery: Gallery
  labStatus: Project['labStatus'] | null
  tier: Project['tier']
  /** Null when there is nothing certain to say. */
  status: NonNullable<Project['status']> | null
  category: ProjectCategory | null
  nature: ProjectNature | null
  figure: ProjectFigureKey | null
  discipline: string[]
  summary: string | null
  question: string | null
  stateNote: string | null
  /** How much of it stands: what its drawing shows (ADR-0049). */
  standing: Standing
  skills: PublicSkill[]
  searchTerms: string | null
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
  /** The owner's words for the parts of the drawing, in the drawing's order; empty for the site's own. */
  figureParts: { label: string; text: string; href: string | null }[]
  /** Its parts, and how far each one is: what the lab's rooms are drawn from. */
  parts: PublicPart[]
  /** A flagship's own colours, on its own pages. */
  identity: NonNullable<Project['identity']> | null
  /** What the owner wants read next, in order. */
  related: PublicRef[]
  /** The year its text last changed: for a citation, not a date of the project (ADR-0019). */
  textYear: number
}

const CARD_SELECT = {
  title: true,
  slug: true,
  gallery: true,
  labStatus: true,
  tier: true,
  status: true,
  category: true,
  nature: true,
  figure: true,
  discipline: true,
  summary: true,
  question: true,
  stateNote: true,
  standing: true,
  madeWith: true,
  skills: true,
  searchTerms: true,
  ...ELIGIBILITY_FIELDS,
} as const

function toProjectCard(record: PublicRecord): PublicProjectCard {
  return {
    slug: String(record.slug),
    title: String(record.title),
    gallery: (record.gallery as Gallery) ?? 'collection',
    labStatus: (record.labStatus as Project['labStatus']) ?? null,
    tier: record.tier as Project['tier'],
    status: (record.status as Project['status']) ?? null,
    category: (record.category as Project['category']) ?? null,
    nature: (record.nature as Project['nature']) ?? null,
    figure: isProjectFigure(record.figure) ? record.figure : null,
    discipline: Array.isArray(record.discipline) ? record.discipline.map(String) : [],
    summary: text(record.summary),
    question: text(record.question),
    stateNote: text(record.stateNote),
    standing: standingOf(record.standing, record.status),
    madeWith: text(record.madeWith),
    skills: toSkills(record.skills),
    searchTerms: text(record.searchTerms),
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
  figureParts: true,
  parts: true,
  related: true,
  identity: true,
  updatedAt: true,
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
    parts: toParts(record.parts),
    figureParts: (Array.isArray(record.figureParts) ? (record.figureParts as PublicRecord[]) : []).flatMap((row) => {
      const label = text(row?.label)
      const words = text(row?.text)
      return label && words ? [{ label, text: words, href: safeHref(row.href) }] : []
    }),
    related: publicRelations(record.related).map(toRef),
    identity: (record.identity as Project['identity']) ?? null,
    textYear: yearOf(record.updatedAt),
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
    populate: { skills: SKILL_SELECT, organizations: ORGANIZATION_SELECT, media: MEDIA_SELECT, projects: PROJECT_REF_SELECT, materials: MATERIAL_SELECT },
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
    populate: { skills: SKILL_SELECT, organizations: ORGANIZATION_SELECT, media: MEDIA_SELECT, projects: PROJECT_REF_SELECT, materials: MATERIAL_SELECT },
  })
  return result.docs.map((doc) => toProject(assertPublic(doc, 'project')))
}

/**
 * A project as the Studio II homepage shows it (S2): a card, its homepage
 * words (tagline, state note, headline), the facts its band lists, the
 * organisations and source link of its bench row, and the exhibits it shows,
 * in block order (to find the AXIIS and FXIL projects by their exhibit).
 */
export type PublicHomeProject = PublicProjectCard & {
  role: string | null
  tagline: string | null
  headline: string | null
  stack: PublicSkill[]
  organizations: PublicOrganization[]
  links: PublicLink[]
  exhibits: string[]
  parts: PublicPart[]
}
export type PublicPart = { name: string; standing: Standing; text: string | null; href: string | null }

const HOME_PROJECT_SELECT = {
  ...CARD_SELECT,
  role: true,
  tagline: true,
  headline: true,
  stack: true,
  organizations: true,
  links: true,
  blocks: true,
  parts: true,
} as const

function toParts(value: unknown): PublicPart[] {
  return (Array.isArray(value) ? (value as PublicRecord[]) : []).flatMap((row) => {
    const name = text(row?.name)
    return name ? [{ name, standing: standingOf(row.standing, null), text: text(row.text), href: safeHref(row.href) }] : []
  })
}

/** Every published, public project, by the owner's order, then title: the homepage picks from these. */
export async function listHomeProjects(): Promise<PublicHomeProject[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'projects',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: [RECORD_ORDER, 'title'],
    select: HOME_PROJECT_SELECT,
    populate: { skills: SKILL_SELECT, organizations: ORGANIZATION_SELECT, media: MEDIA_SELECT },
  })
  return result.docs.map((doc) => {
    const record = assertPublic(doc, 'project')
    const exhibits = toPublicBlocks(record.blocks).flatMap((block) => (block.type === 'interfaceStudy' ? [block.exhibitKey] : []))
    return {
      ...toProjectCard(record),
      role: text(record.role),
      tagline: text(record.tagline),
      headline: text(record.headline),
      stack: toSkills(record.stack),
      organizations: publicRelations(record.organizations).map(toOrganization),
      links: toLinks(record.links),
      exhibits,
      parts: toParts(record.parts),
    }
  })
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

/** The projects the owner put on his CV, in his order. */
export async function listCvProjects(): Promise<{ slug: string; title: string; line: string }[]> {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'projects',
    ...ANONYMOUS,
    depth: 0,
    limit: LIST_LIMIT,
    pagination: false,
    sort: [RECORD_ORDER, 'title'],
    where: { cvLine: { exists: true } },
    select: { title: true, slug: true, cvLine: true, ...ELIGIBILITY_FIELDS },
  })
  return docs.flatMap((doc) => {
    const record = assertPublic(doc, 'project')
    const line = text(record.cvLine)
    return line ? [{ slug: String(record.slug), title: String(record.title), line }] : []
  })
}
