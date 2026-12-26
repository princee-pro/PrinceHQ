import { labelFor, type Option, SKILL_GROUPS } from './options'

// The credential library (ADR-0037). One list of entries, arranged in six
// ways. Pure: no Payload or Next.js imports. Everything follows from what a
// record holds; an entry without a date or a certificate says so.

type Named = { slug: string; name: string }
export type LibrarySource = {
  id: number
  title: string
  issuer: { name: string } | null
  completedOn: string | null
  period: { start: string; end: string | null } | null
  status: string
  verificationUrl: string | null
  certificate: unknown
  skills: (Named & { discipline: string })[]
}
export type LibraryProgramme = LibrarySource & { courses: LibrarySource[] }

/** What a visitor can check with their own eyes. */
export type Proof = 'both' | 'link' | 'picture' | 'none'
export const PROOFS: { value: Proof; title: string; note: string }[] = [
  { value: 'both', title: 'Certificate here, and checkable at the issuer', note: 'Open the certificate, then the issuer’s own page about it.' },
  { value: 'link', title: 'Checkable at the issuer', note: 'The issuer’s page confirms it. The certificate is not on this site.' },
  { value: 'picture', title: 'Certificate here', note: 'The issuer offers no page to check it.' },
  { value: 'none', title: 'On my record, with nothing to check yet', note: 'I completed these. Their certificates are not on this site yet.' },
]

export type Entry = {
  id: number
  title: string
  institution: string | null
  /** The programme it belongs to, or itself when it is one. */
  programme: { id: number; title: string } | null
  isProgramme: boolean
  proof: Proof
  /** The day it was completed. */
  day: string | null
  /** The months it ran, its own or its programme's. */
  within: { start: string; end: string | null } | null
  skills: Named[]
  subjects: string[]
}

export const proofOf = (source: Pick<LibrarySource, 'verificationUrl' | 'certificate'>): Proof =>
  source.certificate ? (source.verificationUrl ? 'both' : 'picture') : source.verificationUrl ? 'link' : 'none'

/** Programmes with their courses in the order given, then the single certificates. */
export function entriesOf(programmes: readonly LibraryProgramme[], standalone: readonly LibrarySource[]): Entry[] {
  const entry = (source: LibrarySource, programme: LibraryProgramme | null, isProgramme: boolean): Entry => ({
    id: source.id,
    title: source.title,
    institution: source.issuer?.name ?? programme?.issuer?.name ?? null,
    programme: programme ? { id: programme.id, title: programme.title } : null,
    isProgramme,
    proof: proofOf(source),
    day: source.completedOn?.slice(0, 10) ?? null,
    within: source.period ?? programme?.period ?? null,
    skills: source.skills.map(({ slug, name }) => ({ slug, name })),
    subjects: [...new Set(source.skills.map(({ discipline }) => discipline))],
  })
  return [...programmes.flatMap((programme) => [entry(programme, programme, true), ...programme.courses.map((course) => entry(course, programme, false))]), ...standalone.map((source) => entry(source, null, false))]
}

export type Group = { key: string; title: string; note: string | null; entries: number[] }
export type Arrangement = { key: 'programme' | 'institution' | 'subject' | 'skill' | 'date' | 'proof'; label: string; /** Whether its groups open at once: a few long ones do, many short ones do not. */ open: boolean; groups: Group[] }

const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const monthName = (month: string): string => MONTH.format(new Date(`${month.slice(0, 7)}-01T00:00:00Z`))

function grouped(entries: readonly Entry[], keysOf: (entry: Entry) => string[]): Map<string, number[]> {
  const groups = new Map<string, number[]>()
  for (const entry of entries) for (const key of keysOf(entry)) groups.set(key, [...(groups.get(key) ?? []), entry.id])
  return groups
}
const most = (a: Group, b: Group): number => b.entries.length - a.entries.length || a.title.localeCompare(b.title)

/** The same entries, arranged by what a visitor is looking for. An arrangement with a single group says nothing and is left out. */
export function arrangementsOf(entries: readonly Entry[], subjects: readonly Option[] = SKILL_GROUPS): Arrangement[] {
  const names = new Map(entries.flatMap(({ skills }) => skills.map(({ slug, name }) => [slug, name])))
  const from = (groups: Map<string, number[]>, title: (key: string) => string, note: (key: string) => string | null = () => null): Group[] => [...groups].map(([key, ids]) => ({ key, title: title(key), note: note(key), entries: ids }))

  const programmes = entries.filter(({ isProgramme }) => isProgramme)
  const singles = entries.filter(({ programme }) => programme === null).map(({ id }) => id)
  // A course is counted by its own subjects; a programme only when its courses are not listed, so nothing counts twice.
  const withCourses = new Set(entries.filter(({ isProgramme, programme }) => !isProgramme && programme).map(({ programme }) => programme?.id))
  const teaching = entries.filter(({ id, isProgramme }) => !isProgramme || !withCourses.has(id))
  const dated = entries.filter(({ day }) => day !== null).sort((a, b) => (b.day ?? '').localeCompare(a.day ?? ''))
  const undated = entries.filter(({ day }) => day === null)

  const all: Arrangement[] = [
    {
      key: 'programme',
      label: 'Programme',
      open: false,
      groups: [
        ...programmes.map((programme): Group => ({ key: String(programme.id), title: programme.title, note: programme.institution, entries: entries.filter((entry) => entry.programme?.id === programme.id).map(({ id }) => id) })),
        ...(singles.length > 0 ? [{ key: 'single', title: 'Single certificates', note: null, entries: singles }] : []),
      ],
    },
    { key: 'institution', label: 'Institution', open: false, groups: from(grouped(entries, ({ institution }) => (institution ? [institution] : [])), (key) => key).sort(most) },
    { key: 'subject', label: 'Subject', open: false, groups: from(grouped(teaching, (entry) => entry.subjects), (key) => labelFor(subjects as Option[], key) || key).sort(most) },
    { key: 'skill', label: 'Skill', open: false, groups: from(grouped(teaching, (entry) => entry.skills.map(({ slug }) => slug)), (key) => names.get(key) ?? key).sort(most) },
    {
      key: 'date',
      label: 'Date',
      open: true,
      groups: [
        ...from(grouped(dated, ({ day }) => [day?.slice(0, 7) ?? '']), monthName),
        ...(undated.length > 0 ? [{ key: 'undated', title: 'Without a day of their own', note: 'Taken while their programme ran.', entries: undated.map(({ id }) => id) }] : []),
      ],
    },
    { key: 'proof', label: 'Proof', open: false, groups: PROOFS.map(({ value, title, note }) => ({ key: value, title, note, entries: entries.filter(({ proof }) => proof === value).map(({ id }) => id) })).filter((group) => group.entries.length > 0) },
  ]
  return all.filter(({ key, groups }) => key === 'programme' || groups.length > 1)
}

