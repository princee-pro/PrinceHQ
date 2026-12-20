import { constants } from 'node:fs'
import { lstat, open, realpath } from 'node:fs/promises'
import { basename, extname, isAbsolute, relative, resolve } from 'node:path'

import type { Payload } from 'payload'

// `pnpm attach:certificates <folder>` (S2 part C). The folder holds
// map.json, `[{ "credential": "<slug>", "file": "<name>.webp" }]`, and the
// images it names. Every entry is checked before anything is written: an
// unknown slug, a file outside the folder, a link, a missing file or a type
// Media does not accept refuses the whole run. Then each image is uploaded to
// Media and set as its credential's certificateImage, as a draft change:
// nothing is published, and the live site changes only when the owner
// publishes the credential. The media item is public, which serves nothing
// by itself: the media route also needs a published, public credential that
// uses it. An entry whose credential already has a certificate is skipped.

export const MAP_FILE = 'map.json'

const MIME_TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.avif': 'image/avif',
}
const quiet = { context: { disableRevalidate: true } } as const

export class AttachRefusedError extends Error {
  constructor(readonly problems: string[]) {
    super(`the certificate map has ${problems.length} problem${problems.length === 1 ? '' : 's'}`)
    this.name = 'AttachRefusedError'
  }
}

export type AttachOutcome = { credential: string; file: string; result: 'attached' | 'skipped' }
export type AttachReport = { outcomes: AttachOutcome[] }

/** One valid map entry, with its position in map.json for the report. */
type Entry = { index: number; credential: string; file: string }
type Checked = Entry & { path: string; mimetype: string; id: number; title: string }

const inside = (base: string, target: string) => {
  const rel = relative(base, target)
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
}

/** A regular file, not a link, whose real path lies inside the real folder; else null. */
async function containedFile(root: string, file: string): Promise<string | null> {
  if (isAbsolute(file)) return null
  const path = resolve(root, file)
  if (!inside(root, path)) return null
  try {
    const stat = await lstat(path)
    if (stat.isSymbolicLink() || !stat.isFile()) return null
    const real = await realpath(path)
    return inside(root, real) ? real : null
  } catch {
    return null
  }
}

/** The bytes of a checked file, read through a handle that does not follow links. */
async function readChecked(path: string): Promise<Buffer> {
  const handle = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0))
  try {
    return await handle.readFile()
  } finally {
    await handle.close()
  }
}

async function readMap(root: string): Promise<unknown> {
  const path = await containedFile(root, MAP_FILE)
  if (!path) throw new AttachRefusedError([`${MAP_FILE}: MAP_MISSING`])
  try {
    return JSON.parse((await readChecked(path)).toString('utf8')) as unknown
  } catch {
    throw new AttachRefusedError([`${MAP_FILE}: MAP_INVALID_JSON`])
  }
}

function entriesOf(value: unknown, problems: string[]): Entry[] {
  if (!Array.isArray(value)) {
    problems.push(`${MAP_FILE}: MAP_NOT_A_LIST`)
    return []
  }
  const entries: Entry[] = []
  value.forEach((item: unknown, index) => {
    const record = typeof item === 'object' && item !== null && !Array.isArray(item) ? (item as Record<string, unknown>) : null
    const keys = record ? Object.keys(record).sort().join(',') : ''
    if (!record || keys !== 'credential,file' || typeof record.credential !== 'string' || typeof record.file !== 'string') {
      problems.push(`${MAP_FILE}[${index}]: ENTRY_INVALID`)
      return
    }
    entries.push({ index, credential: record.credential, file: record.file })
  })
  return entries
}

async function check(payload: Payload, root: string, entries: Entry[], problems: string[]): Promise<Checked[]> {
  const checked: Checked[] = []
  const seen = new Set<string>()
  for (const entry of entries) {
    const at = `${MAP_FILE}[${entry.index}] (${entry.credential})`
    if (seen.has(entry.credential)) problems.push(`${at}: DUPLICATE_CREDENTIAL`)
    seen.add(entry.credential)

    const found = await payload.find({
      collection: 'credentials',
      where: { slug: { equals: entry.credential } },
      draft: true,
      depth: 0,
      limit: 1,
      pagination: false,
      overrideAccess: true,
      select: { title: true },
    })
    const credential = found.docs[0]
    if (!credential) problems.push(`${at}: UNKNOWN_CREDENTIAL`)

    const path = await containedFile(root, entry.file)
    const mimetype = MIME_TYPES[extname(entry.file).toLowerCase()]
    if (!path) problems.push(`${at}: FILE_OUTSIDE_FOLDER_OR_MISSING`)
    else if (!mimetype) problems.push(`${at}: FILE_TYPE_INVALID`)

    if (credential && path && mimetype) checked.push({ ...entry, path, mimetype, id: credential.id, title: credential.title })
  }
  return checked
}

/** Checks the whole map, then attaches each certificate as a draft change. */
export async function attachCertificates(payload: Payload, folder: string): Promise<AttachReport> {
  let root: string
  try {
    root = await realpath(folder)
    if (!(await lstat(root)).isDirectory()) throw new Error('not a folder')
  } catch {
    throw new AttachRefusedError(['folder: FOLDER_MISSING'])
  }

  const problems: string[] = []
  const entries = entriesOf(await readMap(root), problems)
  const checked = await check(payload, root, entries, problems)
  if (problems.length > 0) throw new AttachRefusedError(problems)

  const report: AttachReport = { outcomes: [] }
  for (const entry of checked) {
    // The latest version, draft or published: a certificate set in either counts as attached.
    const latest = await payload.findByID({ collection: 'credentials', id: entry.id, draft: true, depth: 0, overrideAccess: true })
    if (latest.certificateImage) {
      report.outcomes.push({ credential: entry.credential, file: entry.file, result: 'skipped' })
      continue
    }
    const data = await readChecked(entry.path)
    // Media re-encodes every upload, which strips EXIF and other metadata.
    const media = await payload.create({
      collection: 'media',
      data: { alt: `The certificate for ${entry.title}`, visibility: 'public' },
      file: { data, mimetype: entry.mimetype, name: basename(entry.path), size: data.length },
      overrideAccess: true,
      ...quiet,
    })
    await payload.update({
      collection: 'credentials',
      id: entry.id,
      data: { certificateImage: media.id },
      draft: true,
      overrideAccess: true,
      ...quiet,
    })
    report.outcomes.push({ credential: entry.credential, file: entry.file, result: 'attached' })
  }
  return report
}

/** The fixed-format report: a summary line, then one line per entry in map order. */
export function formatAttachReport(report: AttachReport): string {
  const count = (result: AttachOutcome['result']) => report.outcomes.filter((outcome) => outcome.result === result).length
  return [
    `Certificates: attached ${count('attached')}, skipped ${count('skipped')}. Nothing was published: each certificate is a draft change to its credential.`,
    ...report.outcomes.map(
      (outcome) => `  ${outcome.result.padEnd(9)}${outcome.credential}  ${outcome.result === 'attached' ? outcome.file : 'already attached'}`,
    ),
  ].join('\n')
}
