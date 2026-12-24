import 'server-only'

import { byPeriod, type Period, plural, slugify } from '@/content/format'
import { CREDENTIAL_STATUSES, EDUCATION_STATUSES, labelFor } from '@/content/options'
import type { Education, Experience } from '@/payload-types'

import { type PublicBlock, toPublicBlocks } from './blocks'
import type { PublicProgram } from './credentials'
import { assertPublic, type PublicRecord, publicRelation, publicRelations } from './eligibility'
import {
  ANONYMOUS,
  DEPTH,
  ELIGIBILITY_FIELDS,
  httpUrl,
  LIST_LIMIT,
  MEDIA_SELECT,
  ORGANIZATION_SELECT,
  payloadClient,
  PERIOD_FIELDS,
  PROJECT_REF_SELECT,
  type PublicMedia,
  type PublicOrganization,
  type PublicRef,
  type PublicSkill,
  RECORD_ORDER,
  SKILL_SELECT,
  SLUG_PATTERN,
  text,
  textList,
  toMedia,
  toOrganization,
  toPeriod,
  toRef,
  toSkill,
  toSkills,
} from './values'

export type PublicExperience = {
  kind: 'experience'
  slug: string | null
  role: string
  /** Null when the organisation is private, unpublished or marked confidential. */
  organization: PublicOrganization | null
  confidentialOrganization: boolean
  orgUrl: string | null
  orgLogo: PublicMedia | null
  engagementType: Experience['engagementType'] | null
  period: Period | null
  location: string | null
  mode: Experience['mode'] | null
  titles: string[]
  summary: string | null
  methods: string[]
  stack: PublicSkill[]
  blocks: PublicBlock[]
  confidentiality: string | null
  referencesOnRequest: boolean
  searchTerms: string | null
  projects: PublicRef[]
  education: { title: string; href: string }[]
  credentials: { title: string; href: string }[]
}

/** A subject. `slug` is null unless it has something to read, so an empty page never exists. */
export type PublicModule = {
  name: string
  slug: string | null
  summary: string | null
  topics: string[]
  skills: PublicSkill[]
  /** The owner's own projects that apply it: independent work, not coursework. */
  projects: PublicRef[]
}

export type PublicEducation = {
  kind: 'education'
  slug: string | null
  title: string
  level: Education['level'] | null
  programme: string | null
  faculty: string | null
  institution: PublicOrganization | null
  status: Education['status']
  period: Period | null
  /** The CV is a selection: a school may be on the site and not on the CV. */
  onCv: boolean
  searchTerms: string | null
  overview: string | null
  modules: PublicModule[]
  roles: string[]
}

const EXPERIENCE_SELECT = {
  role: true,
  slug: true,
  engagementType: true,
  organization: true,
  organizationConfidential: true,
  orgUrl: true,
  orgLogo: true,
  location: true,
  mode: true,
  titles: true,
  summary: true,
  methods: true,
  stack: true,
  blocks: true,
  confidentiality: true,
  referencesOnRequest: true,
  relatedProjects: true,
  relatedEducation: true,
  relatedCredentials: true,
  searchTerms: true,
  ...PERIOD_FIELDS,
  ...ELIGIBILITY_FIELDS,
} as const

const EDUCATION_SELECT = {
  title: true,
  slug: true,
  level: true,
  programme: true,
  faculty: true,
  institution: true,
  status: true,
  overview: true,
  // Spelled out: with `modules: true` Payload leaves a nested relationship empty.
  modules: { name: true, summary: true, topics: true, skills: true, projects: true },
  roles: true,
  endPrecision: true,
  endUnknown: true,
  showOnCv: true,
  searchTerms: true,
  ...PERIOD_FIELDS,
  ...ELIGIBILITY_FIELDS,
} as const

const REF_FIELDS = { title: true, slug: true, ...ELIGIBILITY_FIELDS } as const
const EXPERIENCE_POPULATE = {
  organizations: ORGANIZATION_SELECT,
  skills: SKILL_SELECT,
  media: MEDIA_SELECT,
  projects: PROJECT_REF_SELECT,
  education: REF_FIELDS,
  credentials: { ...REF_FIELDS, exhibit: true },
} as const
const EDUCATION_POPULATE = { organizations: ORGANIZATION_SELECT, skills: SKILL_SELECT, projects: PROJECT_REF_SELECT } as const

/** Links to public records that have a page; anything else is left out. */
const toLinks = (value: unknown, base: string, hasPage: (record: PublicRecord) => boolean = () => true) =>
  publicRelations(value).flatMap((record) => {
    const slug = text(record.slug)
    return slug && hasPage(record) ? [{ title: String(record.title), href: `${base}/${slug}` }] : []
  })

function toExperience(record: PublicRecord): PublicExperience {
  // A confidential engagement never names, links or pictures the organisation.
  const confidential = record.organizationConfidential === true
  const organization = confidential ? null : publicRelation(record.organization)
  const logo = confidential ? null : publicRelation(record.orgLogo, 'unversioned')
  return {
    kind: 'experience',
    slug: text(record.slug),
    role: String(record.role),
    organization: organization ? toOrganization(organization) : null,
    confidentialOrganization: confidential,
    orgUrl: confidential ? null : httpUrl(record.orgUrl),
    orgLogo: logo ? toMedia(logo) : null,
    engagementType: (record.engagementType as Experience['engagementType']) ?? null,
    location: text(record.location),
    mode: (record.mode as Experience['mode']) ?? null,
    titles: textList(record.titles, 'title'),
    summary: text(record.summary),
    methods: textList(record.methods, 'method'),
    stack: toSkills(record.stack),
    blocks: toPublicBlocks(record.blocks),
    confidentiality: text(record.confidentiality),
    referencesOnRequest: record.referencesOnRequest === true,
    period: toPeriod(record.startDate, record.endDate, record.periodPrecision),
    searchTerms: text(record.searchTerms),
    projects: publicRelations(record.relatedProjects).map(toRef),
    education: toLinks(record.relatedEducation, '/education'),
    credentials: toLinks(record.relatedCredentials, '/credentials', (credential) => credential.exhibit === true),
  }
}

