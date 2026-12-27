import type { Period } from './format'

// The record as bars on one line of years (ADR-0049). Plain arithmetic: where
// a period begins and how long it is, in hundredths of the line, because the
// site allows no inline style (src/styles/steps.css).

export type RecordBar = { key: string; kind: 'work' | 'school' | 'training'; name: string; detail: string | null; href: string | null; period: Period }

type Bounded = Pick<RecordBar, 'period'>
const part = (date: string): number => {
  const day = new Date(date)
  return day.getUTCFullYear() + day.getUTCMonth() / 12
}
/** Until the end of the month it names; without an end, until this month is over. */
const until = (period: Period): number => (period.endUnknown ? part(period.start) : part(period.end ?? new Date().toISOString())) + 1 / 12

/** What began first stands on top; of two that began together, the longer one. */
export const byStart = (a: Bounded, b: Bounded): number => part(a.period.start) - part(b.period.start) || until(b.period) - until(a.period)

/** The years the line has to show, whole ones. */
export function yearsOf(bars: readonly Bounded[]): number[] {
  if (bars.length === 0) return []
  const first = Math.floor(Math.min(...bars.map((bar) => part(bar.period.start))))
  const last = Math.ceil(Math.max(...bars.map((bar) => until(bar.period))) - 1e-9)
  return Array.from({ length: Math.max(1, last - first) }, (_, index) => first + index)
}

export function placeOnLine(period: Period, years: readonly number[]): { from: number; long: number } {
  const at = (value: number) => Math.min(100, Math.max(0, ((value - years[0]) / years.length) * 100))
  const from = Math.round(at(part(period.start)))
  return { from, long: Math.max(1, Math.round(at(until(period))) - from) }
}

/** "University of Lay Adventists of Kigali (UNILAK)" is long for a line of years: the short name it gives itself. */
export const shortName = (name: string): string => /\(([A-Z][A-Za-z&. -]{1,14})\)\s*$/.exec(name)?.[1] ?? name

/** What a programme teaches, without the kind of paper it ends with. */
export const shortTitle = (title: string): string => title.replace(/\s+(?:Professional )?(?:Certificate|Certification|Programme|Program)$/i, '') || title
