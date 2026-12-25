import { type Asset, type Entry, keyed, parentOf, publicPath, refId } from './content'
import type { Reference } from './relations'
import { nounOf, placeOf, type Workspace } from './workspaces'

// The rows of a workspace's page: every record in it, in the order they belong
// together. A project is followed by its pages and downloads, a programme by
// its courses. Pure.

export type StudioRow = {
  key: string
  href: string
  title: string
  type: string
  collection: string
  under: string | null
  child: boolean
  state: 'published' | 'changed' | 'draft' | null
  visible: boolean
  updatedAt: string
  page: string | null
  preview: string | null
  picture: string | null
  note: string | null
}

function groupBy<T>(items: readonly T[], keyOf: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const item of items) groups.set(keyOf(item), [...(groups.get(keyOf(item)) ?? []), item])
  return groups
}

const GALLERY = ['flagship', 'collection', 'laboratory']
const orderOf = ({ latest }: Entry): number => (typeof latest.order === 'number' ? latest.order : typeof latest.number === 'number' ? latest.number : 9999)
const galleryOf = ({ collection, latest }: Entry): number => (collection === 'projects' ? GALLERY.indexOf(String(latest.gallery)) : 0)
const inOrder = (a: Entry, b: Entry) => galleryOf(a) - galleryOf(b) || orderOf(a) - orderOf(b) || a.title.localeCompare(b.title)

export function recordRows(workspace: Workspace, entries: readonly Entry[]): StudioRow[] {
  const byKey = keyed(entries)
  const projects = new Map(entries.filter(({ collection }) => collection === 'projects').map((entry) => [entry.id, entry]))
  const mine = workspace.places.flatMap(({ collection }) => (collection ? [collection as string] : []))
  const own = entries.filter(({ collection }) => mine.includes(collection))
  const ownerKey = (entry: Entry): string | null => {
    const key = entry.collection === 'rooms' || entry.collection === 'materials' ? `projects:${refId(entry.latest.project)}` : entry.collection === 'credentials' ? `credentials:${refId(entry.latest.parent)}` : null
    return key && byKey.has(key) ? key : null
  }
  const childrenOf = groupBy(own.filter((entry) => ownerKey(entry) !== null), (entry) => ownerKey(entry) as string)
  const toRow = (entry: Entry, child: boolean): StudioRow => ({
    key: `${entry.collection}:${entry.id}`,
    href: `/admin/collections/${entry.collection}/${entry.id}`,
    title: entry.title,
    type: nounOf(entry.collection),
    collection: entry.collection,
    under: parentOf(entry, byKey),
    child,
    state: entry.state,
    visible: entry.visible,
    updatedAt: entry.updatedAt,
    page: publicPath(entry, projects),
    preview: `/api/preview?collection=${entry.collection}&id=${entry.id}`,
    picture: null,
    note: null,
  })
  return mine.flatMap((collection) =>
    own
      .filter((entry) => entry.collection === collection && ownerKey(entry) === null)
      .sort(inOrder)
      .flatMap((entry) => [toRow(entry, false), ...(childrenOf.get(`${entry.collection}:${entry.id}`) ?? []).sort((a, b) => mine.indexOf(a.collection) - mine.indexOf(b.collection) || inOrder(a, b)).map((child) => toRow(child, true))]),
  )
}

const size = (bytes: number | null): string => (bytes === null ? '' : bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`)

/** The library: each picture and file with everything that uses it. */
export function assetRows(assets: readonly Asset[], references: ReadonlyMap<string, Reference[]>, titleOf: (key: string) => string): StudioRow[] {
  const users = new Map<string, Set<string>>()
  for (const [from, own] of references) for (const { to, id } of own) users.set(`${to}:${id}`, (users.get(`${to}:${id}`) ?? new Set()).add(titleOf(from)))
  return assets.map((asset) => {
    const by = [...(users.get(`${asset.collection}:${asset.id}`) ?? [])]
    return {
      key: `${asset.collection}:${asset.id}`,
      href: `/admin/collections/${asset.collection}/${asset.id}`,
      title: asset.title,
      type: nounOf(asset.collection),
      collection: asset.collection,
      under: by.length === 0 ? null : `${by.slice(0, 3).join(', ')}${by.length > 3 ? ` and ${by.length - 3} more` : ''}`,
      child: false,
      state: null,
      visible: asset.visible === true,
      updatedAt: asset.updatedAt,
      page: null,
      preview: null,
      picture: asset.preview,
      note: [asset.filename, size(asset.bytes)].filter(Boolean).join(', ') || null,
    }
  })
}

export const labelsOf = (rows: readonly StudioRow[]): { collection: string; label: string; count: number }[] =>
  [...groupBy(rows, ({ collection }) => collection)].map(([collection, own]) => ({ collection, label: placeOf(collection as Parameters<typeof placeOf>[0]).label, count: own.length }))