const DAY = 86_400_000
const at = (value: string): number => Date.parse(`${value.length === 7 ? `${value}-01` : value.slice(0, 10)}T00:00:00Z`) / DAY
/** The last day of a month that is only known as a month. */
const until = (value: string): number => {
  if (value.length > 7) return at(value)
  const [year, month] = value.split('-').map(Number)
  return Date.UTC(year, month, 0) / DAY
}

export type Rail = {
  years: { x: number; label: string }[]
  /** A bar for each programme. Two that ran at once stand in two rows. */
  programmes: { id: number; title: string; from: number; to: number; row: number }[]
  /** A sheet for each course: where it lies along the time, in percent, and how high in its pile. */
  sheets: { id: number; x: number; level: number; proof: Proof; dated: boolean }[]
  levels: number
}

/** The certificates on a line of time. A course without a day lies along its programme's months. Null when nothing has a date. */
export function railOf(entries: readonly Entry[], sheet = 2.1): Rail | null {
  const programmes = entries.filter((entry): entry is Entry & { within: { start: string; end: string } } => entry.isProgramme && entry.within?.end != null)
  if (programmes.length === 0) return null
  const [first, last] = [Math.min(...programmes.map(({ within }) => at(within.start))), Math.max(...programmes.map(({ within }) => until(within.end)))]
  const x = (day: number) => Math.min(100, Math.max(0, ((day - first) / (last - first)) * 100))
  const rows: number[] = []
  const bars = programmes
    .map(({ id, title, within }) => ({ id, title, from: x(at(within.start)), to: x(until(within.end)) }))
    .sort((a, b) => a.from - b.from)
    .map((bar) => {
      const free = rows.findIndex((end) => end <= bar.from)
      const row = free === -1 ? rows.length : free
      rows[row] = bar.to
      return { ...bar, row }
    })
  // Side by side in columns as wide as a sheet, about a fortnight each, and on a pile within one.
  const piles = new Map<number, number>()
  const placed = entries
    .filter(({ isProgramme, programme }) => !isProgramme && programme && bars.some(({ id }) => id === programme.id))
    .map((entry) => {
      if (entry.day) return { entry, x: x(at(entry.day)), dated: true }
      const bar = bars.find(({ id }) => id === entry.programme?.id) ?? bars[0]
      const undated = entries.filter((other) => !other.isProgramme && !other.day && other.programme?.id === entry.programme?.id)
      return { entry, x: bar.from + ((undated.indexOf(entry) + 0.5) / undated.length) * (bar.to - bar.from), dated: false }
    })
    .sort((a, b) => a.x - b.x)
    .map(({ entry, x: left, dated }) => {
      const column = Math.min(Math.floor(left / sheet), Math.floor(100 / sheet) - 1)
      const level = piles.get(column) ?? 0
      piles.set(column, level + 1)
      return { id: entry.id, x: column * sheet, level, proof: entry.proof, dated }
    })
  const [from, to] = [new Date(first * DAY).getUTCFullYear(), new Date(last * DAY).getUTCFullYear()]
  // The line begins with its first month, and every later year is marked.
  const years = [{ x: 0, label: monthName(new Date(first * DAY).toISOString()) }, ...Array.from({ length: to - from }, (_, index) => ({ x: x(Date.UTC(from + index + 1, 0, 1) / DAY), label: String(from + index + 1) }))]
  return { years, programmes: bars, sheets: placed, levels: Math.max(1, ...piles.values()) }
}

export type Place = { title: string; href: string | null; kind: 'project' | 'role' }
export type Applied = { skill: Named; places: Place[] }

/**
 * Where a skill of an entry was put to work: projects that exist and roles.
 * A design study uses nothing yet, so it does not count (ADR-0031).
 */
export function appliedOf(skills: readonly Named[], evidence: ReadonlyMap<string, { usedIn: { title: string; href: string; built: boolean }[]; practisedAt: { title: string; href: string | null; from: string | null }[] }>): Applied[] {
  return skills.map((skill) => {
    const found = evidence.get(skill.slug)
    return {
      skill,
      places: [
        ...(found?.practisedAt ?? []).map(({ title, href, from }): Place => ({ title: from ?? title, href, kind: 'role' })),
        ...(found?.usedIn ?? []).filter(({ built }) => built).map(({ title, href }): Place => ({ title, href, kind: 'project' })),
      ],
    }
  })
}
