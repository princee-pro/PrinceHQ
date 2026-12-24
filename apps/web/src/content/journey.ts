import type { Period } from './format'

// The journey (S4-B): study, work and training on one time axis, so periods
// that ran together are drawn together. Pure: no Payload or Next.js imports.
// Everything is counted in months from January of the first year.

export type JourneyKind = 'study' | 'work' | 'training'
export type JourneyEntry = { id: string; kind: JourneyKind; title: string; detail: string | null; href: string | null; period: Period }
export type JourneyBar = JourneyEntry & {
  /** Months from the start of the axis, and how many months it covers (at least one). */
  start: number
  length: number
  /** Months after that in which it was still going on for some of the time, but the record does not say until when. Drawn dashed. */
  soft: number
  /** The entries that ran in at least one of the same months. */
  overlaps: string[]
}
export type Journey = { years: number[]; months: number; bars: JourneyBar[] }

export const JOURNEY_KINDS: { value: JourneyKind; label: string }[] = [
  { value: 'study', label: 'Study' },
  { value: 'work', label: 'Work' },
  { value: 'training', label: 'Training' },
]

/** Months since year 0. A year alone starts in January and ends in December. */
function monthOf(value: string, edge: 'start' | 'end'): number {
  const [year, month] = value.split('-').map(Number)
  return year * 12 + (month ? month - 1 : edge === 'start' ? 0 : 11)
}

/** `today` closes the entries that are still going on. */
export function buildJourney(entries: JourneyEntry[], today: Date): Journey {
  if (entries.length === 0) return { years: [], months: 0, bars: [] }
  const now = today.getUTCFullYear() * 12 + today.getUTCMonth()
  const spans = entries.map((entry) => {
    const { start, end, endPrecision, endUnknown } = entry.period
    const from = monthOf(start, 'start')
    if (endUnknown) {
      // It ended before the next one of its kind began: that much the record does say.
      const next = Math.min(...entries.filter((other) => other.kind === entry.kind).map((other) => monthOf(other.period.start, 'start')).filter((month) => month > from))
      return { entry, from, to: from, last: Number.isFinite(next) ? next - 1 : from }
    }
    const last = Math.max(from, end === null ? now : monthOf(end, 'end'))
    // "Until 2022" is certain up to the end of 2021.
    const to = end !== null && endPrecision === 'year' ? Math.max(from, monthOf(end, 'start') - 1) : last
    return { entry, from, to, last }
  })
  const firstYear = Math.floor(Math.min(...spans.map(({ from }) => from)) / 12)
  const lastYear = Math.floor(Math.max(...spans.map(({ last }) => last)) / 12)
  const bars = spans
    .map(({ entry, from, to, last }) => ({
      ...entry,
      start: from - firstYear * 12,
      length: to - from + 1,
      soft: last - to,
      overlaps: spans.filter((other) => other.entry.id !== entry.id && other.from <= to && other.to >= from).map((other) => other.entry.id),
    }))
    .sort((a, b) => a.start - b.start || b.length - a.length || a.title.localeCompare(b.title))
  return {
    years: Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index),
    months: (lastYear - firstYear + 1) * 12,
    bars,
  }
}
