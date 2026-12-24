import 'server-only'

import type { Payload, TypedUser } from 'payload'

import { PREVIEW_COLLECTIONS } from '@/content/preview'

// The review queue (P2-03 section 1.4). Every read and every write here runs
// as the logged-in user, with overrideAccess: false; nothing in this module
// ever bypasses access control. The server action (review-actions.ts) and
// the integration tests call publishFromQueue, which authenticates from the
// request headers itself, so an unauthenticated call is refused before
// anything is read or written.

export const REVIEW_COLLECTIONS = PREVIEW_COLLECTIONS
export const REVIEW_GLOBALS = ['site-settings', 'navigation', 'home', 'profile', 'about', 'wings', 'contact', 'profiles', 'words'] as const

export type ReviewCollection = (typeof REVIEW_COLLECTIONS)[number]
export type ReviewGlobal = (typeof REVIEW_GLOBALS)[number]

/** The same labels as the admin navigation. */
export const COLLECTION_LABEL: Record<ReviewCollection, string> = {
  projects: 'Projects',
  rooms: 'Room pages',
  materials: 'Materials',
  notes: 'Notes',
  education: 'Education',
  experience: 'Experience',
  credentials: 'Credentials',
  organizations: 'Organizations',
  skills: 'Skills',
  'decision-records': 'Decision records',
}
export const GLOBAL_LABEL: Record<ReviewGlobal, string> = {
  'site-settings': 'Site settings',
  navigation: 'Navigation and search',
  home: 'Homepage',
  profile: 'Profile',
  about: 'About',
  wings: 'Wings',
  contact: 'Contact',
  profiles: 'Public profiles',
  words: 'Words, explained',
}

/** Each collection's useAsTitle field. */
const TITLE_FIELD: Record<ReviewCollection, string> = {
  projects: 'title',
  rooms: 'title',
  materials: 'title',
  notes: 'title',
  education: 'title',
  experience: 'role',
  credentials: 'title',
  organizations: 'name',
  skills: 'name',
  'decision-records': 'title',
}

export type ReviewItem = {
  /** `c:<collection>:<id>` or `g:<global>`: what the form posts back. */
  key: string
  kind: 'collection' | 'global'
  slug: ReviewCollection | ReviewGlobal
  id: number | null
  title: string
  label: string
  /** Collections only: globals have no visibility. */
  visibility: 'public' | 'private' | null
  updatedAt: string | null
  editUrl: string
}

export const PUBLISH_MODES = ['publish', 'publish-public'] as const
export type PublishMode = (typeof PUBLISH_MODES)[number]

export type PublishOutcome =
  | { ok: false; reason: 'unauthenticated' | 'invalid-request'; message: string }
  | {
      ok: true
      succeeded: Array<{ key: string; title: string }>
      failed: Array<{ key: string; title: string | null; reason: string }>
    }

const collectionKey = (collection: ReviewCollection, id: number | string) => `c:${collection}:${id}`
const globalKey = (global: ReviewGlobal) => `g:${global}`

const asText = (value: unknown): string | null => (typeof value === 'string' && value.trim() !== '' ? value : null)

/**
 * Every document whose latest version is a draft, read as `user`. With
 * `draft: true`, Payload queries each document's latest version, so a
 * published document with a newer draft is listed too.
 */
