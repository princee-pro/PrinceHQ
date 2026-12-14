import 'server-only'

import type { Credential } from '@/payload-types'

import { assertPublic, type PublicRecord, publicRelation, publicRelations } from './eligibility'
import {
  ANONYMOUS,
  DEPTH,
  ELIGIBILITY_FIELDS,
  httpUrl,
  LIST_LIMIT,
  ORGANIZATION_SELECT,
  payloadClient,
  PROJECT_REF_SELECT,
  type PublicOrganization,
  type PublicRef,
  type PublicSkill,
  SKILL_SELECT,
  SLUG_PATTERN,
  text,
  textList,
  toOrganization,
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
  credentialId: string | null
  verificationUrl: string | null
  /** True when the credential has its own exhibit page in the archive. */
  exhibit: boolean
}
export type PublicProgram = PublicCredential & { courses: PublicCredential[] }
export type PublicCredentialGroups = { programs: PublicProgram[]; standalone: PublicCredential[] }

export type PublicCredentialExhibit = PublicCredential & {
  syllabus: string[]
  skills: PublicSkill[]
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
  credentialId: true,
  publishCredentialId: true,
  verificationUrl: true,
  exhibit: true,
  ...ELIGIBILITY_FIELDS,
} as const

function toCredential(record: PublicRecord): PublicCredential {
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
    // Belt and braces: field access already hides it unless the flag is set.
    credentialId: record.publishCredentialId === true ? text(record.credentialId) : null,
    verificationUrl: httpUrl(record.verificationUrl),
    exhibit: record.exhibit === true && slug !== null,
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
    select: { ...CREDENTIAL_SELECT, syllabus: true, skills: true, relatedProjects: true },
    populate: {
      organizations: ORGANIZATION_SELECT,
      skills: SKILL_SELECT,
      projects: PROJECT_REF_SELECT,
      credentials: { title: true, slug: true, exhibit: true, ...ELIGIBILITY_FIELDS },
    },
  })
  const doc = result.docs[0]
  if (!doc) return null
  const record = assertPublic(doc, 'credential')
  const credential = toCredential(record)
  if (!credential.exhibit) return null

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
            where: { parent: { equals: credential.id } },
            select: CREDENTIAL_SELECT,
            populate: { organizations: ORGANIZATION_SELECT, credentials: ELIGIBILITY_FIELDS },
          })
        ).docs.map((course) => toCredential(assertPublic(course, 'credential')))
      : []

  return {
    ...credential,
    syllabus: textList(record.syllabus, 'topic'),
    skills: toSkills(record.skills),
    relatedProjects: publicRelations(record.relatedProjects).map(toRef),
    program: parent
      ? { title: String(parent.title), slug: parent.exhibit === true ? text(parent.slug) : null }
      : null,
    courses,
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
