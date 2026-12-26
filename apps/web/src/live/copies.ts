import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import type { Payload } from 'payload'

import { FILES_STATIC_DIR, mayDownload } from '@/content/materials'
import { MEDIA_STATIC_DIR } from '@/content/media'

// The files a visitor can get, copied to where the live site reads them
// (ADR-0033). The originals stay on the owner's computer: only a public
// picture and a file that is offered for download are ever copied, and a copy
// goes when they are no longer that. No 'server-only' here: the script and the
// hooks load it.

export type Folder = 'media' | 'files'
type Copy = { folder: Folder; name: string }
export type CopyReport = { kept: number; added: string[]; removed: string[]; missing: string[] }

type Queryable = { query: (sql: string, values?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> }
export const poolOf = (payload: Payload): Queryable => (payload.db as unknown as { pool: Queryable }).pool

const FOLDERS: Record<Folder, string> = { media: MEDIA_STATIC_DIR, files: FILES_STATIC_DIR }
const plain = (name: unknown): name is string => typeof name === 'string' && name !== '' && name === path.basename(name) && !name.startsWith('.')

/** Every file of a public picture, and every file a published material offers. */
export async function wantedCopies(payload: Payload): Promise<Copy[]> {
  const all = { depth: 0, limit: 5000, pagination: false, overrideAccess: true } as const
  const [media, materials] = await Promise.all([
    payload.find({ collection: 'media', ...all, where: { visibility: { equals: 'public' } } }),
    payload.find({ collection: 'materials', ...all, where: { and: [{ visibility: { equals: 'public' } }, { _status: { equals: 'published' } }, { offerDownload: { equals: true } }] } }),
  ])
  const pictures = media.docs.flatMap((doc) => [doc.filename, ...Object.values(doc.sizes ?? {}).map((size) => size?.filename)].filter(plain).map((name): Copy => ({ folder: 'media', name })))
  const offered = materials.docs.flatMap((doc) => (typeof doc.file === 'number' ? [{ id: doc.file, doc }] : []))
  const files = offered.length > 0 ? (await payload.find({ collection: 'files', ...all, where: { id: { in: offered.map(({ id }) => id) } } })).docs : []
  const downloads = files.filter((file) => offered.some(({ id, doc }) => id === file.id && mayDownload(doc, file.sha256))).flatMap((file): Copy[] => (plain(file.filename) ? [{ folder: 'files', name: file.filename }] : []))
  return [...new Map([...pictures, ...downloads].map((copy) => [`${copy.folder}/${copy.name}`, copy])).values()]
}

/**
 * Makes the copies what they should be. A file that is not on this computer is
 * reported and its copy stays: a folder that is not there must never empty the
 * site. Null when this database is not prepared for a live site.
 */
export async function syncCopies(payload: Payload, root = process.cwd()): Promise<CopyReport | null> {
  const pool = poolOf(payload)
  if ((await pool.query(`SELECT to_regclass('live.stored_files') AS here`)).rows[0]?.here === null) return null
  const wanted = await wantedCopies(payload)
  const there = new Map((await pool.query('SELECT folder, name, sha256 FROM live.stored_files')).rows.map((row) => [`${row.folder}/${row.name}`, String(row.sha256)]))
  const report: CopyReport = { kept: 0, added: [], removed: [], missing: [] }
  for (const { folder, name } of wanted) {
    const key = `${folder}/${name}`
    const bytes = await readFile(path.join(root, FOLDERS[folder], name)).catch(() => null)
    if (!bytes) report.missing.push(key)
    else {
      const sha256 = createHash('sha256').update(bytes).digest('hex')
      if (there.get(key) === sha256) report.kept += 1
      else {
        await pool.query('INSERT INTO live.stored_files (folder, name, sha256, bytes) VALUES ($1, $2, $3, $4) ON CONFLICT (folder, name) DO UPDATE SET sha256 = excluded.sha256, bytes = excluded.bytes, kept_at = now()', [folder, name, sha256, bytes])
        report.added.push(key)
      }
    }
    there.delete(key)
  }
  for (const key of there.keys()) {
    const [folder, ...rest] = key.split('/')
    await pool.query('DELETE FROM live.stored_files WHERE folder = $1 AND name = $2', [folder, rest.join('/')])
    report.removed.push(key)
  }
  return report
}

/** A copy, checked against its fingerprint. Null when there is none, or no such table. */
export async function readCopy(payload: Payload, folder: Folder, name: string): Promise<Uint8Array | null> {
  if (!plain(name)) return null
  try {
    const { rows } = await poolOf(payload).query('SELECT sha256, bytes FROM live.stored_files WHERE folder = $1 AND name = $2', [folder, name])
    const bytes = rows[0]?.bytes
    return bytes instanceof Uint8Array && createHash('sha256').update(bytes).digest('hex') === rows[0].sha256 ? new Uint8Array(bytes) : null
  } catch {
    return null
  }
}