export async function listReviewQueue(payload: Payload, user: TypedUser): Promise<ReviewItem[]> {
  const asUser = { user, overrideAccess: false, depth: 0 } as const
  const collections = await Promise.all(
    REVIEW_COLLECTIONS.map(async (collection) => {
      const titleField = TITLE_FIELD[collection]
      const { docs } = await payload.find({
        ...asUser,
        collection,
        draft: true,
        where: { _status: { equals: 'draft' } },
        sort: '-updatedAt',
        pagination: false,
      })
      return docs.map((doc): ReviewItem => {
        const record = doc as unknown as Record<string, unknown>
        const visibility = record.visibility === 'public' || record.visibility === 'private' ? record.visibility : null
        return {
          key: collectionKey(collection, doc.id),
          kind: 'collection',
          slug: collection,
          id: doc.id,
          title: asText(record[titleField]) ?? `Untitled (${doc.id})`,
          label: COLLECTION_LABEL[collection],
          visibility,
          updatedAt: asText(record.updatedAt),
          editUrl: `/admin/collections/${collection}/${doc.id}`,
        }
      })
    }),
  )
  const globals = await Promise.all(
    REVIEW_GLOBALS.map(async (global): Promise<ReviewItem | null> => {
      const doc = (await payload.findGlobal({ ...asUser, slug: global, draft: true })) as unknown as Record<string, unknown>
      // A global never saved reads back with the field default "draft" and no
      // updatedAt: nothing was written, so there is nothing to publish.
      if (doc?._status !== 'draft' || !asText(doc.updatedAt)) return null
      return {
        key: globalKey(global),
        kind: 'global',
        slug: global,
        id: null,
        title: GLOBAL_LABEL[global],
        label: 'Global',
        visibility: null,
        updatedAt: asText(doc.updatedAt),
        editUrl: `/admin/globals/${global}`,
      }
    }),
  )
  return [...collections.flat(), ...globals.filter((item): item is ReviewItem => item !== null)]
}

/**
 * Publishes the selected queue items as the user the headers authenticate.
 * Accepts only keys of items that are in that user's review queue right
 * now, which also rules out Users, Media, Inquiries and any id not shown.
 * "publish" keeps the live visibility (or the draft's on first publication);
 * "publish-public" sets it to public. A global has no visibility, so it takes only
 * "publish". Reports exactly which items succeeded and which failed.
 */
export async function publishFromQueue(
  payload: Payload,
  request: { headers: Headers; keys: unknown[]; mode: unknown },
): Promise<PublishOutcome> {
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return { ok: false, reason: 'unauthenticated', message: 'Log in to publish.' }

  const mode = request.mode
  if (!(PUBLISH_MODES as readonly unknown[]).includes(mode)) {
    return { ok: false, reason: 'invalid-request', message: 'Unknown action.' }
  }
  const keys = [...new Set(request.keys.filter((key): key is string => typeof key === 'string'))]
  if (keys.length === 0) return { ok: false, reason: 'invalid-request', message: 'Nothing was selected.' }

  const queue = new Map((await listReviewQueue(payload, user)).map((item) => [item.key, item]))
  const asUser = { user, overrideAccess: false, depth: 0 } as const
  const succeeded: Array<{ key: string; title: string }> = []
  const failed: Array<{ key: string; title: string | null; reason: string }> = []

  for (const key of keys) {
    const item = queue.get(key)
    if (!item) {
      failed.push({ key, title: null, reason: 'Not in the review queue.' })
      continue
    }
    try {
      if (item.kind === 'global') {
        if (mode === 'publish-public') {
          failed.push({ key, title: item.title, reason: 'A global has no visibility: use Publish.' })
          continue
        }
        await payload.updateGlobal({ ...asUser, slug: item.slug as ReviewGlobal, data: { _status: 'published' } })
      } else {
        const collection = item.slug as ReviewCollection
        const id = item.id as number
        let visibility: 'public' | 'private' | undefined = mode === 'publish-public' ? 'public' : undefined
        if (mode === 'publish') {
          try {
            const live = await payload.findByID({ ...asUser, collection, id, draft: false })
            // A never-published record has a draft in the main collection.
            // A published record must retain its current live visibility.
            if (live._status === 'published' && (live.visibility === 'public' || live.visibility === 'private')) {
              visibility = live.visibility
            } else if (live._status !== 'draft') {
              throw new Error('Invalid live visibility or status')
            }
          } catch {
            failed.push({ key, title: item.title, reason: 'live-visibility-unavailable' })
            continue
          }
        }
        await payload.update({
          ...asUser,
          collection,
          id,
          data: { _status: 'published', ...(visibility === undefined ? {} : { visibility }) },
        })
      }
      succeeded.push({ key, title: item.title })
    } catch (error) {
      failed.push({ key, title: item.title, reason: error instanceof Error ? error.message : 'The update failed.' })
    }
  }
  return { ok: true, succeeded, failed }
}
