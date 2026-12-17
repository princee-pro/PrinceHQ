import 'server-only'

import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { isMediaVariant, MEDIA_STATIC_DIR, type MediaVariant, SERVABLE_TYPES } from '@/content/media'

import { isEligible, type PublicRecord } from './eligibility'
import { findPublishedGlobal } from './global-read'
import { ANONYMOUS, ELIGIBILITY_FIELDS, payloadClient, text } from './values'

// The public media route (S1 section 5, ADR-0010 D9). An image is served
// only when it is referenced by an eligible, published, public field:
//   - the homepage portrait, while "Show the portrait" is on;
//   - the cover of a published, public project;
//   - the published About portrait.
// The media item itself must be public too. Everything else, including an
// unknown ID, reads as null, so the route answers the same 404 for "does
// not exist" and "not allowed". The file is found from the database record,
// never from a path in the URL, and must resolve inside the media folder.

export type PublicMediaFile = { body: Uint8Array; contentType: string }

const ID_PATTERN = /^[1-9][0-9]{0,9}$/
const MEDIA_FILE_SELECT = { filename: true, mimeType: true, sizes: true, visibility: true } as const

/** Whether a published, public field references this media item right now. */
async function isReferencedPublicly(id: number): Promise<boolean> {
  const payload = await payloadClient()
  const [home, about, covers] = await Promise.all([
    findPublishedGlobal('home', { portrait: true, showPortrait: true }),
    findPublishedGlobal('about', { portrait: true }),
    payload.find({
      collection: 'projects',
      ...ANONYMOUS,
      depth: 0,
      limit: 1,
      pagination: false,
      where: { cover: { equals: id } },
      select: { cover: true, ...ELIGIBILITY_FIELDS },
    }),
  ])
  if (home?.showPortrait === true && home.portrait === id) return true
  if (about?.portrait === id) return true
  return covers.docs.some((doc) => isEligible(doc, 'versioned') && (doc as PublicRecord).cover === id)
}

async function findPublicMedia(id: number): Promise<PublicRecord | null> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'media',
    ...ANONYMOUS,
    depth: 0,
    limit: 1,
    pagination: false,
    where: { id: { equals: id } },
    select: MEDIA_FILE_SELECT,
  })
  const doc = result.docs[0]
  return isEligible(doc, 'unversioned') ? doc : null
}

/** The stored file name and type of one variant, from the record. */
function variantFile(media: PublicRecord, variant: MediaVariant): { filename: string; mimeType: string } | null {
  const source =
    variant === 'original'
      ? media
      : typeof media.sizes === 'object' && media.sizes !== null
        ? (media.sizes as Record<string, PublicRecord | undefined>)[variant]
        : undefined
  const filename = text(source?.filename)
  const mimeType = text(source?.mimeType)
  return filename && mimeType ? { filename, mimeType } : null
}

/** The file's absolute path, or null when the name could leave the media folder. */
export function resolveInsideMediaDir(filename: string, root = path.resolve(MEDIA_STATIC_DIR)): string | null {
  if (filename !== path.basename(filename) || filename === '.' || filename === '..' || /[\\/\0]/.test(filename)) return null
  const resolved = path.resolve(root, filename)
  return resolved.startsWith(root + path.sep) ? resolved : null
}

/** The bytes and type of one variant of a publicly referenced image, or null. */
export async function readPublicMediaFile(idParam: string, variantParam: string): Promise<PublicMediaFile | null> {
  if (!ID_PATTERN.test(idParam) || !isMediaVariant(variantParam)) return null
  const id = Number(idParam)
  if (!(await isReferencedPublicly(id))) return null
  const media = await findPublicMedia(id)
  if (!media) return null
  const file = variantFile(media, variantParam)
  if (!file || !SERVABLE_TYPES.has(file.mimeType)) return null
  const resolved = resolveInsideMediaDir(file.filename)
  if (!resolved) return null
  try {
    return { body: new Uint8Array(await readFile(resolved)), contentType: file.mimeType }
  } catch {
    return null
  }
}
