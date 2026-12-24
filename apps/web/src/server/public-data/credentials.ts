import 'server-only'


import type { Period } from '@/content/format'
import type { Credential } from '@/payload-types'

import type { Reader } from '../preview'
import { assertPublic, type PublicRecord, publicRelation, publicRelations } from './eligibility'
import {
  ANONYMOUS,
  DEPTH,
  ELIGIBILITY_FIELDS,
  httpUrl,
  IMAGE_SELECT,
  LIST_LIMIT,
  ORGANIZATION_SELECT,
  payloadClient,
  PROJECT_REF_SELECT,
  type PublicImage,
  type PublicOrganization,
  type PublicRef,
  type PublicSkill,
  SKILL_SELECT,
  SLUG_PATTERN,
  text,
  textList,
  toImage,
  toOrganization,
  toPeriod,
  toRef,
  toSkills,
} from './values'

export type PublicCredential = {
  id: number
  slug: string | null
  title: string
  kind: Credential['kind']
  status: Credential['status']
  issuer: PublicOrganization | null
  completedOn: string | null
  /** Set when the owner recorded a start: a programme that ran over several months. */
  period: Period | null
  narrative: string | null
  /** The owner also lists it under Education (one record, one page). */
  listInEducation: boolean
  credentialId: string | null
  verificationUrl: string | null
  /** True when the credential has its own exhibit page in the archive. */
  exhibit: boolean
  /** S2: the certificate itself, while this credential and the image are public. */
  certificate: PublicImage | null
  syllabus: string[]
  skills: PublicSkill[]
  searchTerms: string | null
}
export type PublicProgram = PublicCredential & { courses: PublicCredential[] }
export type PublicCredentialGroups = { programs: PublicProgram[]; standalone: PublicCredential[] }

export type PublicCredentialExhibit = PublicCredential & {
  relatedProjects: PublicRef[]
  /** The programme a course belongs to; `slug` is null unless the programme has its own exhibit page. */
  program: { title: string; slug: string | null } | null
  courses: PublicCredential[]
}

const CREDENTIAL_SELECT = {
  title: true,
  slug: true,
  kind: true,
  parent: true,
  issuer: true,
  status: true,
  completedOn: true,
  startedOn: true,
  narrative: true,
  listInEducation: true,
  publishCredentialId: true,
  verificationUrl: true,
  exhibit: true,
  certificateImage: true,
  syllabus: true,
  skills: true,
  searchTerms: true,
  ...ELIGIBILITY_FIELDS,
} as const

async function readCredentialIds(payload: Reader, records: PublicRecord[]): Promise<Map<number, string | null>> {
  const ids = records.filter((record) => record.publishCredentialId === true).map((record) => Number(record.id))
  if (ids.length === 0) return new Map()

  const { docs } = await payload.find({
    collection: 'credentials',
    ...ANONYMOUS,
    depth: 0,
    pagination: false,
    where: { id: { in: ids }, publishCredentialId: { equals: true } },
    select: { credentialId: true, publishCredentialId: true, ...ELIGIBILITY_FIELDS },
  })
  const values = new Map<number, string | null>()
  for (const doc of docs) {
    const record = assertPublic(doc, 'credential')
    if (record.publishCredentialId === true) values.set(Number(record.id), text(record.credentialId))
  }
  return values
}

