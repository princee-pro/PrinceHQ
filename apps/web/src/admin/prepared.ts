import type { SkillCard } from './confirm'
import type { Doc, Entry } from './content'
import type { Finding } from './health'

// What is prepared for him to confirm (ADR-0043). Pure. Two sources: what the
// records of this site say about each other, worked out at every visit, and
// notes that were prepared outside it (from a repository, a certificate, a
// message) and are kept in his own preferences. An inference is never a fact
// here: every line names what it rests on, falls into one of four kinds, and
// changes nothing until he says so. Then it is a draft.

const DATE = /^\d{4}-\d{2}-\d{2}$/
/** What one click may change, and to what. Everything else is his to edit in the record. */
const WAY_FIELDS: Record<string, Record<string, 'date' | 'skills' | string[]> | undefined> = {
  credentials: { status: ['in-progress', 'completed'], startedOn: 'date', completedOn: 'date' },
  projects: { skills: 'skills', stack: 'skills' },
}

export const LEVELS = ['conflict', 'documented', 'likely', 'unknown'] as const
export type Level = (typeof LEVELS)[number]

/** A change he can take over with one click, for two sources that disagree. */
export type PreparedWay = { label: string; change: Doc }
/** One note as it is kept: by address name, so that it survives a restore. */
export type Note = { id: string; level: Level; /** "projects:axiis" */ record: string; /** The address name of a skill the record does not list yet. */ skill: string | null; /** The subject of a school it speaks of. */ part: string | null; /** What the record says now, for a conflict. */ says: string | null; evidence: string; /** The document it was read from. */ where: string; ways: PreparedWay[] }

export type Item = {
  id: string
  level: Level
  record: { title: string; edit: string; kind: string; live: boolean }
  skill: { id: number; name: string } | null
  /** Under what the page "To confirm" keeps this record. */
  key: string | null
  says: string | null
  evidence: string
  where: string | null
  ways: string[]
}

const text = (value: unknown, most = 600): string | null => (typeof value === 'string' && value.trim() !== '' ? value.trim().slice(0, most) : null)

/** The notes as they were kept, and nothing that is not one. */
export function readNotes(value: unknown): Note[] {
  const list = typeof value === 'object' && value !== null && Array.isArray((value as Doc).notes) ? ((value as Doc).notes as Doc[]) : []
  return list.flatMap((row): Note[] => {
    const [id, record, evidence, where] = [text(row?.id, 80), text(row?.record, 160), text(row?.evidence), text(row?.where, 200)]
    const level = LEVELS.find((one) => one === row?.level)
    if (!id || !record || !evidence || !where || !level) return []
    const ways = Array.isArray(row.ways) ? (row.ways as Doc[]).flatMap((way) => (text(way?.label) && typeof way.change === 'object' && way.change !== null ? [{ label: text(way.label) as string, change: way.change as Doc }] : [])) : []
    return [{ id: `n:${id}`, level, record, skill: text(row.skill, 120), part: text(row.part, 160), says: text(row.says), evidence, where, ways }]
  })
}

/** The change of a note, when it is one this page may make: dates and a state of a certificate, the skills of a project. */
export function changeOf(collection: string, change: Doc, skills: ReadonlyMap<string, number>): Doc | null {
  const fields = WAY_FIELDS[collection]
  if (!fields || Object.keys(change).length === 0) return null
  const data: Doc = {}
  for (const [name, value] of Object.entries(change)) {
    const kind = fields[name]
    if (kind === 'skills') {
      if (!Array.isArray(value)) return null
      const ids = value.map((slug) => skills.get(String(slug)))
      if (ids.some((id) => id === undefined)) return null
      data[name] = ids
    } else if (kind === 'date') {
      if (value !== null && !(typeof value === 'string' && DATE.test(value))) return null
      data[name] = value === null ? null : `${value}T00:00:00.000Z`
    } else if (Array.isArray(kind)) {
      if (!kind.includes(String(value))) return null
      data[name] = value
    } else return null
  }
  return data
}

const KIND_NAMES: Record<string, string> = { projects: 'project', credentials: 'certificate', experience: 'role', education: 'school', skills: 'skill' }

type Input = { cards: readonly SkillCard[]; entries: readonly Entry[]; findings: readonly Finding[]; notes: readonly Note[]; settled: ReadonlySet<string> }

