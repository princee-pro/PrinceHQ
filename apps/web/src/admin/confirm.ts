import type { DatedRecord } from '@/content/first-met'
import { formatPeriod, machineDate, type Period } from '@/content/format'
import { readYear, type SkillDates, skillDates, type Met } from '@/content/skill-dates'

import { type Doc, type Entry, keyed, refId } from './content'
import { type SkillHint, skillHints } from './suggest'

// What only he can say, in one place (ADR-0039). Pure: over what the Control
// Room loaded. A card is one record that can name skills: a subject of a
// school, a course, a role, a project. It carries what the record names now
// and what its own words suggest, each with the word it rests on. Nothing is
// ticked for him.

export const CARD_KINDS = ['education', 'credentials', 'experience', 'projects'] as const
export type CardKind = (typeof CARD_KINDS)[number]

export type SkillCard = {
  /** "education:3:6b2b…" for a subject, "projects:4" for the rest. What the confirmation is kept under. */
  key: string
  kind: CardKind
  id: number
  /** The subject inside a school. */
  subject: string | null
  title: string
  /** The school, the issuer or the programme, the employer. */
  under: string | null
  when: string | null
  /** The first words of its own text, so that he knows which one it is. */
  says: string | null
  topics: string[]
  linked: number[]
  hints: SkillHint[]
  edit: string
  waits: boolean
}
export type SchoolCard = { id: number; title: string; under: string | null; when: string | null; subjects: number; edit: string }

const text = (value: unknown): string | null => (typeof value === 'string' && value.trim() !== '' ? value.trim() : null)
const refs = (value: unknown): number[] => (Array.isArray(value) ? [...new Set(value.map(refId).filter((id): id is number => id !== null))] : [])
const list = (value: unknown, field: string): string[] => (Array.isArray(value) ? (value as Doc[]).map((row) => text(row[field])).filter((row): row is string => row !== null) : [])
const excerpt = (value: string | null, most = 260): string | null => (value === null || value.length <= most ? value : `${value.slice(0, value.lastIndexOf(' ', most))} …`)

export function periodOf(doc: Doc): Period | null {
  const [from, until] = [text(doc.startDate ?? doc.startedOn), text(doc.endDate ?? doc.completedOn)]
  const unit = doc.periodPrecision === 'year' ? 'year' : 'month'
  // A course stands on the day it was completed. A school or a role without a beginning has no period.
  if (!from) {
    const day = text(doc.completedOn)
    return day ? { start: machineDate(day, 'month'), end: machineDate(day, 'month'), precision: 'month' } : null
  }
  if (doc.endUnknown === true) return { start: machineDate(from, unit), end: null, precision: unit, endUnknown: true }
  const edge = doc.endPrecision === 'year' || doc.endPrecision === 'month' ? doc.endPrecision : unit
  return { start: machineDate(from, unit), end: until ? machineDate(until, edge) : null, precision: unit, ...(until && edge !== unit ? { endPrecision: edge } : {}) }
}

const whenOf = (doc: Doc): string | null => {
  const period = periodOf(doc)
  return period ? formatPeriod(period) : null
}

/** What he works on: what visitors see, and what he is about to publish. A record he keeps private asks nothing. */
const counts = (entry: Entry): boolean => entry.visible || (entry.state !== 'published' && !entry.kept)
const start = (entry: Entry): string => periodOf(entry.latest)?.start ?? '9999'

