import 'server-only'

import type { Education, Experience } from '@/payload-types'

import { type PublicBlock, toPublicBlocks } from './blocks'
import { assertPublic, type PublicRecord, publicRelation } from './eligibility'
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
  type PublicSkill,
  RECORD_ORDER,
  SKILL_SELECT,
  SLUG_PATTERN,
  text,
  textList,
  toMedia,
  toOrganization,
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
    sort: [RECORD_ORDER, 'role'],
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
    sort: [RECORD_ORDER, 'title'],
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
