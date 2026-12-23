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
    const from = monthOf(entry.period.start, 'start')
    return { entry, from, to: Math.max(from, entry.period.end === null ? now : monthOf(entry.period.end, 'end')) }
  })
  const firstYear = Math.floor(Math.min(...spans.map(({ from }) => from)) / 12)
  const lastYear = Math.floor(Math.max(...spans.map(({ to }) => to)) / 12)
  const bars = spans
    .map(({ entry, from, to }) => ({
      ...entry,
      start: from - firstYear * 12,
      length: to - from + 1,
      overlaps: spans.filter((other) => other.entry.id !== entry.id && other.from <= to && other.to >= from).map((other) => other.entry.id),
    }))
    .sort((a, b) => a.start - b.start || b.length - a.length || a.title.localeCompare(b.title))
  return {
    years: Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index),
    months: (lastYear - firstYear + 1) * 12,
    bars,
  }
}
