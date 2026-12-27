import 'server-only'

import type { Payload, TypedUser } from 'payload'

import { type Change, changesBetween } from './changes'
import { type Doc, type Entry, keyed, loadGlobals, loadNames, loadRecords, parentOf } from './content'
import { waysToPublish, type Way } from './ways'
import { nounOf } from './workspaces'

export type Waiting = {
  /** What the form posts: "c:projects:4" or "g:home", as in review.ts. */
  key: string
  /** What a link to this card uses: "projects:4" or "global:home". */
  anchor: string
  title: string
  type: string
  under: string | null
  state: 'changed' | 'draft'
  updatedAt: string
  editUrl: string
  versionsUrl: string
  previewUrl: string
  changes: Change[]
  /** What a visitor has now, and what publishing does to it. */
  now: string
  /** Private before and after: listed below what waits. */
  kept: boolean
  ways: Way[]
}

const seen = (doc: Doc | null) => (doc?.visibility === 'public' ? 'public' : 'private')

function sayNow(state: 'changed' | 'draft', visible: boolean, wanted: boolean): string {
  if (state === 'draft') return wanted ? 'It is new: visitors have never seen it.' : 'It is new, and you marked it private.'
  if (visible) return wanted ? 'Visitors see the old version until you publish.' : 'Visitors can still open it. You marked it private in this draft.'
  return wanted ? 'It is private now. In this draft you made it public.' : 'It is private, and stays private.'
}

/** Everything that waits, each with what it would change. Only what waits is read in full. */
export async function readWaiting(payload: Payload, user: TypedUser): Promise<Waiting[]> {
  const [entries, globals, names] = await Promise.all([loadRecords(payload, user), loadGlobals(payload, user), loadNames(payload, user)])
  const byKey = keyed(entries)
  const base = { user, overrideAccess: false, depth: 0, disableErrors: true } as const
  const records = await Promise.all(
    entries
      .filter((entry): entry is Entry & { state: 'changed' | 'draft' } => entry.state !== 'published')
      .map(async (entry): Promise<Waiting> => {
        const { collection, id, state } = entry
        const [latest, live] = (await Promise.all([payload.findByID({ ...base, collection, id, draft: true }), state === 'changed' ? payload.findByID({ ...base, collection, id, draft: false }) : null])) as unknown as [Doc | null, Doc | null]
        const changes = latest ? changesBetween(payload.collections[collection].config.flattenedFields, live, latest, names) : []
        const editUrl = `/admin/collections/${collection}/${id}`
        return {
          key: `c:${collection}:${id}`,
          anchor: `${collection}:${id}`,
          title: entry.title,
          type: nounOf(collection),
          under: parentOf(entry, byKey),
          state,
          updatedAt: entry.updatedAt,
          editUrl,
          versionsUrl: `${editUrl}/versions`,
          previewUrl: `/api/preview?collection=${collection}&id=${id}`,
          changes,
          now: sayNow(state, entry.visible, seen(latest) === 'public'),
          kept: entry.kept,
          ways: waysToPublish(state, live ? seen(live) : null, seen(latest)).filter((way): way is Way => way !== undefined),
        }
      }),
  )
  const pages = globals
    .filter(({ state }) => state !== 'published')
    .map((entry): Waiting => ({
      key: `g:${entry.global}`,
      anchor: `global:${entry.global}`,
      title: entry.title,
      type: 'page',
      under: null,
      state: entry.state as 'changed' | 'draft',
      updatedAt: entry.updatedAt ?? '',
      editUrl: `/admin/globals/${entry.global}`,
      versionsUrl: `/admin/globals/${entry.global}/versions`,
      previewUrl: `/api/preview?global=${entry.global}`,
      changes: changesBetween(payload.globals.config.find(({ slug }) => slug === entry.global)?.flattenedFields ?? [], entry.live, entry.latest, names),
      now: entry.live ? 'Visitors see the old version until you publish.' : 'Visitors see the texts the site came with until you publish.',
      kept: false,
      ways: [{ mode: 'publish', label: 'Publish the changes', confirm: false }],
    }))
  return [...records, ...pages].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}
