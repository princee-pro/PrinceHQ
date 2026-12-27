import type { Option } from '@/content/options'

import { type Doc, type Entry, refId } from './content'
import { ALL, MANY_FIELDS, type ManyChange, type ManyField, type SavedView } from './many-fields'
import { nounOf } from './workspaces'

// One change to many records (ADR-0044). Pure: the records and the change in,
// and for each record what it says now, what it would say, or why it is left
// alone. Nothing here publishes, and nothing here can make a record public:
// there is no such change.

export { MANY_FIELDS, type ManyChange, type ManyField, type SavedView } from './many-fields'

const whole = (value: unknown, most = 100_000): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= most
const words = (value: unknown, most: number): string | null => (typeof value === 'string' && value.trim() !== '' && value.length <= most ? value : null)

/** A change as a browser sends it, when it is one this page can make. */
export function readChange(value: unknown): ManyChange | null {
  const row = value as Doc | null
  const field = MANY_FIELDS.find(({ key }) => key === row?.field)
  if (!row || !field) return null
  const { way } = row
  const base = { field: field.key }
  if (field.kind === 'refs' || field.kind === 'options') {
    const allowed = (item: unknown): item is number | string => (field.kind === 'refs' ? whole(item, Number.MAX_SAFE_INTEGER) : field.options.some((option) => option.value === item))
    return (way === 'add' || way === 'remove') && Array.isArray(row.values) && row.values.length > 0 && row.values.length <= 100 && row.values.every(allowed) ? { ...base, way, values: [...new Set(row.values as (number | string)[])] } : null
  }
  if (field.kind === 'ref') return way === 'set' && (row.value === null || whole(row.value, Number.MAX_SAFE_INTEGER)) ? { ...base, way, value: row.value as number | null } : null
  if (field.kind === 'option') return way === 'set' && field.options.some((option) => option.value === row.value) ? { ...base, way, value: row.value as string } : null
  if (field.kind === 'words') {
    const said = words(row.words, 300)
    return (way === 'add' || way === 'remove') && said ? { ...base, way, words: said } : null
  }
  if (field.kind === 'order') return way === 'number' && whole(row.from) && whole(row.step, 1000) && row.step > 0 ? { ...base, way, from: row.from, step: row.step } : null
  if (field.kind === 'text') {
    const find = words(row.find, 200)
    return way === 'replace' && find && typeof row.put === 'string' && row.put.length <= 200 && row.put !== find ? { ...base, way, find, put: row.put } : null
  }
  return way === 'private' ? { ...base, way } : null
}

const refs = (value: unknown): number[] => (Array.isArray(value) ? value.map(refId).filter((id): id is number => id !== null) : [])
const terms = (value: unknown): string[] => (typeof value === 'string' ? value.split(',').map((term) => term.trim()).filter(Boolean) : [])
const lower = (value: string) => value.toLowerCase()

/** Addresses, ids, private notes and what the system writes itself are no texts. */
const NO_TEXT = /^(?:id|slug|blockType|blockName|_status|visibility|verification|createdAt|updatedAt|sources|internalNotes|searchTerms|exhibitKey|type|version|format|style|mode|direction|tag|listType|state|status|kind|basis|look|desk)$|(?:url|href|website|address|filename)$/i

/** The same value with one piece of text in place of another, and how often. */
export function replaceIn(value: unknown, find: string, put: string, name = ''): { value: unknown; hits: number } {
  if (NO_TEXT.test(name)) return { value, hits: 0 }
  if (typeof value === 'string') {
    const hits = value.split(find).length - 1
    return hits === 0 ? { value, hits } : { value: value.replaceAll(find, put), hits }
  }
  if (Array.isArray(value)) {
    const items = value.map((item) => replaceIn(item, find, put))
    const hits = items.reduce((sum, item) => sum + item.hits, 0)
    return hits === 0 ? { value, hits } : { value: items.map((item) => item.value), hits }
  }
  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value).map(([key, item]) => [key, replaceIn(item, find, put, key)] as const)
    const hits = entries.reduce((sum, [, item]) => sum + item.hits, 0)
    return hits === 0 ? { value, hits } : { value: Object.fromEntries(entries.map(([key, item]) => [key, item.value])), hits }
  }
  return { value, hits: 0 }
}

