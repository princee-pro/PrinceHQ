import 'server-only'

import type { Education, Experience } from '@/payload-types'

import { type PublicBlock, toPublicBlocks } from './blocks'
import { listCredentialsGrouped } from './credentials'
import { assertPublic, type PublicRecord, publicRelation } from './eligibility'
import { listProjects } from './projects'
import {
  ANONYMOUS,
  DEPTH,
  ELIGIBILITY_FIELDS,
  httpUrl,
  LIST_LIMIT,
  MEDIA_SELECT,
  ORGANIZATION_SELECT,
  payloadClient,
  type PublicMedia,
  type PublicOrganization,
  type PublicPeriod,
  type PublicSkill,
  SKILL_SELECT,
  SLUG_PATTERN,
  text,
  textList,
  toMedia,
  toOrganization,
  toPeriod,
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
  period: PublicPeriod | null
  location: string | null
  mode: Experience['mode'] | null
  titles: string[]
  summary: string | null
  methods: string[]
  stack: PublicSkill[]
  blocks: PublicBlock[]
  confidentiality: string | null
  referencesOnRequest: boolean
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
  period: PublicPeriod | null
  modules: string[]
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
  startDate: true,
  endDate: true,
  periodPrecision: true,
  location: true,
  mode: true,
  titles: true,
  summary: true,
  methods: true,
  stack: true,
  blocks: true,
  confidentiality: true,
  referencesOnRequest: true,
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
  startDate: true,
  endDate: true,
  periodPrecision: true,
  modules: true,
  roles: true,
  ...ELIGIBILITY_FIELDS,
} as const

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
    period: toPeriod(record),
    location: text(record.location),
    mode: (record.mode as Experience['mode']) ?? null,
    titles: textList(record.titles, 'title'),
    summary: text(record.summary),
    methods: textList(record.methods, 'method'),
    stack: toSkills(record.stack),
    blocks: toPublicBlocks(record.blocks),
    confidentiality: text(record.confidentiality),
    referencesOnRequest: record.referencesOnRequest === true,
  }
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
    period: toPeriod(record),
    modules: textList(record.modules, 'name'),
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
    sort: '-startDate',
    select: EXPERIENCE_SELECT,
    populate: { organizations: ORGANIZATION_SELECT, skills: SKILL_SELECT, media: MEDIA_SELECT },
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
    sort: '-startDate',
    select: EDUCATION_SELECT,
    populate: { organizations: ORGANIZATION_SELECT },
  })
  return result.docs.map((doc) => toEducation(assertPublic(doc, 'education')))
}

/** A role or an education entry by slug: /record/[slug]. Experience first. */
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
    populate: { organizations: ORGANIZATION_SELECT, skills: SKILL_SELECT, media: MEDIA_SELECT },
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
    populate: { organizations: ORGANIZATION_SELECT },
  })
  return education.docs[0] ? toEducation(assertPublic(education.docs[0], 'education')) : null
}

export async function listRecordEntrySlugs(): Promise<string[]> {
  const [experience, education] = await Promise.all([listExperience(), listEducation()])
  return [...experience, ...education].flatMap((entry) => (entry.slug ? [entry.slug] : []))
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

// The Record's timeline (P2-01 section 1): one item per dated entry, in four lanes.
export type TimelineLane = 'education' | 'work' | 'credentials' | 'projects'
export type TimelineItem = {
  lane: TimelineLane
  title: string
  detail: string | null
  start: string
  end: string | null
  precision: 'month' | 'year'
  ongoing: boolean
  href: string | null
}

export async function listTimeline(): Promise<TimelineItem[]> {
  const [experience, education, credentials, projects] = await Promise.all([
    listExperience(),
    listEducation(),
    listCredentialsGrouped(),
    listProjects(),
  ])
  const items: TimelineItem[] = []
  for (const entry of experience) {
    if (!entry.period) continue
    items.push({
      lane: 'work',
      title: entry.role,
      detail: entry.confidentialOrganization ? 'Confidential organisation' : (entry.organization?.name ?? null),
      ...entry.period,
      ongoing: entry.period.end === null,
      href: entry.slug ? `/record/${entry.slug}` : null,
    })
  }
  for (const entry of education) {
    if (!entry.period) continue
    items.push({
      lane: 'education',
      title: entry.title,
      detail: entry.institution?.name ?? null,
      ...entry.period,
      ongoing: entry.period.end === null,
      href: entry.slug ? `/record/${entry.slug}` : null,
    })
  }
  const allCredentials = [
    ...credentials.programs,
    ...credentials.programs.flatMap((program) => program.courses),
    ...credentials.standalone,
  ]
  for (const credential of allCredentials) {
    if (!credential.completedOn) continue
    items.push({
      lane: 'credentials',
      title: credential.title,
      detail: credential.issuer?.name ?? null,
      start: credential.completedOn,
      end: credential.completedOn,
      precision: 'month',
      ongoing: false,
      href: credential.exhibit && credential.slug ? `/archive/${credential.slug}` : '/archive',
    })
  }
  for (const project of projects) {
    if (!project.period) continue
    items.push({
      lane: 'projects',
      title: project.title,
      detail: project.summary,
      ...project.period,
      ongoing: project.period.end === null,
      href: `/work/${project.slug}`,
    })
  }
  return items.sort((a, b) => a.start.localeCompare(b.start))
}
