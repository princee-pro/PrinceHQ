// Formatting for the public pages. Plain functions: no Payload or Next.js
// imports. Dates are formatted in UTC, so a stored date never shifts a month
// with the server's time zone.

export type Precision = 'month' | 'year'

const MONTH_YEAR = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const DAY_MONTH_YEAR = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function parse(iso: string): Date | null {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

/** "March 2024", or "2024" with year precision. */
export function formatDate(iso: string, precision: Precision = 'month'): string {
  const date = parse(iso)
  if (!date) return ''
  return precision === 'year' ? String(date.getUTCFullYear()) : MONTH_YEAR.format(date)
}

/**
 * A public period (ADR-0018): "2025-05" to "2026-11", or a year; an empty end
 * means it goes on. `endPrecision` when only the year of the end is known.
 * `endUnknown` when it ended and the owner has not settled the date (S5): the
 * site then says when it began, and claims nothing about the end.
 */
export type Period = { start: string; end: string | null; precision: Precision; endPrecision?: Precision; endUnknown?: true }

/** "May 2025 to November 2026", "September 2025 to present", "2021", "From January 2018". */
export function formatPeriod(period: Period): string {
  const start = formatDate(period.start, period.precision)
  if (period.endUnknown) return `From ${start}`
  if (period.end === null) return `${start} to present`
  const end = formatDate(period.end, period.endPrecision ?? period.precision)
  return start === end ? start : `${start} to ${end}`
}

/** Latest first: what still goes on, then by end, then by start. */
export function byPeriod(a: Period | null, b: Period | null): number {
  if (!a || !b) return Number(!a) - Number(!b)
  const end = (period: Period) => (period.endUnknown ? period.start : (period.end ?? '9999'))
  return end(b).localeCompare(end(a)) || b.start.localeCompare(a.start)
}

/** "4 March 2024": for completion dates. */
export function formatDay(iso: string): string {
  const date = parse(iso)
  return date ? DAY_MONTH_YEAR.format(date) : ''
}

/** ISO date (YYYY-MM-DD or YYYY-MM) for a <time dateTime> attribute. */
/** The year of a date, as the visitor reads it. */
export const yearOf = (iso: string): number => new Date(iso).getUTCFullYear()

export function machineDate(iso: string, precision: Precision = 'month'): string {
  const date = parse(iso)
  if (!date) return ''
  const year = String(date.getUTCFullYear())
  return precision === 'year' ? year : `${year}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

const MINOR_WORDS = new Set(['of', 'the', 'and', 'for', 'in', 'at', 'a', 'an', '&'])

/** Up to two initials for a monogram: "Example Lab" -> "EL". */
export function initials(name: string): string {
  const words = name
    .replace(/\([^)]*\)/g, ' ')
    .split(/[\s\-–—/]+/)
    .filter((word) => word !== '' && !MINOR_WORDS.has(word.toLowerCase()))
  const letters = words.map((word) => word.match(/\p{L}|\p{N}/u)?.[0] ?? '').filter(Boolean)
  return (letters.slice(0, 2).join('') || '·').toUpperCase()
}

/** "1 exhibit", "3 exhibits". */
export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

/** Paragraphs of a plain-text field, split on blank lines. */
export function paragraphs(value: string | null | undefined): string[] {
  return (value ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

// ---------------------------------------------------------------------------
// Studio II (S2): lists and counts in plain words.

const PLAIN_LIST = new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' })

/** "A, B and C". */
export const plainList = (items: readonly string[]): string => PLAIN_LIST.format(items)

/**
 * Phrases joined in plain words, as one sentence: "Machine learning, data
 * pipelines and LLM engineering". A phrase after the first loses its capital
 * unless it starts with an acronym.
 */
export function plainPhrase(items: readonly string[]): string {
  return plainList(items.map((item, index) => (index > 0 && /^[A-Z][a-z]/.test(item) ? item[0].toLowerCase() + item.slice(1) : item)))
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'twenty-nine', 'thirty']

/** "fifteen" up to thirty, then digits. */
export const numberInWords = (value: number): string => NUMBER_WORDS[value] ?? String(value)

/** The name of the site a URL points at: "https://www.coursera.org/verify/x" -> "Coursera". */
export function siteNameOf(url: string): string | null {
  try {
    const parts = new URL(url).hostname.split('.').filter((part) => part !== 'www')
    const name = parts.length >= 2 ? parts[parts.length - 2] : parts[0]
    return name ? name[0].toUpperCase() + name.slice(1) : null
  } catch {
    return null
  }
}

/** A name as a URL segment: lower case, no accents, single hyphens. */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
