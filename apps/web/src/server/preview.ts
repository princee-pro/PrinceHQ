import 'server-only'

import config from '@payload-config'
import { cookies, draftMode, headers } from 'next/headers'
import { getPayload, type Payload, type TypedUser, type Where } from 'payload'
import { cache } from 'react'

import { listReviewQueue } from '@/admin/review'
import { isPreviewCollection, type PreviewCollection, VERSIONED } from '@/content/preview'

import { readBoundaryConfig } from './host-boundary'

// The owner's preview (ADR-0022): the real pages, with every saved change on
// them as if it were published. It exists only when all four are true, checked
// again on every request: Next.js's signed draft cookie, a valid Control Room
// session of the account that opened it, an admin host, and a page
// (src/proxy.ts removes the cookie from everything else). If any is missing, or anything fails, the reader below is
// never used and the page is the visitors' page.

export const FOCUS_COOKIE = 'phq-preview'

/** The one record that was asked for: it is shown even while it is private. */
export type Focus = { collection: PreviewCollection; id: number }
export type Preview = { user: TypedUser; focus: Focus | null; slug: string | null }

export function parseFocus(value: string | undefined): Focus | null {
  const [, collection, id] = /^([a-z-]{1,40}):(\d{1,12})$/.exec(value ?? '') ?? []
  return isPreviewCollection(collection) ? { collection, id: Number(id) } : null
}

/** A preview belongs to the account that opened it: "<account>.<record or nothing>" (ADR-0030). */
export const grantFor = (user: Pick<TypedUser, 'id'>, focus: string | null): string => `${user.id}.${focus ?? ''}`
export function readGrant(value: string | undefined, user: Pick<TypedUser, 'id'>): { focus: Focus | null } | null {
  const prefix = `${user.id}.`
  return value?.startsWith(prefix) ? { focus: parseFocus(value.slice(prefix.length)) } : null
}

async function currentPreview(): Promise<Preview | null> {
  try {
    if (!(await draftMode()).isEnabled) return null
  } catch {
    // Outside a request: the build, a script, a test.
    return null
  }
  const requestHeaders = await headers()
  if (!readBoundaryConfig().adminHosts.has((requestHeaders.get('host') ?? '').trim().toLowerCase())) return null
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: requestHeaders })
  if (!user) return null
  const grant = readGrant((await cookies()).get(FOCUS_COOKIE)?.value, user)
  if (!grant) return null
  const { focus } = grant
  const record = focus
    ? ((await payload.findByID({ collection: focus.collection, id: focus.id, draft: true, depth: 0, user, overrideAccess: false, disableErrors: true })) as { slug?: unknown } | null)
    : null
  return { user, focus: record ? focus : null, slug: typeof record?.slug === 'string' ? record.slug : null }
}

/** The preview of this request, or null for every visitor. */
export const getPreview = cache(currentPreview)

/** The two reads the public-data module makes. */
export type Reader = Pick<Payload, 'find' | 'findGlobal'>

/**
 * A copy of what was read, with waiting changes marked as published. Only the
 * mark changes: a private record stays private and is dropped by the same
 * checks as always, except the one the owner asked to see.
 */
export function asIfPublished<T>(value: T, preview: Pick<Preview, 'focus' | 'slug'>): T {
  if (Array.isArray(value)) return value.map((item) => asIfPublished(item, preview)) as T
  if (typeof value !== 'object' || value === null || value instanceof Date) return value
  const copy = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, asIfPublished(item, preview)])) as Record<string, unknown>
  if (!('_status' in copy)) return copy as T
  const asked = preview.focus !== null && preview.slug !== null && copy.id === preview.focus.id && copy.slug === preview.slug
  if (asked) copy.visibility = 'public'
  if (asked || copy.visibility === 'public' || !('visibility' in copy)) copy._status = 'published'
  return copy as T
}

export function previewReader(payload: Payload, preview: Preview): Reader {
  const asOwner = { user: preview.user, overrideAccess: false, draft: true } as const
  // The header, the search and the page ask for the same lists, and with drafts
  // each is slow. One reader serves one request (public-data/values.ts), so the
  // same question gets the same answer here, and nothing outlives the request.
  const answers = new Map<string, Promise<unknown>>()
  const once = <T>(kind: string, options: unknown, ask: () => Promise<T>): Promise<T> => {
    const question = `${kind}:${JSON.stringify(options)}`
    const known = answers.get(question) as Promise<T> | undefined
    if (known) return known
    const answer = ask()
    answers.set(question, answer)
    return answer
  }
  return {
    find: ((options: Parameters<Payload['find']>[0]) => once('find', options, async () => {
      const seen: Where =
        preview.focus?.collection === options.collection
          ? { or: [{ visibility: { equals: 'public' } }, { id: { equals: preview.focus.id } }] }
          : { visibility: { equals: 'public' } }
      const where = { and: [...(options.where ? [options.where] : []), seen] }
      const result = await payload.find({ ...options, ...asOwner, draft: VERSIONED.has(options.collection), where })
      return { ...result, docs: result.docs.map((doc) => asIfPublished(doc, preview)) }
    })) as Payload['find'],
    findGlobal: ((options: Parameters<Payload['findGlobal']>[0]) =>
      once('global', options, async () => asIfPublished(await payload.findGlobal({ ...options, ...asOwner }), preview))) as Payload['findGlobal'],
  }
}

/** What the preview bar needs: the record in hand, and how many saved changes wait. */
export type PreviewSummary = { edit: { title: string; href: string } | null; waiting: { title: string; label: string; href: string; isPrivate: boolean }[] }

export async function getPreviewSummary(): Promise<PreviewSummary | null> {
  const preview = await getPreview()
  if (!preview) return null
  const queue = await listReviewQueue(await getPayload({ config }), preview.user)
  const { focus } = preview
  const inHand = focus ? queue.find((item) => item.slug === focus.collection && item.id === focus.id) : undefined
  return {
    edit: focus ? { title: inHand?.title ?? 'this record', href: `/admin/collections/${focus.collection}/${focus.id}` } : null,
    waiting: queue.map((item) => ({ title: item.title, label: item.label, href: item.editUrl, isPrivate: item.visibility === 'private' })),
  }
}
