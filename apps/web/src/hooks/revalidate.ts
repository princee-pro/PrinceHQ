import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook, Payload } from 'payload'

import { tellSoon } from '@/live/tell'

import { notePublished } from './published'

// Withdrawal groundwork (ADR-0008 R3). Whenever a document enters or leaves
// the published-and-public state (or changes while in it), the public routes
// that may show it are revalidated on demand. If this ever fails, the routes
// still regenerate after 60 seconds (their `revalidate`), and no cached page
// is served once it is older than 300 seconds (`expireTime` in
// next.config.ts, enforced with cache-handler.mjs): an expired page is
// regenerated first, and a failed regeneration is an error, never the old
// HTML (ADR-0010 D2).
//
// Scripts that run outside Next.js (seed, tests) pass
// `context: { disableRevalidate: true }`.
//
// This module must not import 'server-only' or the public-data module: the
// Payload CLI loads it through the config.

export type RevalidationTarget = { path: string; type?: 'layout' | 'page' }
type Doc = Record<string, unknown> | null | undefined
type TargetsFor = (doc: Record<string, unknown>) => RevalidationTarget[]
type IsPublic = (doc: Doc) => boolean

export const isPublishedAndPublic: IsPublic = (doc) => doc?._status === 'published' && doc?.visibility === 'public'
export const isPublicMedia: IsPublic = (doc) => doc?.visibility === 'public'
export const isPublishedGlobal: IsPublic = (doc) => doc?._status === 'published'

export const EVERY_PUBLIC_ROUTE: RevalidationTarget[] = [{ path: '/', type: 'layout' }]

function revalidate(targets: RevalidationTarget[], payload: Payload): void {
  tellSoon(payload)
  const seen = new Set<string>()
  for (const target of targets) {
    const key = `${target.type ?? ''}:${target.path}`
    if (seen.has(key)) continue
    seen.add(key)
    try {
      revalidatePath(target.path, target.type)
    } catch (error) {
      // Never block a withdrawal because revalidation failed: the change is
      // saved, and the 300-second ceiling still applies.
      payload.logger.error({ err: error, path: target.path }, 'revalidatePath failed')
    }
  }
}

export function revalidateAfterChange(
  targetsFor: TargetsFor,
  isPublic: IsPublic = isPublishedAndPublic,
): CollectionAfterChangeHook {
  return ({ doc, previousDoc, context, req }) => {
    notePublished()
    if (context.disableRevalidate) return doc
    const was = isPublic(previousDoc)
    const is = isPublic(doc)
    if (was || is) {
      revalidate([...(was ? targetsFor(previousDoc) : []), ...(is ? targetsFor(doc) : [])], req.payload)
    }
    return doc
  }
}

export function revalidateAfterDelete(
  targetsFor: TargetsFor,
  isPublic: IsPublic = isPublishedAndPublic,
): CollectionAfterDeleteHook {
  return ({ doc, context, req }) => {
    notePublished()
    if (!context.disableRevalidate && isPublic(doc)) revalidate(targetsFor(doc), req.payload)
    return doc
  }
}

export const revalidateGlobalAfterChange: GlobalAfterChangeHook = ({ doc, previousDoc, context, req }) => {
  notePublished()
  if (context.disableRevalidate) return doc
  if (isPublishedGlobal(doc) || isPublishedGlobal(previousDoc)) revalidate(EVERY_PUBLIC_ROUTE, req.payload)
  return doc
}