export function skillCards(entries: readonly Entry[]): { cards: SkillCard[]; schools: SchoolCard[] } {
  const byKey = keyed(entries)
  const skills = entries.filter((entry) => entry.collection === 'skills' && counts(entry))
  const nameOf = (collection: string, value: unknown): string | null => byKey.get(`${collection}:${refId(value)}`)?.title ?? null
  const of = (kind: CardKind) => entries.filter((entry) => entry.collection === kind && counts(entry))
  const base = (entry: Entry) => ({ id: entry.id, edit: `/admin/collections/${entry.collection}/${entry.id}`, waits: entry.state !== 'published' })
  const schools = of('education').sort((a, b) => start(a).localeCompare(start(b)))
  const programmes = new Set(of('credentials').flatMap(({ latest }) => (latest.kind === 'course' ? [refId(latest.parent)] : [])))

  const subjects = schools.flatMap((school) =>
    ((school.latest.modules ?? []) as Doc[]).map((module): SkillCard => ({
      ...base(school),
      key: `education:${school.id}:${String(module.id)}`,
      kind: 'education',
      subject: String(module.id),
      title: text(module.name) ?? 'A subject without a name',
      under: nameOf('organizations', school.latest.institution) ?? school.title,
      when: whenOf(school.latest),
      says: excerpt(text(module.summary)),
      topics: list(module.topics, 'topic'),
      linked: refs(module.skills),
      // Its name may say it ("Databases"), and so do its topics.
      hints: skillHints({ title: module.name, summary: module.summary, topics: module.topics, skills: module.skills }, skills, [], 6),
    })),
  )
  const courses = of('credentials')
    // A programme whose courses are listed speaks through them.
    .filter(({ id, latest }) => latest.kind === 'course' || !programmes.has(id))
    .sort((a, b) => start(a).localeCompare(start(b)) || a.title.localeCompare(b.title))
    .map((entry): SkillCard => {
      const programme = byKey.get(`credentials:${refId(entry.latest.parent)}`)
      return {
        ...base(entry),
        key: `credentials:${entry.id}`,
        kind: 'credentials',
        subject: null,
        title: entry.title,
        under: programme?.title ?? nameOf('organizations', entry.latest.issuer),
        when: whenOf(entry.latest) ?? (programme ? whenOf(programme.latest) : null),
        says: excerpt(text(entry.latest.narrative)),
        topics: list(entry.latest.syllabus, 'topic'),
        linked: refs(entry.latest.skills),
        hints: skillHints(entry.latest, skills, [], 6),
      }
    })
  const roles = of('experience')
    .sort((a, b) => start(b).localeCompare(start(a)))
    .map((entry): SkillCard => ({
      ...base(entry),
      key: `experience:${entry.id}`,
      kind: 'experience',
      subject: null,
      title: nameOf('organizations', entry.latest.organization) ?? entry.title,
      under: entry.latest.organization ? entry.title : null,
      when: whenOf(entry.latest),
      says: excerpt(text(entry.latest.summary)),
      topics: list(entry.latest.methods, 'method'),
      linked: refs(entry.latest.stack),
      hints: skillHints({ ...entry.latest, position: entry.latest.role }, skills, [], 8),
    }))
  const projects = of('projects')
    .sort((a, b) => Number(a.latest.order ?? 999) - Number(b.latest.order ?? 999))
    .map((entry): SkillCard => ({
      ...base(entry),
      key: `projects:${entry.id}`,
      kind: 'projects',
      subject: null,
      title: entry.title,
      under: null,
      when: null,
      says: excerpt(text(entry.latest.summary)),
      topics: [],
      linked: [...new Set([...refs(entry.latest.skills), ...refs(entry.latest.stack)])],
      hints: skillHints(entry.latest, skills, entries.filter((room) => room.collection === 'rooms' && refId(room.latest.project) === entry.id).map(({ latest }) => latest), 8),
    }))
  return {
    cards: [...subjects, ...courses, ...roles, ...projects],
    schools: schools.map((school) => ({
      id: school.id,
      title: nameOf('organizations', school.latest.institution) ?? school.title,
      under: school.latest.institution ? school.title : null,
      when: whenOf(school.latest),
      subjects: Array.isArray(school.latest.modules) ? school.latest.modules.length : 0,
      edit: `/admin/collections/education/${school.id}`,
    })),
  }
}

export type SkillRow = { id: number; name: string; edit: string; waits: boolean; met: Met | null; /** He said that he does not remember. */ unknown: boolean; dates: SkillDates }

