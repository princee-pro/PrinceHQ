import 'server-only'

import { createHash } from 'node:crypto'
import path from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

import { machineDate } from '@/content/format'
import { downloadPath, FILES_STATIC_DIR, fileType, mayDownload } from '@/content/materials'
import { readCopy } from '@/live/copies'
import type { Material } from '@/payload-types'

import { assertPublic, isEligible, type PublicRecord } from './eligibility'
import { readContainedFile } from './media'
import { ANONYMOUS, ELIGIBILITY_FIELDS, LIST_LIMIT, number, payloadClient, SLUG_PATTERN, text, textList } from './values'

// Material a visitor can read about and take home (ADR-0024). The record is
// public like any other. Its file is not: the download asks the record again,
// on every request, whether the owner still offers it, and sends the bytes
// only when they are exactly the ones he checked.

export type PublicMaterial = {
  slug: string
  title: string
  kind: Material['kind']
  summary: string | null
  version: string | null
  /** Year and month. */
  date: string | null
  facts: { label: string; value: string }[]
  contents: { part: string; says: string | null }[]
  limits: string[]
  terms: string | null
  /** Null unless the owner offers it. */
  download: { url: string; name: string; type: string; bytes: number; sha256: string } | null
}

const OFFER_FIELDS = { offerDownload: true, checkedPrivacy: true, checkedLicence: true, checkedPublication: true, checkedSha256: true } as const

export const MATERIAL_SELECT = {
  title: true,
  slug: true,
  kind: true,
  summary: true,
  version: true,
  versionDate: true,
  facts: true,
  contents: true,
  limits: true,
  terms: true,
  file: true,
  fileName: true,
  fileBytes: true,
  ...OFFER_FIELDS,
  ...ELIGIBILITY_FIELDS,
} as const

const rows = (value: unknown): PublicRecord[] => (Array.isArray(value) ? value.filter((row): row is PublicRecord => typeof row === 'object' && row !== null) : [])

export function toMaterial(record: PublicRecord): PublicMaterial {
  const name = text(record.fileName)
  const type = name ? fileType(name) : null
  // An anonymous read sees that there is a file, never the file itself.
  const offered = name && type && record.file && mayDownload(record, record.checkedSha256)
  const date = text(record.versionDate)
  return {
    slug: String(record.slug),
    title: String(record.title),
    kind: record.kind as Material['kind'],
    summary: text(record.summary),
    version: text(record.version),
    date: date ? machineDate(date, 'month') : null,
    facts: rows(record.facts).flatMap((row) => {
      const [label, value] = [text(row.label), text(row.value)]
      return label && value ? [{ label, value }] : []
    }),
    contents: rows(record.contents).flatMap((row) => {
      const part = text(row.part)
      return part ? [{ part, says: text(row.says) }] : []
    }),
    limits: textList(record.limits, 'limit'),
    terms: text(record.terms),
    download: offered ? { url: downloadPath(String(record.slug)), name, type: type.name, bytes: number(record.fileBytes) ?? 0, sha256: String(record.checkedSha256) } : null,
  }
}

/** The CV file the owner offers, or null: the CV page itself is always there. */
export async function getCvMaterial(): Promise<PublicMaterial | null> {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'materials',
    ...ANONYMOUS,
    depth: 0,
    limit: LIST_LIMIT,
    pagination: false,
    sort: '-versionDate',
    where: { kind: { equals: 'cv' } },
    select: MATERIAL_SELECT,
  })
  return docs.map((doc) => toMaterial(assertPublic(doc, 'material'))).find((material) => material.download !== null) ?? null
}

export type PublicDownload = { body: Uint8Array; filename: string; contentType: string }

/** The file of a material, or null for every reason there can be. */
export async function readPublicDownload(slug: string, root = path.resolve(FILES_STATIC_DIR)): Promise<PublicDownload | null> {
  if (!SLUG_PATTERN.test(slug)) return null
  // Not through payloadClient(): a download is never a preview.
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'materials',
    ...ANONYMOUS,
    depth: 0,
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
    select: { file: true, ...OFFER_FIELDS, ...ELIGIBILITY_FIELDS },
  })
  const material: unknown = docs[0]
  if (!isEligible(material, 'versioned') || typeof material.file !== 'number') return null
  // The one read past access control here: a file has no anonymous read at
  // all, and the record above has just allowed exactly this one.
  const file = (await payload.findByID({
    collection: 'files',
    id: material.file,
    depth: 0,
    overrideAccess: true,
    disableErrors: true,
    select: { filename: true, sha256: true },
  })) as PublicRecord | null
  const filename = text(file?.filename)
  const type = filename ? fileType(filename) : null
  if (!file || !filename || !type || !mayDownload(material, file.sha256)) return null
  const body = (await readContainedFile(filename, root)) ?? (await readCopy(payload, 'files', filename))
  if (!body || createHash('sha256').update(body).digest('hex') !== file.sha256) return null
  return { body, filename, contentType: type.type }
}
