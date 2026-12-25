import 'server-only'

import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'

import type { Payload, TypedUser } from 'payload'

import { PREVIEW_COLLECTIONS } from '@/content/preview'

import { GLOBALS } from './content'

export type Backup = { name: string; bytes: number; at: string }

/** The copies the update scripts keep in the owner's private folder. Null where no folder is set, which is everywhere but his own machine. */
export async function listBackups(folder = process.env.PHQ_BACKUP_DIR): Promise<Backup[] | null> {
  if (!folder?.trim()) return null
  try {
    const names = (await readdir(folder, { withFileTypes: true })).filter((entry) => entry.isFile()).map(({ name }) => name)
    const found = await Promise.all(names.map(async (name) => ({ name, info: await stat(path.join(folder, name)) })))
    return found.map(({ name, info }) => ({ name, bytes: info.size, at: info.mtime.toISOString() })).sort((a, b) => b.at.localeCompare(a.at))
  } catch {
    return []
  }
}

/**
 * Everything the owner wrote, drafts included, as one object. Read as the
 * logged-in user. Accounts and their passwords stay out; so do messages from
 * visitors, unless he asks for them.
 */
export async function readCopy(payload: Payload, user: TypedUser, withMessages: boolean): Promise<Record<string, unknown>> {
  const base = { user, overrideAccess: false, depth: 0, pagination: false } as const
  const names = [...PREVIEW_COLLECTIONS, 'media', 'files', ...(withMessages ? (['inquiries'] as const) : [])] as const
  const collections: Record<string, unknown> = {}
  for (const collection of names) {
    const versioned = (PREVIEW_COLLECTIONS as readonly string[]).includes(collection)
    const latest = (await payload.find({ ...base, collection, draft: versioned })).docs
    collections[collection] = versioned ? { latest, published: (await payload.find({ ...base, collection, where: { _status: { equals: 'published' } } })).docs } : { latest }
  }
  const globals: Record<string, unknown> = {}
  for (const slug of GLOBALS) globals[slug] = { latest: await payload.findGlobal({ slug, user, overrideAccess: false, depth: 0, draft: true }), published: await payload.findGlobal({ slug, user, overrideAccess: false, depth: 0 }) }
  return { format: 'princehq-content', version: 1, collections, globals }
}