/** Each skill with his word and with what the records say, from the versions he is working on. */
export function skillRows(entries: readonly Entry[]): SkillRow[] {
  const byKey = keyed(entries)
  const open = entries.filter(counts)
  const slugs = (ids: number[]) => ids.map((id) => ({ slug: String(id), name: '' }))
  const nameOf = (value: unknown): string | null => byKey.get(`organizations:${refId(value)}`)?.title ?? null
  const programmes = new Set(open.flatMap(({ collection, latest }) => (collection === 'credentials' && latest.kind === 'course' ? [refId(latest.parent)] : [])))
  const records = open.flatMap((entry): DatedRecord[] => {
    const { collection, id, latest } = entry
    const record = { id: `${collection}:${id}`, href: `/admin/collections/${collection}/${id}` }
    if (collection === 'education') return [{ ...record, kind: 'study', title: nameOf(latest.institution) ?? entry.title, from: entry.title, period: periodOf(latest), skills: slugs(((latest.modules ?? []) as Doc[]).flatMap((module) => refs(module.skills))) }]
    if (collection === 'experience') return [{ ...record, kind: 'work', title: nameOf(latest.organization) ?? entry.title, from: entry.title, period: periodOf(latest), skills: slugs(refs(latest.stack)) }]
    if (collection !== 'credentials' || programmes.has(id)) return []
    const programme = byKey.get(`credentials:${refId(latest.parent)}`)
    const day = text(latest.completedOn)
    return [{ ...record, kind: 'course', title: entry.title, from: programme?.title ?? nameOf(latest.issuer), period: periodOf(latest) ?? (programme ? periodOf(programme.latest) : null), skills: slugs(refs(latest.skills)), provenOn: day && (text(latest.verificationUrl) || latest.certificateImage) ? day.slice(0, 10) : null }]
  })
  return open
    .filter(({ collection }) => collection === 'skills')
    .map((entry): SkillRow => {
      const year = readYear(entry.latest.metYear)
      const met = year === null ? null : { year, until: readYear(entry.latest.metUntil), about: entry.latest.metAbout !== false, how: text(entry.latest.metHow) }
      return { id: entry.id, name: entry.title, edit: `/admin/collections/skills/${entry.id}`, waits: entry.state !== 'published', met, unknown: met === null && entry.latest.metUnknown === true, dates: skillDates(String(entry.id), records, met) }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** A key a form may post: only the four kinds, a number, and a subject for a school. */
export function readKey(key: unknown): { kind: CardKind; id: number; subject: string | null } | null {
  const match = typeof key === 'string' ? /^(education|credentials|experience|projects):(\d{1,9})(?::([A-Za-z0-9-]{1,64}))?$/.exec(key) : null
  if (!match) return null
  const [, kind, id, subject] = match
  if ((kind === 'education') !== (subject !== undefined)) return null
  return { kind: kind as CardKind, id: Number(id), subject: subject ?? null }
}

const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((id) => b.includes(id))

/**
 * What a record says once these skills are its skills, or null when that is
 * what it says already. A project keeps two lists: what is new goes to its
 * tools when it is a tool, and to its skills when it is not.
 */
export function withSkills(kind: CardKind, latest: Doc, subject: string | null, chosen: readonly number[], tools: ReadonlySet<number>): Doc | null {
  const keep = (value: unknown, extra: readonly number[] = []) => [...refs(value).filter((id) => chosen.includes(id)), ...extra]
  if (kind === 'education') {
    const subjects = (latest.modules ?? []) as Doc[]
    const mine = subjects.find(({ id }) => String(id) === subject)
    if (!mine || same(refs(mine.skills), chosen)) return null
    return { modules: subjects.map((one) => (one === mine ? { ...one, skills: keep(one.skills, chosen.filter((id) => !refs(one.skills).includes(id))) } : one)) }
  }
  if (kind === 'projects') {
    const now = [...new Set([...refs(latest.skills), ...refs(latest.stack)])]
    if (same(now, chosen)) return null
    const fresh = chosen.filter((id) => !now.includes(id))
    return { skills: keep(latest.skills, fresh.filter((id) => !tools.has(id))), stack: keep(latest.stack, fresh.filter((id) => tools.has(id))) }
  }
  const field = kind === 'experience' ? 'stack' : 'skills'
  const now = refs(latest[field])
  return same(now, chosen) ? null : { [field]: keep(latest[field], chosen.filter((id) => !now.includes(id))) }
}
