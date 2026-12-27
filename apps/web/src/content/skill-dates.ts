import { earliestFirst, type DatedRecord } from './first-met'
import type { Period } from './format'

// Four dates that are not the same thing (ADR-0039). Pure: no Payload or
// Next.js imports. When he first met a skill is his own word, and only his.
// When he studied it, when he used it at work, and the first day a document
// proves it are read from the records, and nobody types them in. Where there
// is nothing to read, there is no date.

/** His own word: a year and whether he is sure of it, or the two years between which it was. */
export type Met = { year: number; until?: number | null; about: boolean; how: string | null }
export type Dated = DatedRecord & { period: Period }

export type SkillDates = {
  met: Met | null
  /** The first dated subject, course or programme that lists it. */
  studied: Dated | null
  /** The first dated role that lists it. */
  atWork: Dated | null
  /** The first certificate that can be checked, and the day it was given. */
  documented: (Dated & { provenOn: string }) | null
  /** Everything dated that lists it, the earliest first. */
  all: Dated[]
  /** His word says later than a record that was already over: one of the two is wrong. */
  contradicts: Dated | null
}

const yearOf = (value: string): number => Number(value.slice(0, 4))

export function skillDates(slug: string, records: readonly DatedRecord[], met: Met | null = null): SkillDates {
  const all = records.filter((record): record is Dated => record.period !== null && record.skills.some((skill) => skill.slug === slug)).sort((a, b) => earliestFirst({ ...a, title: '' }, { ...b, title: '' }) || (a.provenOn ?? '').localeCompare(b.provenOn ?? '') || a.title.localeCompare(b.title))
  const documented = all
    .filter((record): record is Dated & { provenOn: string } => typeof record.provenOn === 'string')
    .sort((a, b) => a.provenOn.localeCompare(b.provenOn))
  const over = met ? all.find(({ period }) => period.end !== null && !period.endUnknown && yearOf(period.end) < met.year) : undefined
  return {
    met,
    studied: all.find(({ kind }) => kind !== 'work') ?? null,
    atWork: all.find(({ kind }) => kind === 'work') ?? null,
    documented: documented[0] ?? null,
    all,
    contradicts: over ?? null,
  }
}

/** "about 2019", "2019", "between 2019 and 2021". */
export const sayMet = ({ year, until, about }: Met): string => (until && until > year ? `between ${year} and ${until}` : about ? `about ${year}` : String(year))

/** What the record knows: a course says when, a school or a role only says within which months. */
export const isSpan = ({ period }: { period: Period }): boolean => period.end === null || Boolean(period.endUnknown) || period.end.slice(0, 7) !== period.start.slice(0, 7)

const THIS_CENTURY = 1990
/** A year he can mean, or null. */
export function readYear(value: unknown, now = new Date().getUTCFullYear()): number | null {
  const year = typeof value === 'number' ? value : typeof value === 'string' && /^\d{4}$/.test(value.trim()) ? Number(value) : Number.NaN
  return Number.isInteger(year) && year >= THIS_CENTURY && year <= now ? year : null
}
