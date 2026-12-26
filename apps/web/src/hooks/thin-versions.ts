import type { CollectionAfterChangeHook, GlobalAfterChangeHook, PayloadRequest, Where } from 'payload'

// Editing beside the page keeps a draft at every pause (ADR-0034). Twenty of
// those would push the versions the owner made on purpose out of the list, so
// a pause replaces the one before it: one sitting leaves one version.
//
// Only an unbroken chain of pauses is thinned. A draft saved by hand, a
// publication or a restore ends the chain, and is never touched.

/** In the address of a save made by the panel (src/admin/components/Beside.tsx). */
export const BESIDE = 'beside'
/** After this long it is another sitting. */
const SITTING = 15 * 60_000

type Kept = { id: number | string; at: number }
const chains = new Map<string, Kept>()

/** What the newest version replaces, or null. Pure, so the rule can be tested. */
export function replaces(before: Kept | undefined, newest: Kept, isDraft: boolean): number | string | null {
  if (!before || !isDraft || before.id === newest.id || newest.at - before.at > SITTING) return null
  return before.id
}

type Versions = { newest: (where: Where) => Promise<{ id: number | string } | undefined>; drop: (id: number | string) => Promise<void> }

async function thin(key: string, req: PayloadRequest, isDraft: boolean, where: Where, versions: Versions): Promise<void> {
  if (req.query?.[BESIDE] !== '1') {
    chains.delete(key)
    return
  }
  try {
    const found = await versions.newest(where)
    if (!found) return
    const newest = { id: found.id, at: Date.now() }
    const old = replaces(chains.get(key), newest, isDraft)
    if (old !== null) await versions.drop(old)
    chains.set(key, newest)
  } catch (error) {
    // One version too many is no reason to lose a save.
    req.payload.logger.error({ err: error, key }, 'a version could not be thinned')
  }
}

export const thinVersions: CollectionAfterChangeHook = async ({ collection, doc, req }) => {
  const { db } = req.payload
  const slug = collection.slug as Parameters<typeof db.findVersions>[0]['collection']
  await thin(`${slug}:${doc.id}`, req, doc._status === 'draft', { parent: { equals: doc.id } }, {
    newest: async (where) => (await db.findVersions({ collection: slug, where, sort: '-createdAt', limit: 1, pagination: false, req })).docs[0],
    drop: (id) => db.deleteVersions({ collection: slug, where: { id: { equals: id } }, req }),
  })
  return doc
}

export const thinGlobalVersions: GlobalAfterChangeHook = async ({ global, doc, req }) => {
  const { db } = req.payload
  const slug = global.slug as Parameters<typeof db.findGlobalVersions>[0]['global']
  await thin(`global:${slug}`, req, doc._status === 'draft', {}, {
    newest: async (where) => (await db.findGlobalVersions({ global: slug, where, sort: '-createdAt', limit: 1, pagination: false, req })).docs[0],
    drop: (id) => db.deleteVersions({ globalSlug: slug, where: { id: { equals: id } }, req }),
  })
  return doc
}
