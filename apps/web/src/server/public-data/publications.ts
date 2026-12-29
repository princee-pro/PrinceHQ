import 'server-only'

import { RESEARCH_KINDS, RESEARCH_PROGRESS, RESEARCH_SUBJECTS, type ResearchKind, type ResearchProgress, type ResearchSubject } from '@/content/research'

import { type PublicBlock, type PublicChart, toPublicBlocks } from './blocks'
import { assertPublic, type PublicRecord, publicRelations } from './eligibility'
import { MATERIAL_SELECT, type PublicMaterial, toMaterial } from './materials'
import { ANONYMOUS, DEPTH, ELIGIBILITY_FIELDS, httpUrl, LIST_LIMIT, MEDIA_SELECT, number, payloadClient, PROJECT_REF_SELECT, type PublicRef, type PublicSkill, SKILL_SELECT, SLUG_PATTERN, text, toRef, toSkills } from './values'

// Research publications (ADR-0051), as they may leave the database.

export type PublicReference = { number: number; authors: string; title: string; where: string | null; year: number | null; url: string | null }

export type PublicPublicationCard = {
  slug: string
  title: string
  kind: ResearchKind
  progress: ResearchProgress
  subjects: ResearchSubject[]
  abstract: string | null
  question: string | null
  finding: string | null
  methods: string[]
  publishedOn: string | null
  featured: boolean
  /** The owner has read it and stands behind it. A public text that says otherwise exists only in his own preview. */
  reviewed: boolean
  projects: PublicRef[]
  /** Its first chart: what a list shows of it. */
  chart: PublicChart | null
  /** Its text begins with one, so a page can say that something can be tried. */
  hasDemo: boolean
  searchTerms: string | null
}

export type PublicPublication = PublicPublicationCard & {
  blocks: PublicBlock[]
  dataSource: string | null
  limitations: string[]
  reproduce: string | null
  setup: string[]
  codeUrl: string | null
  materials: PublicMaterial[]
  references: PublicReference[]
  assistance: string | null
  reviewedOn: string | null
  version: string | null
  skills: PublicSkill[]
  related: PublicRef[]
}

const SELECT = {
  title: true,
  slug: true,
  kind: true,
  progress: true,
  subjects: true,
  abstract: true,
  question: true,
  finding: true,
  methods: true,
  publishedOn: true,
  featured: true,
  reviewed: true,
  projects: true,
  blocks: true,
  searchTerms: true,
  ...ELIGIBILITY_FIELDS,
} as const
const FULL = { ...SELECT, dataSource: true, limitations: true, reproduce: true, setup: true, codeUrl: true, materials: true, references: true, assistance: true, reviewedOn: true, version: true, skills: true, related: true } as const

const words = (value: unknown): string[] => (Array.isArray(value) ? value.flatMap((item) => text(item) ?? []) : [])
const oneOf = <T extends string>(options: readonly { value: T }[], value: unknown): T | null => options.find((option) => option.value === value)?.value ?? null

function toCard(record: PublicRecord): PublicPublicationCard {
  const blocks = toPublicBlocks(record.blocks)
  return {
    slug: String(record.slug),
    title: String(record.title),
    kind: oneOf(RESEARCH_KINDS, record.kind) ?? 'note',
    progress: oneOf(RESEARCH_PROGRESS, record.progress) ?? 'ongoing',
    subjects: words(record.subjects).flatMap((value) => oneOf(RESEARCH_SUBJECTS, value) ?? []),
    abstract: text(record.abstract),
    question: text(record.question),
    finding: text(record.finding),
    methods: words(record.methods),
    publishedOn: text(record.publishedOn),
    featured: record.featured === true,
    reviewed: record.reviewed === true,
    projects: publicRelations(record.projects).map(toRef),
    chart: blocks.flatMap((block) => (block.type === 'chart' ? [block.chart] : []))[0] ?? null,
    hasDemo: blocks.some((block) => block.type === 'interfaceStudy'),
    searchTerms: text(record.searchTerms),
  }
}

function toPublication(record: PublicRecord): PublicPublication {
  const references = Array.isArray(record.references) ? (record.references as PublicRecord[]) : []
  return {
    ...toCard(record),
    blocks: toPublicBlocks(record.blocks),
    dataSource: text(record.dataSource),
    limitations: words(record.limitations),
    reproduce: text(record.reproduce),
    setup: words(record.setup),
    codeUrl: httpUrl(record.codeUrl),
    materials: publicRelations(record.materials).flatMap((material) => toMaterial(material) ?? []),
    // Every reference keeps its number: the text refers to it.
    references: references.map((row, index) => ({ number: index + 1, authors: text(row.authors) ?? '', title: text(row.title) ?? '', where: text(row.where), year: number(row.year), url: httpUrl(row.url) })),
    assistance: text(record.assistance),
    reviewedOn: text(record.reviewedOn),
    version: text(record.version),
    skills: toSkills(record.skills),
    related: publicRelations(record.related).map(toRef),
  }
}

/** Every public publication: the featured first, then the newest. */
export async function listPublications(): Promise<PublicPublicationCard[]> {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'publications',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: ['-featured', '-publishedOn', 'title'],
    select: SELECT,
    populate: { projects: PROJECT_REF_SELECT, media: MEDIA_SELECT, materials: MATERIAL_SELECT },
  })
  return docs.map((doc) => toCard(assertPublic(doc, 'publication')))
}

/** The same with their texts: for the search, and for the pictures inside them. */
export async function listPublicationsInFull(): Promise<PublicPublication[]> {
  const payload = await payloadClient()
  const { docs } = await payload.find({ collection: 'publications', ...ANONYMOUS, depth: DEPTH, limit: LIST_LIMIT, pagination: false, sort: 'title', select: FULL, populate: { projects: PROJECT_REF_SELECT, skills: SKILL_SELECT, media: MEDIA_SELECT, materials: MATERIAL_SELECT, publications: PROJECT_REF_SELECT } })
  return docs.map((doc) => toPublication(assertPublic(doc, 'publication')))
}

export async function getPublicationBySlug(slug: string): Promise<PublicPublication | null> {
  if (!SLUG_PATTERN.test(slug)) return null
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'publications',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
    select: FULL,
    populate: { projects: PROJECT_REF_SELECT, skills: SKILL_SELECT, media: MEDIA_SELECT, materials: MATERIAL_SELECT, publications: PROJECT_REF_SELECT },
  })
  return docs[0] ? toPublication(assertPublic(docs[0], 'publication')) : null
}
