import type { Period } from './format'

// Every skill at the first dated record that lists it (ADR-0036). Pure: no
// Payload or Next.js imports. The record decides, not a memory: a skill whose
// records have no date is not placed, and is said to be missing.

export type DatedRecord = { id: string; kind: 'study' | 'work' | 'course'; title: string; from: string | null; href: string | null; period: Period | null; skills: { slug: string; name: string }[]; /** The day on a certificate that anyone can check. */ provenOn?: string | null }
export type Step = Omit<DatedRecord, 'period' | 'provenOn'> & {
  period: Period
  /** How many there were before this step, and with it. */
  before: number
  total: number
  /** Months from the first step. */
  at: number
}
export type FirstMet = { steps: Step[]; total: number; months: number; /** Listed by records without a date, or by none. */ undated: { slug: string; name: string }[] }

const monthOf = (value: string): number => {
  const [year, month] = value.split('-').map(Number)
  return year * 12 + (month ? month - 1 : 0)
}
/** An open end is the longest. */
const endOf = ({ end }: Period): number => (end === null ? Number.POSITIVE_INFINITY : monthOf(end))

/** The earlier beginning first. Two that began together: the shorter one, because it says more exactly when. */
export const earliestFirst = (a: { title: string; period: Period }, b: { title: string; period: Period }): number =>
  monthOf(a.period.start) - monthOf(b.period.start) || endOf(a.period) - endOf(b.period) || a.title.localeCompare(b.title)

export function firstMet(records: readonly DatedRecord[], all: readonly { slug: string; name: string }[]): FirstMet {
  const dated = records
    .filter((record): record is DatedRecord & { period: Period } => record.period !== null && record.skills.length > 0)
    .sort(earliestFirst)
  const seen = new Set<string>()
  const steps: Step[] = []
  const origin = dated.length > 0 ? monthOf(dated[0].period.start) : 0
  for (const record of dated) {
    const fresh = record.skills.filter((skill, index, list) => !seen.has(skill.slug) && list.findIndex((other) => other.slug === skill.slug) === index)
    if (fresh.length === 0) continue
    const before = seen.size
    for (const skill of fresh) seen.add(skill.slug)
    steps.push({ ...record, skills: fresh.sort((a, b) => a.name.localeCompare(b.name)), before, total: seen.size, at: monthOf(record.period.start) - origin })
  }
  return { steps, total: seen.size, months: steps.length > 0 ? steps[steps.length - 1].at : 0, undated: all.filter((skill) => !seen.has(skill.slug)) }
}
