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

/** A short excerpt around the first term found, with ellipses where cut. */
export function makeExcerpt(source: string, terms: string[]): string {
  const clean = source.replace(/\s+/g, ' ').trim()
  const lower = clean.toLowerCase()
  const at = terms.reduce((first, term) => {
    const index = lower.indexOf(term)
    return index >= 0 && (first < 0 || index < first) ? index : first
  }, -1)
  if (at < 0) return clean.length <= EXCERPT_RADIUS * 2 ? clean : `${clean.slice(0, clean.lastIndexOf(' ', EXCERPT_RADIUS * 2))}…`
  // Cut between words, never inside one.
  const from = Math.max(0, at - EXCERPT_RADIUS)
  const start = from === 0 ? 0 : Math.min(at, clean.indexOf(' ', from) + 1)
  const until = Math.min(clean.length, at + EXCERPT_RADIUS)
  const end = until === clean.length ? until : Math.max(at + 1, clean.lastIndexOf(' ', until))
  return `${start > 0 ? '…' : ''}${clean.slice(start, end).trim()}${end < clean.length ? '…' : ''}`
}

/** One line: the first sentence-sized piece of a summary, without line breaks. */
export function oneLine(value: string | null | undefined, max = 140): string | null {
  const flat = value?.replace(/\s+/g, ' ').trim()
  if (!flat) return null
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`
}
