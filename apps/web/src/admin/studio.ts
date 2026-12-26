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
  const mine = workspace.places.flatMap(({ collection }) => (collection ? [collection as string] : []))
  const own = entries.filter(({ collection }) => mine.includes(collection))
  const ownerKey = (entry: Entry): string | null => {
    const key = entry.collection === 'rooms' || entry.collection === 'materials' ? `projects:${refId(entry.latest.project)}` : entry.collection === 'credentials' || entry.collection === 'pages' ? `${entry.collection}:${refId(entry.latest.parent)}` : null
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
    page: publicPath(entry),
    preview: `/api/preview?collection=${entry.collection}&id=${entry.id}`,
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

export type Shelf = 'certificates' | 'pages' | 'files' | 'unused'
export type Shown = {
  key: string
  title: string
  /** Its form in the Control Room. */
  href: string
  shelf: Shelf
  /** A small one for the shelf, and the picture itself. Null for a file, and for a certificate that has no picture yet. */
  small: string | null
  full: string | null
  /** What the file is, for the ones that are no picture: "PDF", "Notebook". */
  sort: string | null
  facts: string[]
  usedBy: { title: string; href: string }[]
  missing: boolean
  updatedAt: string
}

const SORTS: Record<string, string> = { pdf: 'PDF', ipynb: 'Notebook', csv: 'Table', md: 'Text' }
const editOf = (key: string): string => {
  const [kind, id] = key.split(':')
  return kind === 'global' ? `/admin/globals/${id}` : `/admin/collections/${kind}/${id}`
}

/**
 * The library (ADR-0040): each picture and file with everything that uses it,
 * and every certificate that should have a picture and has none.
 */
export function shelves(assets: readonly Asset[], references: ReadonlyMap<string, Reference[]>, titleOf: (key: string) => string, entries: readonly Entry[] = []): Shown[] {
  const users = new Map<string, Set<string>>()
  for (const [from, own] of references) for (const { to, id } of own) users.set(`${to}:${id}`, (users.get(`${to}:${id}`) ?? new Set()).add(from))
  const shown = assets.map((asset): Shown => {
    const by = [...(users.get(`${asset.collection}:${asset.id}`) ?? [])]
    const { width, height } = asset.doc
    return {
      key: `${asset.collection}:${asset.id}`,
      title: asset.title,
      href: `/admin/collections/${asset.collection}/${asset.id}`,
      shelf: asset.collection === 'files' ? 'files' : by.length === 0 ? 'unused' : by.every((from) => from.startsWith('credentials:')) ? 'certificates' : 'pages',
      small: asset.preview,
      full: asset.collection === 'media' && asset.filename ? (typeof asset.doc.url === 'string' ? asset.doc.url : asset.preview) : null,
      sort: asset.collection === 'files' ? (SORTS[asset.filename?.split('.').pop()?.toLowerCase() ?? ''] ?? 'File') : null,
      facts: [asset.filename ?? '', typeof width === 'number' && typeof height === 'number' ? `${width} by ${height}` : '', size(asset.bytes), asset.visible === null ? 'Private: only a download offers it' : asset.visible ? 'Public' : 'Private'].filter(Boolean),
      usedBy: by.map((from) => ({ title: titleOf(from), href: editOf(from) })),
      missing: false,
      updatedAt: asset.updatedAt,
    }
  })
  const without = entries
    .filter(({ collection, latest, visible }) => collection === 'credentials' && visible && !latest.certificateImage)
    .map((entry): Shown => ({ key: `credentials:${entry.id}`, title: entry.title, href: `/admin/collections/credentials/${entry.id}`, shelf: 'certificates', small: null, full: null, sort: null, facts: [typeof entry.latest.verificationUrl === 'string' && entry.latest.verificationUrl ? 'No picture. Its link confirms it.' : 'No picture and no link yet.'], usedBy: [], missing: true, updatedAt: entry.updatedAt }))
  return [...shown, ...without]
}

export const labelsOf = (rows: readonly StudioRow[]): { collection: string; label: string; count: number }[] =>
  [...groupBy(rows, ({ collection }) => collection)].map(([collection, own]) => ({ collection, label: placeOf(collection as Parameters<typeof placeOf>[0]).label, count: own.length }))