/** Everything that waits for his word, in four kinds. What he has settled is not in it. */
export function preparedItems({ cards, entries, findings, notes, settled }: Input): Item[] {
  const bySlug = new Map(entries.map((entry) => [`${entry.collection}:${text(entry.latest.slug) ?? ''}`, entry]))
  const byId = new Map(entries.map((entry) => [`${entry.collection}:${entry.id}`, entry]))
  const items: Item[] = []
  const taken = new Set<string>()

  for (const note of notes) {
    const entry = bySlug.get(note.record)
    if (!entry) continue
    const record = { title: entry.title, edit: `/admin/collections/${entry.collection}/${entry.id}`, kind: KIND_NAMES[entry.collection] ?? 'page', live: entry.visible }
    if (note.skill === null) {
      items.push({ id: note.id, level: note.level, record, skill: null, key: null, says: note.says, evidence: note.evidence, where: note.where, ways: note.ways.map(({ label }) => label) })
      continue
    }
    const skill = bySlug.get(`skills:${note.skill}`)
    const card = cards.find((one) => one.kind === entry.collection && one.id === entry.id && (one.subject === null || one.title === note.part))
    if (!skill || !card || card.linked.includes(skill.id)) continue
    taken.add(`${card.key}+${skill.id}`)
    items.push({ id: note.id, level: note.level, record: { ...record, title: card.subject === null ? entry.title : `${card.title}, ${card.under ?? ''}` }, skill: { id: skill.id, name: skill.title }, key: card.key, says: null, evidence: note.evidence, where: note.where, ways: [] })
  }

  for (const card of cards) {
    const entry = byId.get(`${card.kind}:${card.id}`)
    const record = { title: card.subject === null ? card.title : `${card.title}, ${card.under ?? ''}`, edit: card.edit, kind: KIND_NAMES[card.kind], live: entry?.visible ?? false }
    const proven = card.kind === 'credentials' && Boolean(text(entry?.latest.verificationUrl) || entry?.latest.certificateImage)
    for (const hint of card.hints) {
      if (taken.has(`${card.key}+${hint.id}`)) continue
      // A certificate that names it in its title proves it. A sentence of his own is a sign, not a proof.
      const named = proven && card.title.toLowerCase().includes(hint.because.toLowerCase())
      items.push({ id: `w:${card.key}+${hint.id}`, level: named ? 'documented' : 'likely', record, skill: { id: hint.id, name: hint.name }, key: card.key, says: null, evidence: named ? `The certificate itself is called “${card.title}”, and it can be checked.` : `Its own words name “${hint.because}”.`, where: null, ways: [] })
    }
    if (card.kind === 'education' && card.linked.length === 0 && card.hints.length === 0 && !items.some(({ key }) => key === card.key)) {
      items.push({ id: `e:${card.key}`, level: 'unknown', record, skill: null, key: card.key, says: null, evidence: card.says ? 'Its sentence names none of your skills.' : 'The record has its name and nothing else.', where: null, ways: [] })
    }
  }

  const linked = new Set(cards.flatMap((card) => card.linked))
  for (const entry of entries) {
    if (entry.collection !== 'skills' || !(entry.visible || (entry.state !== 'published' && !entry.kept)) || linked.has(entry.id)) continue
    items.push({ id: `s:${entry.id}`, level: 'unknown', record: { title: entry.title, edit: `/admin/collections/skills/${entry.id}`, kind: 'skill', live: entry.visible }, skill: null, key: null, says: null, evidence: 'It is on the Skills page, and no course, role or project lists it.', where: null, ways: [] })
  }
  const noted = new Set(items.map(({ record }) => record.edit))
  for (const finding of findings) {
    const level: Level | null = finding.check === 'dates' ? 'conflict' : finding.check === 'proof' ? 'unknown' : null
    // A note says more about the same record than the check does.
    if (level === null || (level === 'unknown' && noted.has(finding.href))) continue
    items.push({ id: `f:${finding.id}`, level, record: { title: finding.record, edit: finding.href, kind: level === 'unknown' ? 'certificate' : 'record', live: true }, skill: null, key: null, says: null, evidence: finding.says, where: null, ways: [] })
  }
  return items.filter(({ id }) => !settled.has(id)).sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level))
}

/** The skills each record would list, once these lines are true. */
export function toLink(items: readonly Item[], chosen: ReadonlySet<string>, cards: readonly SkillCard[]): Map<string, number[]> {
  const result = new Map<string, number[]>()
  for (const { id, key, skill } of items) {
    if (!chosen.has(id) || key === null || skill === null) continue
    const linked = result.get(key) ?? cards.find((card) => card.key === key)?.linked ?? []
    result.set(key, linked.includes(skill.id) ? linked : [...linked, skill.id])
  }
  return result
}
