import 'server-only'

import { lstat, readFile, realpath } from 'node:fs/promises'
import path from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

import { isMediaVariant, MEDIA_STATIC_DIR, type MediaVariant, SERVABLE_TYPES } from '@/content/media'
import { readCopy } from '@/live/copies'

import { isEligible, type PublicRecord } from './eligibility'
import { findPublishedGlobal } from './global-read'
import { getAbout } from './globals'
import { listProjectsInFull } from './projects'
import { listExperience } from './record'
import { remembered } from './remembered'
import { listOwnPagesInFull } from './own-pages'
import { listRoomsInFull } from './rooms'
import { ANONYMOUS, ELIGIBILITY_FIELDS, payloadClient, text } from './values'
import { listPublicationsInFull } from './publications'
import { listNotesInFull } from './writing'

// The public media route (S1 section 5, ADR-0010 D9). An image is served
// only when it is referenced by an eligible, published, public field:
//   - the homepage portrait and its drawn side, while "Show the portrait" is on;
//   - the cover of a published, public project;
//   - the published About portrait;
//   - the certificate image of a published, public credential (S2);
//   - a picture among the blocks of a published, public page (S7-D).
// The media item itself must be public too. Everything else, including an
// unknown ID, reads as null, so the route answers the same 404 for "does
// not exist" and "not allowed". The file is found from the database record,
// never from a path in the URL, and must lie inside the media folder on the
// real filesystem, not through a link.

export type PublicMediaFile = { body: Uint8Array; contentType: string }

const ID_PATTERN = /^[1-9][0-9]{0,9}$/
const MEDIA_FILE_SELECT = { filename: true, mimeType: true, sizes: true, visibility: true } as const

/** The pictures among the blocks of the pages a visitor can open. Read the way the pages read them, so what is shown is what is served. */
const blockPictures = (): Promise<Set<number>> =>
  remembered('block-pictures', async () => {
    const [projects, rooms, own, notes, publications, experience, about] = await Promise.all([listProjectsInFull(), listRoomsInFull(), listOwnPagesInFull(), listNotesInFull(), listPublicationsInFull(), listExperience(), getAbout()])
    const blocks = [...projects, ...rooms, ...own, ...notes, ...publications, ...experience, ...(about ? [about] : [])].flatMap((page) => page.blocks)
    return new Set(blocks.flatMap((block) => (block.type === 'figure' ? [Number(block.image.full.url.split('/')[2])] : [])))
  })

/** Whether a published, public field references this media item right now. */
async function isReferencedPublicly(id: number): Promise<boolean> {
  const payload = await payloadClient()
  const [home, about, covers, certificates] = await Promise.all([
    findPublishedGlobal('home', { portrait: true, portraitDrawing: true, showPortrait: true }),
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
    payload.find({
      collection: 'credentials',
      ...ANONYMOUS,
      depth: 0,
      limit: 1,
      pagination: false,
      where: { certificateImage: { equals: id } },
      select: { certificateImage: true, ...ELIGIBILITY_FIELDS },
    }),
  ])
  if (home?.showPortrait === true && (home.portrait === id || home.portraitDrawing === id)) return true
  if (about?.portrait === id) return true
  if (covers.docs.some((doc) => isEligible(doc, 'versioned') && (doc as PublicRecord).cover === id)) return true
  if (certificates.docs.some((doc) => isEligible(doc, 'versioned') && (doc as PublicRecord).certificateImage === id)) return true
  return (await blockPictures()).has(id)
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

/**
 * The bytes of a stored file, only when it is physically inside the media
 * folder (S1-V finding 2): the name must pass the lexical check above, the
 * file must be a regular file and not a symbolic link or junction (lstat),
 * and its real path must lie inside the real path of the folder (realpath).
 * Every refusal and every error is null.
 */
export async function readContainedFile(filename: string, root = path.resolve(MEDIA_STATIC_DIR)): Promise<Uint8Array | null> {
  const resolved = resolveInsideMediaDir(filename, root)
  if (!resolved) return null
  try {
    const stats = await lstat(resolved)
    if (stats.isSymbolicLink() || !stats.isFile()) return null
    const [realRoot, realFile] = await Promise.all([realpath(root), realpath(resolved)])
    if (!realFile.startsWith(realRoot + path.sep)) return null
    return new Uint8Array(await readFile(realFile))
  } catch {
    return null
  }
}

/**
 * The bytes and type of one variant of a publicly referenced image, or null.
 * `forOwner`: he looks at a page that is not published yet (ADR-0030). The
 * picture has to be a public one all the same, because a private one will not
 * be on the page after publishing either.
 */
export async function readPublicMediaFile(idParam: string, variantParam: string, forOwner = false): Promise<PublicMediaFile | null> {
  if (!ID_PATTERN.test(idParam) || !isMediaVariant(variantParam)) return null
  const id = Number(idParam)
  if (!forOwner && !(await isReferencedPublicly(id))) return null
  const media = await findPublicMedia(id)
  if (!media) return null
  const file = variantFile(media, variantParam)
  if (!file || !SERVABLE_TYPES.has(file.mimeType)) return null
  // On the live site there is no such folder, but a copy (ADR-0033).
  const body = (await readContainedFile(file.filename)) ?? (await readCopy(await getPayload({ config }), 'media', file.filename))
  return body ? { body, contentType: file.mimeType } : null
}