function toCredential(record: PublicRecord, credentialIds: Map<number, string | null>): PublicCredential {
  const issuer = publicRelation(record.issuer)
  const slug = text(record.slug)
  return {
    id: Number(record.id),
    slug,
    title: String(record.title),
    kind: record.kind as Credential['kind'],
    status: record.status as Credential['status'],
    issuer: issuer ? toOrganization(issuer) : null,
    completedOn: text(record.completedOn),
    period: toPeriod(record.startedOn, record.completedOn, 'month'),
    narrative: text(record.narrative),
    listInEducation: record.kind === 'program' && record.listInEducation === true,
    // Belt and braces: field access already hides it unless the flag is set.
    credentialId: record.publishCredentialId === true ? (credentialIds.get(Number(record.id)) ?? null) : null,
    verificationUrl: httpUrl(record.verificationUrl),
    exhibit: record.exhibit === true && slug !== null,
    certificate: toImage(record.certificateImage),
    syllabus: textList(record.syllabus, 'topic'),
    skills: toSkills(record.skills),
    searchTerms: text(record.searchTerms),
  }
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
    select: CREDENTIAL_SELECT,
    populate: { organizations: ORGANIZATION_SELECT, credentials: ELIGIBILITY_FIELDS, media: IMAGE_SELECT, skills: SKILL_SELECT },
  })
  const records = result.docs.map((doc) => assertPublic(doc, 'credential'))
  const credentialIds = await readCredentialIds(payload, records)

  const programs: PublicProgram[] = records
    .filter((record) => record.kind === 'program')
    .map((record) => ({ ...toCredential(record, credentialIds), courses: [] }))
  const programsById = new Map(programs.map((program) => [program.id, program]))
  const standalone: PublicCredential[] = []

  for (const record of records) {
    if (record.kind === 'program') continue
    // A course under a private or unpublished program is shown on its own;
    // the private program is never named (ADR-0008 R9).
    const parent = record.kind === 'course' ? publicRelation(record.parent) : null
    const program = parent ? programsById.get(Number(parent.id)) : undefined
    if (program) program.courses.push(toCredential(record, credentialIds))
    else standalone.push(toCredential(record, credentialIds))
  }
  return { programs, standalone }
}

/** A credential's exhibit page: only for published, public credentials marked "exhibit". */
export async function getCredentialBySlug(slug: string): Promise<PublicCredentialExhibit | null> {
  if (!SLUG_PATTERN.test(slug)) return null
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'credentials',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
    select: { ...CREDENTIAL_SELECT, relatedProjects: true },
    populate: {
      organizations: ORGANIZATION_SELECT,
      skills: SKILL_SELECT,
      projects: PROJECT_REF_SELECT,
      credentials: { title: true, slug: true, exhibit: true, ...ELIGIBILITY_FIELDS },
      media: IMAGE_SELECT,
    },
  })
  const doc = result.docs[0]
  if (!doc) return null
  const record = assertPublic(doc, 'credential')
  if (record.exhibit !== true || !text(record.slug)) return null

  const parent = record.kind === 'course' ? publicRelation(record.parent) : null
  const courses =
    record.kind === 'program'
      ? (
          await payload.find({
            collection: 'credentials',
            ...ANONYMOUS,
            depth: DEPTH,
            limit: LIST_LIMIT,
            pagination: false,
            sort: 'title',
            where: { parent: { equals: Number(record.id) } },
            select: CREDENTIAL_SELECT,
            populate: { organizations: ORGANIZATION_SELECT, credentials: ELIGIBILITY_FIELDS, media: IMAGE_SELECT, skills: SKILL_SELECT },
          })
        ).docs.map((course) => assertPublic(course, 'credential'))
      : []
  const credentialIds = await readCredentialIds(payload, [record, ...courses])

  return {
    ...toCredential(record, credentialIds),
    relatedProjects: publicRelations(record.relatedProjects).map(toRef),
    program: parent
      ? { title: String(parent.title), slug: parent.exhibit === true ? text(parent.slug) : null }
      : null,
    courses: courses.map((course) => toCredential(course, credentialIds)),
  }
}

export async function listCredentialExhibitSlugs(): Promise<string[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'credentials',
    ...ANONYMOUS,
    depth: 0,
    limit: LIST_LIMIT,
    pagination: false,
    where: { exhibit: { equals: true } },
    select: { slug: true, exhibit: true, ...ELIGIBILITY_FIELDS },
  })
  return result.docs.flatMap((doc) => {
    const slug = text(assertPublic(doc, 'credential').slug)
    return slug ? [slug] : []
  })
}