/** The words around the first place, so that he sees which one is meant. */
export function around(value: unknown, find: string, name = ''): string | null {
  if (NO_TEXT.test(name)) return null
  if (typeof value === 'string') {
    const at = value.indexOf(find)
    if (at < 0) return null
    const [from, to] = [Math.max(0, at - 48), Math.min(value.length, at + find.length + 48)]
    return `${from > 0 ? '…' : ''}${value.slice(from, to).replace(/\s+/g, ' ')}${to < value.length ? '…' : ''}`
  }
  if (typeof value !== 'object' || value === null) return null
  for (const [key, item] of Object.entries(value)) {
    const found = around(item, find, Array.isArray(value) ? '' : key)
    if (found) return found
  }
  return null
}

export type Outcome = { data: Doc; before: string | null; after: string | null } | { skip: string }
/** What makes ids readable. */
export type Names = (collection: string, id: number) => string
/** Whether a kind of record has a field at all. */
export type Has = (collection: string, field: string) => boolean

const listed = (items: string[]): string | null => (items.length === 0 ? null : items.join(', '))
const labelIn = (options: readonly Option[], value: unknown): string | null => options.find((option) => option.value === value)?.label ?? null

/** What one change makes of one record. `index`: its place among the chosen ones. */
export function outcomeOf(entry: Pick<Entry, 'collection' | 'latest'>, change: ManyChange, names: Names, has: Has, index = 0): Outcome {
  const field = MANY_FIELDS.find(({ key }) => key === change.field)
  const name = field?.on[entry.collection]
  if (!field || name === undefined || (name !== '' && !has(entry.collection, name))) return { skip: `A ${nounOf(entry.collection)} has no such field.` }
  const { latest } = entry
  if ((field.kind === 'refs' || field.kind === 'options') && 'values' in change) {
    const now: (number | string)[] = field.kind === 'refs' ? refs(latest[name]) : Array.isArray(latest[name]) ? (latest[name] as string[]).map(String) : []
    // A project keeps two lists: what is a tool of it already is not added as a skill as well.
    const elsewhere = field.key === 'skills' && entry.collection === 'projects' ? refs(latest.stack) : field.key === 'stack' ? refs(latest.skills) : []
    const next = change.way === 'add' ? [...now, ...change.values.filter((value) => !now.includes(value) && !elsewhere.includes(value as number))] : now.filter((value) => !change.values.includes(value))
    if (next.length === now.length) return { skip: change.way === 'add' ? 'It has them already.' : 'It has none of them.' }
    const say = (values: (number | string)[]) => listed(values.map((value) => (field.kind === 'refs' ? names('skills', value as number) : (labelIn(field.options, value) ?? String(value)))))
    return { data: { [name]: next }, before: say(now), after: say(next) }
  }
  if (field.kind === 'ref' && change.way === 'set') {
    if (field.key === 'parent' && latest.kind !== 'course') return { skip: 'Only a course belongs to a programme.' }
    const now = refId(latest[name])
    if (now === change.value) return { skip: 'It says so already.' }
    return { data: { [name]: change.value }, before: now === null ? null : names(field.to, now), after: change.value === null ? null : names(field.to, change.value as number) }
  }
  if (field.kind === 'option' && change.way === 'set') return latest[name] === change.value ? { skip: 'It says so already.' } : { data: { [name]: change.value }, before: labelIn(field.options, latest[name]), after: labelIn(field.options, change.value) }
  if (field.kind === 'words' && 'words' in change) {
    const [now, asked] = [terms(latest[name]), terms(change.words)]
    const next = change.way === 'add' ? [...now, ...asked.filter((term) => !now.some((own) => lower(own) === lower(term)))] : now.filter((own) => !asked.some((term) => lower(own) === lower(term)))
    if (next.length === now.length) return { skip: change.way === 'add' ? 'It has them already.' : 'It has none of them.' }
    return { data: { [name]: next.join(', ') || null }, before: listed(now), after: listed(next) }
  }
  if (field.kind === 'order' && change.way === 'number') {
    const place = change.from + index * change.step
    return latest[name] === place ? { skip: 'It is there already.' } : { data: { [name]: place }, before: typeof latest[name] === 'number' ? String(latest[name]) : null, after: String(place) }
  }
  if (field.kind === 'text' && change.way === 'replace') {
    const found = Object.entries(latest).map(([key, value]) => [key, replaceIn(value, change.find, change.put, key)] as const).filter(([, { hits }]) => hits > 0)
    if (found.length === 0) return { skip: 'The word is not in it.' }
    const hits = found.reduce((sum, [, item]) => sum + item.hits, 0)
    const [first] = found
    const before = around(latest[first[0]], change.find, first[0])
    return { data: Object.fromEntries(found.map(([key, item]) => [key, item.value])), before: `${before}${hits > 1 ? ` (${hits} places)` : ''}`, after: before?.replaceAll(change.find, change.put) ?? null }
  }
  if (field.kind === 'private' && change.way === 'private') return latest[name] !== 'public' ? { skip: 'It is private already.' } : { data: { [name]: 'private' }, before: 'Visitors can see it', after: 'Private, once you publish this change' }
  return { skip: 'This change does not fit it.' }
}

