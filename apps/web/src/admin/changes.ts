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

export function sayValue(value: unknown): string | null {
  const settled = settle(value)
  if (settled === null) return null
  if (typeof settled === 'boolean') return settled ? 'On' : 'Off'
  if (typeof settled === 'number') return String(settled)
  if (typeof settled === 'string') return cut(/^\d{4}-\d{2}-\d{2}T/.test(settled) ? settled.slice(0, 10) : settled.replace(/\s+/g, ' '))
  if (Array.isArray(settled)) return `${settled.length} ${settled.length === 1 ? 'item' : 'items'}`
  const plain = richTextToPlain(settled)
  return plain ? cut(plain) : 'Set'
}

/** "relatedProjects" to "Related projects", unless the field has a label of its own. */
export function labelOf(field: Field | FlattenedField | undefined, name: string): string {
  if (field && 'label' in field && typeof field.label === 'string') return field.label
  const said = name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  return `${said.charAt(0).toUpperCase()}${said.slice(1)}`
}

export function changesBetween(fields: readonly FlattenedField[], live: Doc | null, latest: Doc): Change[] {
  if (!live) return []
  const known = new Map(fields.flatMap((field) => ('name' in field && field.name ? [[field.name, field] as const] : [])))
  return [...new Set([...Object.keys(live), ...Object.keys(latest)])]
    .filter((name) => !IGNORED.has(name) && known.has(name) && JSON.stringify(settle(live[name])) !== JSON.stringify(settle(latest[name])))
    .map((name) => {
      const [before, after] = [sayValue(live[name]), sayValue(latest[name])]
      const same = before === after && before !== null
      return { field: name, label: labelOf(known.get(name), name), before: same ? null : before, after: same ? 'Changed inside' : after }
    })
}
