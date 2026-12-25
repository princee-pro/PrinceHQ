import 'server-only'

import type { FlattenedField, Payload, TypedUser } from 'payload'

import { keyed, loadAssets, loadGlobals, loadRecords, loadUnread, parentOf, publicPath, words } from './content'
import type { ControlIndex, IndexSetting } from './index-shape'
import { labelOf } from './changes'

/** Every setting an owner can look for by its name. Groups are entered; rows of a list are not. */
function settingsOf(fields: readonly FlattenedField[], global: string): IndexSetting[] {
  return fields.flatMap((field): IndexSetting[] => {
    if (!('name' in field) || !field.name || ['id', '_status', 'updatedAt', 'createdAt', 'globalType'].includes(field.name)) return []
    if (field.type === 'group') return settingsOf(field.flattenedFields, global)
    return [{ label: labelOf(field, field.name), global }]
  })
}

/** The Control Room's own index: names, states and addresses of everything, for the logged-in owner. */
export async function readControlIndex(payload: Payload, user: TypedUser): Promise<ControlIndex> {
  const [entries, globals, assets, unread, inquiries] = await Promise.all([
    loadRecords(payload, user),
    loadGlobals(payload, user),
    loadAssets(payload, user),
    loadUnread(payload, user),
    payload.find({ collection: 'inquiries', user, overrideAccess: false, depth: 0, limit: 200, sort: '-createdAt', select: { name: true, organisation: true, updatedAt: true } }),
  ])
  const byKey = keyed(entries)
  const projects = new Map(entries.filter(({ collection }) => collection === 'projects').map((entry) => [entry.id, entry]))
  return {
    records: [
      ...entries.map((entry) => ({ collection: entry.collection, id: entry.id, title: entry.title, under: parentOf(entry, byKey), state: entry.state, visible: entry.visible, kept: entry.kept, updatedAt: entry.updatedAt, page: publicPath(entry, projects) })),
      ...assets.map((asset) => ({ collection: asset.collection, id: asset.id, title: asset.title, under: asset.filename === asset.title ? null : asset.filename, state: null, visible: asset.visible === true, kept: false, updatedAt: asset.updatedAt, page: null })),
      ...inquiries.docs.map((doc) => ({ collection: 'inquiries' as const, id: doc.id, title: doc.name, under: words(doc.organisation), state: null, visible: false, kept: false, updatedAt: doc.updatedAt, page: null })),
    ],
    globals: globals.map(({ global, title, state, updatedAt }) => ({ global, title, state, updatedAt })),
    settings: globals.flatMap(({ global }) => settingsOf(payload.globals.config.find(({ slug }) => slug === global)?.flattenedFields ?? [], global)),
    unread: unread.count,
  }
}