/** One line that says what was done, for the list of changes that can be taken back. */
export function sayChange(change: ManyChange, names: Names): string {
  const field = MANY_FIELDS.find(({ key }) => key === change.field) as ManyField
  const label = field.label.replace(/^./, (letter) => letter.toLowerCase())
  if ('values' in change) return `${change.way === 'add' ? 'Added to' : 'Taken from'} ${label}: ${change.values.map((value) => (field.kind === 'refs' ? names('skills', value as number) : field.kind === 'options' ? (labelIn(field.options, value) ?? String(value)) : String(value))).join(', ')}`
  if ('words' in change) return `${change.way === 'add' ? 'Added to' : 'Taken from'} ${label}: ${change.words}`
  if (change.way === 'set') return `Set ${label}: ${field.kind === 'ref' ? (change.value === null ? 'none' : names(field.to, change.value as number)) : field.kind === 'option' ? (labelIn(field.options, change.value) ?? String(change.value)) : ''}`
  if (change.way === 'number') return `Numbered them from ${change.from}`
  if (change.way === 'replace') return `Wrote “${change.put}” in place of “${change.find}”`
  return 'Kept from visitors'
}

/** Payload stores relationships as ids or as records; two values are the same when they say the same. */
export function sameValue(a: unknown, b: unknown): boolean {
  const settle = (value: unknown): unknown => {
    if (value === undefined || value === '' || value === false) return null
    if (Array.isArray(value)) return value.length === 0 ? null : value.map(settle)
    if (typeof value === 'object' && value !== null) return Object.fromEntries(Object.entries(value).filter(([key, item]) => key !== 'id' && settle(item) !== null).sort(([x], [y]) => x.localeCompare(y)).map(([key, item]) => [key, settle(item)]))
    return value
  }
  return JSON.stringify(settle(a)) === JSON.stringify(settle(b))
}

export function readViews(value: unknown): SavedView[] {
  const rows = typeof value === 'object' && value !== null && Array.isArray((value as Doc).views) ? ((value as Doc).views as Doc[]) : []
  return rows.flatMap((row): SavedView[] => {
    const [id, name, workspace] = [row?.id, row?.name, row?.workspace].map((item) => (typeof item === 'string' && item !== '' && item.length <= 80 ? item : null))
    if (!id || !name || !workspace) return []
    const keys = Array.isArray(row.keys) ? row.keys.filter((key): key is string => typeof key === 'string' && KEY.test(key)).slice(0, 1000) : null
    return [{ id, name, workspace, query: typeof row.query === 'string' ? row.query.slice(0, 120) : '', kind: typeof row.kind === 'string' ? row.kind.slice(0, 40) : null, state: typeof row.state === 'string' ? row.state.slice(0, 20) : 'all', order: typeof row.order === 'string' ? row.order.slice(0, 20) : 'place', keys }]
  })
}

const KEY = /^([a-z-]+):(\d{1,9})$/
export function readKeys(value: unknown, most = 1000): { collection: Entry['collection']; id: number; key: string }[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > most) return null
  const keys = [...new Set(value)].map((key) => {
    const match = typeof key === 'string' ? KEY.exec(key) : null
    return match && (ALL as readonly string[]).includes(match[1]) ? { collection: match[1] as Entry['collection'], id: Number(match[2]), key: key as string } : null
  })
  return keys.every((key) => key !== null) ? keys : null
}
