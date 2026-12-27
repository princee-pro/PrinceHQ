// What was public, and when (ADR-0048). Pure: the hook, the page in the
// Control Room and the tests share it.

type Doc = Record<string, unknown>
export type What = 'shown' | 'changed' | 'withdrawn'

/** Never public, or written by the system: it is no part of what a visitor read. */
const NOT_SAID = new Set(['id', 'createdAt', 'updatedAt', '_status', 'internalNotes', 'sources', 'desk', 'remind', 'globalType', 'verification'])

/** What a record said, without what nobody but him ever saw. */
export const saidOf = (doc: Doc): Doc => Object.fromEntries(Object.entries(doc).filter(([name]) => !NOT_SAID.has(name)))

const settle = (value: unknown): unknown => {
  if (value === null || value === undefined || value === '' || value === false) return null
  if (Array.isArray(value)) return value.length === 0 ? null : value.map(settle)
  if (value instanceof Date) return value.toISOString()
  if (typeof value === 'object') {
    const entries = Object.entries(value)
      .filter(([name]) => name !== 'id')
      .map(([name, item]) => [name, settle(item)] as const)
      .filter(([, item]) => item !== null)
      .sort(([a], [b]) => a.localeCompare(b))
    return entries.length === 0 ? null : Object.fromEntries(entries)
  }
  return value
}
export const saysTheSame = (a: unknown, b: unknown): boolean => JSON.stringify(settle(a)) === JSON.stringify(settle(b))

type Last = { what: What; said: unknown } | null
/**
 * What has to be written down when a record is now `live` (what visitors can
 * read) or null. Nothing, when they read what they read before.
 */
export function nextEntry(last: Last, live: Doc | null): { what: What; said: Doc | null } | null {
  const before = last !== null && last.what !== 'withdrawn' ? last.said : null
  if (live === null) return before === null ? null : { what: 'withdrawn', said: null }
  const said = saidOf(live)
  if (before === null) return { what: 'shown', said }
  return saysTheSame(before, said) ? null : { what: 'changed', said }
}
