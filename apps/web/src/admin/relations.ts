import type { Field, FlattenedField } from 'payload'

import type { Doc } from './content'

// Finds every reference a record makes, from the config itself, so a new field
// or block is covered the day it is added (ADR-0025). Pure.

export type Reference = { to: string; id: number; field: string }

type AnyField = Field | FlattenedField
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : value === null || value === undefined ? [] : [value])
const numberOf = (value: unknown): number | null => (typeof value === 'number' ? value : typeof value === 'object' && value !== null && typeof (value as Doc).id === 'number' ? ((value as Doc).id as number) : null)

export function referencesOf(fields: readonly AnyField[], doc: Doc | null | undefined, path = ''): Reference[] {
  if (!doc) return []
  return fields.flatMap((field): Reference[] => {
    if (field.type === 'tabs') return field.tabs.flatMap((tab) => ('name' in tab && tab.name ? referencesOf(tab.fields, doc[tab.name] as Doc, `${path}${tab.name}.`) : referencesOf(tab.fields, doc, path)))
    if (field.type === 'row' || field.type === 'collapsible') return referencesOf(field.fields, doc, path)
    if (!('name' in field) || !field.name) return field.type === 'group' ? referencesOf(field.fields, doc, path) : []
    const value = doc[field.name]
    const here = `${path}${field.name}`
    if (field.type === 'group') return referencesOf(field.fields, value as Doc, `${here}.`)
    if (field.type === 'array') return list(value).flatMap((row) => referencesOf(field.fields, row as Doc, `${here}.`))
    if (field.type === 'blocks') {
      return list(value).flatMap((row) => {
        const block = field.blocks.find((option) => option.slug === (row as Doc).blockType)
        return block ? referencesOf(block.fields, row as Doc, `${here}.`) : []
      })
    }
    if (field.type === 'relationship' || field.type === 'upload') {
      const only = Array.isArray(field.relationTo) ? null : field.relationTo
      return list(value).flatMap((item) => {
        const to = only ?? ((item as Doc)?.relationTo as string)
        const id = numberOf(only ? item : (item as Doc)?.value)
        return to && id !== null ? [{ to, id, field: here }] : []
      })
    }
    return []
  })
}

/** Every address a record holds: values of fields named url, href or website, and links inside texts. */
export function addressesOf(value: unknown, name = ''): string[] {
  if (typeof value === 'string') return /(?:url|href|website|link)$/i.test(name) && value.trim() !== '' ? [value.trim()] : []
  if (Array.isArray(value)) return value.flatMap((item) => addressesOf(item, name))
  if (typeof value === 'object' && value !== null) return Object.entries(value).flatMap(([key, item]) => (key === 'internalNotes' || key === 'sources' ? [] : addressesOf(item, key)))
  return []
}