function toModules(value: unknown): PublicModule[] {
  if (!Array.isArray(value)) return []
  const taken = new Set<string>()
  return value.flatMap((row: PublicRecord) => {
    const name = text(row?.name)
    if (!name) return []
    const summary = text(row.summary)
    const topics = textList(row.topics, 'topic')
    const base = slugify(name)
    const slug = (summary || topics.length > 0) && base && !taken.has(base) ? base : null
    if (slug) taken.add(slug)
    return [{ name, slug, summary, topics, skills: toSkills(row.skills), projects: publicRelations(row.projects).map(toRef) }]
  })
}

function toEducation(record: PublicRecord): PublicEducation {
  const institution = publicRelation(record.institution)
  return {
    kind: 'education',
    slug: text(record.slug),
    title: String(record.title),
    level: (record.level as Education['level']) ?? null,
    programme: text(record.programme),
    faculty: text(record.faculty),
    institution: institution ? toOrganization(institution) : null,
    status: record.status as Education['status'],
    period: toPeriod(record.startDate, record.endDate, record.periodPrecision, { precision: record.endPrecision, unknown: record.endUnknown }),
    onCv: record.showOnCv !== false,
    searchTerms: text(record.searchTerms),
    overview: text(record.overview),
    modules: toModules(record.modules),
    roles: textList(record.roles, 'role'),
  }
}

export async function listExperience(): Promise<PublicExperience[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'experience',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: [RECORD_ORDER, 'role'],
    select: EXPERIENCE_SELECT,
    populate: EXPERIENCE_POPULATE,
  })
  return result.docs.map((doc) => toExperience(assertPublic(doc, 'experience')))
}

export async function listEducation(): Promise<PublicEducation[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'education',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: [RECORD_ORDER, 'title'],
    select: EDUCATION_SELECT,
    populate: EDUCATION_POPULATE,
  })
  return result.docs.map((doc) => toEducation(assertPublic(doc, 'education')))
}

/** A role or an education entry by slug: /experience/[slug] and /education/[slug]. Experience first. */
export async function getRecordEntryBySlug(slug: string): Promise<PublicExperience | PublicEducation | null> {
  if (!SLUG_PATTERN.test(slug)) return null
  const payload = await payloadClient()
  const where = { slug: { equals: slug } }
  const experience = await payload.find({
    collection: 'experience',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: 1,
    pagination: false,
    where,
    select: EXPERIENCE_SELECT,
    populate: EXPERIENCE_POPULATE,
  })
  if (experience.docs[0]) return toExperience(assertPublic(experience.docs[0], 'experience'))
  const education = await payload.find({
    collection: 'education',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: 1,
    pagination: false,
    where,
    select: EDUCATION_SELECT,
    populate: EDUCATION_POPULATE,
  })
  return education.docs[0] ? toEducation(assertPublic(education.docs[0], 'education')) : null
}

/** The roles with a page under /record. Education lives under /education. */
export async function listRecordEntrySlugs(): Promise<string[]> {
  return (await listExperience()).flatMap((entry) => (entry.slug ? [entry.slug] : []))
}

/** One line of the Education list: a school, or a programme the owner also lists there. */
export type PublicStudy = {
  key: string
  title: string
  href: string | null
  institution: string | null
  programme: string | null
  status: string
  period: Period | null
  onCv: boolean
}

/** Schools and the programmes marked "list in Education", latest first. A programme stays one record. */
export function studiesOf(education: PublicEducation[], programmes: PublicProgram[]): PublicStudy[] {
  return [
    ...education.map((entry) => ({
      key: entry.slug ?? entry.title,
      title: entry.title,
      href: entry.slug ? `/education/${entry.slug}` : null,
      institution: entry.institution?.name ?? null,
      programme: entry.programme,
      status: labelFor(EDUCATION_STATUSES, entry.status),
      period: entry.period,
      onCv: entry.onCv,
    })),
    ...programmes
      .filter((programme) => programme.listInEducation)
      .map((programme) => ({
        key: `credential-${programme.id}`,
        title: programme.title,
        href: programme.exhibit && programme.slug ? `/credentials/${programme.slug}` : null,
        institution: programme.issuer?.name ?? null,
        programme: programme.courses.length > 0 ? plural(programme.courses.length, 'course') : null,
        status: labelFor(CREDENTIAL_STATUSES, programme.status),
        period: programme.period,
        onCv: true,
      })),
  ].sort((a, b) => byPeriod(a.period, b.period))
}

export async function listSkills(): Promise<PublicSkill[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'skills',
    ...ANONYMOUS,
    depth: 0,
    limit: LIST_LIMIT,
    pagination: false,
    sort: 'name',
    select: SKILL_SELECT,
  })
  return result.docs.map((doc) => toSkill(assertPublic(doc, 'skill')))
}
