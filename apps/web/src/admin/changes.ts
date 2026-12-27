import type { Field, FlattenedField } from 'payload'

import { richTextToPlain } from '@/content/text-search'

import type { Doc } from './content'

// What a waiting draft would change on the site, in words (ADR-0025). Pure:
// the published version and the draft in, a line per field out. The full
// comparison stays in Payload's own version view.

export type Change = { field: string; label: string; before: string | null; after: string | null }

const IGNORED = new Set(['id', 'updatedAt', 'createdAt', '_status', 'sources', 'internalNotes'])
const LONGEST = 160

/** Rich text is stored as data; the reader wants its words. Row ids and empty values are not changes. */
function settle(value: unknown): unknown {
  if (value === null || value === undefined || value === '') return null
  if (Array.isArray(value)) return value.length === 0 ? null : value.map(settle)
  if (typeof value === 'object') {
    const entries = Object.entries(value as Doc)
      .filter(([key]) => key !== 'id')
      .map(([key, item]) => [key, settle(item)] as const)
      .filter(([, item]) => item !== null)
      .sort(([a], [b]) => a.localeCompare(b))
    return entries.length === 0 ? null : Object.fromEntries(entries)
  }
  return value
}

const cut = (value: string) => (value.length <= LONGEST ? value : `${value.slice(0, LONGEST - 1).trimEnd()}…`)

/** A value in words, however long they are. */
function sayWhole(value: unknown): string | null {
  const settled = settle(value)
  if (settled === null) return null
  if (typeof settled === 'boolean') return settled ? 'On' : 'Off'
  if (typeof settled === 'number') return String(settled)
  if (typeof settled === 'string') return /^\d{4}-\d{2}-\d{2}T/.test(settled) ? settled.slice(0, 10) : settled.replace(/\s+/g, ' ')
  if (Array.isArray(settled)) return `${settled.length} ${settled.length === 1 ? 'item' : 'items'}`
  return richTextToPlain(settled) || 'Set'
}
export function sayValue(value: unknown): string | null {
  const whole = sayWhole(value)
  return whole === null ? null : cut(whole)
}

/** Two long texts from shortly before the place where they part, so that the change is in sight. */
function whereTheyPart(before: string, after: string): [string, string] {
  let at = 0
  while (at < before.length && at < after.length && before[at] === after[at]) at += 1
  const from = at < LONGEST / 2 ? 0 : before.lastIndexOf(' ', at - 30) + 1
  return [before, after].map((text) => (from > 0 ? `…${cut(text.slice(from))}` : cut(text))) as [string, string]
}

/** Not the words of a part: its kind, its addresses, how it is set. */
const NOT_WORDS = new Set(['id', 'blockType', 'blockName', 'slug', 'format', 'type', 'mode', 'direction', 'version', 'url', 'style', 'tag', 'listType'])
/** Every text inside a list of parts, in its order. */
function textsIn(value: unknown): string[] {
  if (typeof value === 'string') return [value.replace(/\s+/g, ' ').trim()].filter(Boolean)
  if (Array.isArray(value)) return value.flatMap(textsIn)
  if (typeof value !== 'object' || value === null) return []
  if ('root' in value) return [richTextToPlain(value)].filter(Boolean)
  return Object.entries(value).flatMap(([name, item]) => (NOT_WORDS.has(name) ? [] : textsIn(item)))
}

/** The title of a record another one points to. */
export type NameOf = (collection: string, id: number) => string
const MOST_NAMES = 4

/** What only one of two lists holds: the names of records, or the words of its parts. */
function sayLists(before: unknown[], after: unknown[], to: string | null, nameOf: NameOf | undefined): [string, string] | null {
  const count = [before, after].map((list) => `${list.length} ${list.length === 1 ? 'item' : 'items'}`) as [string, string]
  const numbers = [...before, ...after].every((item) => typeof item === 'number')
  if (numbers && !(to && nameOf)) return count[0] === count[1] ? null : count
  const texts = [before, after].map((list) => (numbers ? list.map((id) => String(nameOf?.(String(to), id as number))) : textsIn(list)))
  const only = [texts[0].filter((text) => !texts[1].includes(text)), texts[1].filter((text) => !texts[0].includes(text))]
  if (only[0].length === 0 && only[1].length === 0) return count[0] === count[1] ? (numbers ? [count[0], 'The same, in another order'] : null) : count
  // One text for one other: from the place where they part.
  if (!numbers && only[0].length === 1 && only[1].length === 1) return whereTheyPart(only[0][0], only[1][0])
  const say = (own: string[], total: string): string => (own.length === 0 ? total : `${total}, with ${cut(`${own.slice(0, MOST_NAMES).join(', ')}${own.length > MOST_NAMES ? ` and ${own.length - MOST_NAMES} more` : ''}`)}`)
  return [say(only[0], count[0]), say(only[1], count[1])]
}

/** "relatedProjects" to "Related projects", unless the field has a label of its own. */
export function labelOf(field: Field | FlattenedField | undefined, name: string): string {
  if (field && 'label' in field && typeof field.label === 'string') return field.label
  const said = name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  return `${said.charAt(0).toUpperCase()}${said.slice(1)}`
}

/** What a choice is called in the form: "Laboratory", not "lab". */
function choiceOf(field: FlattenedField | undefined, value: unknown): string | null {
  if (!field || !('options' in field) || !Array.isArray(field.options)) return null
  const option = field.options.find((one) => typeof one === 'object' && one.value === value)
  return typeof option === 'object' && typeof option.label === 'string' ? option.label : null
}
const pointsTo = (field: FlattenedField | undefined): string | null => (field && 'relationTo' in field && typeof field.relationTo === 'string' ? field.relationTo : null)

export function changesBetween(fields: readonly FlattenedField[], live: Doc | null, latest: Doc, nameOf?: NameOf): Change[] {
  if (!live) return []
  const known = new Map(fields.flatMap((field) => ('name' in field && field.name ? [[field.name, field] as const] : [])))
  return [...new Set([...Object.keys(live), ...Object.keys(latest)])]
    .filter((name) => !IGNORED.has(name) && known.has(name) && JSON.stringify(settle(live[name])) !== JSON.stringify(settle(latest[name])))
    .map((name) => {
      const [old, now, to] = [live[name], latest[name], pointsTo(known.get(name))]
      const label = labelOf(known.get(name), name)
      const lists = Array.isArray(old) && Array.isArray(now) && old.length > 0 && now.length > 0 ? sayLists(old, now, to, nameOf) : undefined
      if (lists) return { field: name, label, before: lists[0], after: lists[1] }
      const say = (value: unknown) => choiceOf(known.get(name), value) ?? (to && nameOf && typeof value === 'number' ? nameOf(to, value) : sayWhole(value))
      const [before, after] = [say(old), say(now)]
      if (before !== null && before === after) return { field: name, label, before: null, after: 'Changed inside' }
      if (before === null || after === null) return { field: name, label, before: before && cut(before), after: after && cut(after) }
      const [first, second] = whereTheyPart(before, after)
      return { field: name, label, before: first, after: second }
    })
}
