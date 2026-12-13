// Plain-text search helpers for "Ask the record" (P2-01 section 1). Pure
// functions over already-public data: no Payload or Next.js imports.

export const MAX_QUERY_LENGTH = 100
const EXCERPT_RADIUS = 90

/** The text of a Lexical rich-text value, paragraphs separated by spaces. */
export function richTextToPlain(value: unknown): string {
  const parts: string[] = []
  const walk = (node: unknown) => {
    if (typeof node !== 'object' || node === null) return
    const record = node as { text?: unknown; children?: unknown; root?: unknown }
    if (typeof record.text === 'string') parts.push(record.text)
    if (record.root) walk(record.root)
    if (Array.isArray(record.children)) {
      for (const child of record.children) walk(child)
      parts.push(' ')
    }
  }
  walk(value)
  return parts.join('').replace(/\s+/g, ' ').trim()
}

/** The search terms of a query: lower-case words of two characters or more. */
export function queryTerms(query: string): string[] {
  return [
    ...new Set(
      query
        .slice(0, MAX_QUERY_LENGTH)
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter((term) => term.length >= 2),
    ),
  ]
}

/** How well a text matches: the number of terms it contains (0 means no match: every term must appear). */
export function matchScore(haystack: string, terms: string[]): number {
  if (terms.length === 0) return 0
  const lower = haystack.toLowerCase()
  return terms.every((term) => lower.includes(term)) ? terms.length : 0
}

/** A short excerpt around the first term found, with ellipses where cut. */
export function makeExcerpt(source: string, terms: string[]): string {
  const clean = source.replace(/\s+/g, ' ').trim()
  const lower = clean.toLowerCase()
  const at = terms.reduce((first, term) => {
    const index = lower.indexOf(term)
    return index >= 0 && (first < 0 || index < first) ? index : first
  }, -1)
  if (at < 0) return clean.slice(0, EXCERPT_RADIUS * 2) + (clean.length > EXCERPT_RADIUS * 2 ? '…' : '')
  const start = Math.max(0, at - EXCERPT_RADIUS)
  const end = Math.min(clean.length, at + EXCERPT_RADIUS)
  return `${start > 0 ? '…' : ''}${clean.slice(start, end).trim()}${end < clean.length ? '…' : ''}`
}
