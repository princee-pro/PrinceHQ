import { formatDay, formatPeriod, type Period, plural } from './format'
import type { Stop } from './tours'
import { plain, said, waysToSay } from './ways-to-say'

// A tour for any skill (ADR-0042). Nobody writes one: the stops are the
// published records that list the skill, in the order learned, used, built,
// planned. Where a page of his names the skill in a sentence, the stop leads
// to that sentence and quotes it. Pure: no Payload or Next.js imports.

/** A part of a public page, with its words. */
export type Passage = { href: string; part: string; heading: string | null; words: string }
export type TourCourse = { title: string; href: string | null; from: string | null; /** `from` is a programme it belongs to, not only who gave it. */ part: boolean; topics: string[]; /** The day it was finished, or the months it ran: only what the record knows. */ finished: string | null; period: Period | null; /** Anyone can check its certificate on its page. */ proven: boolean }
export type TourRole = { title: string; href: string | null; from: string | null; period: Period | null }
export type TourProject = { title: string; href: string; slug: string; stateNote: string | null; built: boolean; passages: Passage[] }
export type SkillTourInput = { slug: string; name: string; courses: TourCourse[]; roles: TourRole[]; projects: TourProject[] }

const KINDS = ['learned', 'used', 'built', 'planned'] as const
export type StopKind = (typeof KINDS)[number]
export type SkillStop = Stop & { kind: StopKind; quote: string | null }
export type SkillTour = { slug: string; title: string; href: string; stops: SkillStop[]; /** How many records of each kind the tour leaves out. */ left: number }

export const KIND_NAMES: Record<StopKind, string> = { learned: 'Learned', used: 'Used at work', built: 'Built', planned: 'Planned' }

const MOST: Record<StopKind, number> = { learned: 2, used: 2, built: 3, planned: 1 }
const QUOTE = 190

/** The first whole sentence that names the skill, short enough to be read at a glance. */
export function sentenceWith(name: string, words: string): string | null {
  const ways = waysToSay(name)
  const sentences = words.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[\p{Lu}\p{N}"“])/u)
  const found = sentences.map((sentence) => sentence.trim()).filter((sentence) => /[.!?]$/.test(sentence) && sentence.length >= 40 && ways.some((way) => said(plain(sentence), way)))
  return found.find((sentence) => sentence.length <= QUOTE) ?? null
}

/** Where a project names it: a sentence before a heading, and its own first page before the pages inside it. */
function placeIn(name: string, project: TourProject): { passage: Passage; quote: string | null } | null {
  for (const passage of project.passages) {
    const quote = sentenceWith(name, passage.words)
    if (quote) return { passage, quote }
  }
  const ways = waysToSay(name)
  const titled = project.passages.find(({ heading }) => heading !== null && ways.some((way) => said(plain(heading), way)))
  return titled ? { passage: titled, quote: null } : null
}

const covered = (topics: string[]): string => (topics.length === 0 ? '' : ` It covered ${topics.slice(0, 3).map((topic) => topic.replace(/[.\s]+$/, '')).join('; ')}.`)
const stop = (kind: StopKind, href: string, title: string, say: string, minutes: number, quote: string | null = null): SkillStop => ({ kind, href, path: href.split('#')[0], title, say, minutes, short: false, quote })

/**
 * The way of a skill, or null when a tour would say no more than its page: it
 * needs three stops, of two different kinds.
 */
export function skillTour({ slug, name, courses, roles, projects }: SkillTourInput): SkillTour | null {
  // A course whose certificate can be checked says more than one that asks to be believed.
  const learned = [...courses]
    .sort((a, b) => Number(b.proven) - Number(a.proven) || (a.finished ?? a.period?.start ?? '9').localeCompare(b.finished ?? b.period?.start ?? '9'))
    .flatMap((course) => {
      if (!course.href) return []
      const from = course.from ? `${course.part ? 'Part of' : 'From'} ${course.from}` : 'It taught me this'
      const when = course.period ? `, ${formatPeriod(course.period)}` : course.finished ? `, finished on ${formatDay(course.finished)}` : ''
      return [stop('learned', course.href, course.title, `${from}${when}.${covered(course.topics)}${course.proven ? ' You can check the certificate there.' : ''}`, 1)]
    })
  const used = roles.flatMap((role) => (role.href ? [stop('used', role.href, role.from ?? role.title, `I used it here as ${role.title}${role.period ? `, ${formatPeriod(role.period)}` : ''}.`, 2)] : []))
  const of = (built: boolean) =>
    projects
      .filter((project) => project.built === built)
      .map((project) => ({ project, place: placeIn(name, project) }))
      .sort((a, b) => Number(Boolean(b.place?.quote)) - Number(Boolean(a.place?.quote)) || Number(Boolean(b.place)) - Number(Boolean(a.place)))
      .map(({ project, place }) => {
        const state = project.stateNote ? ` ${project.stateNote.replace(/[.\s]+$/, '')}.` : ''
        const say = built ? `${place?.quote ? `I wrote here: “${place.quote}”` : 'This project is made with it.'}${state}` : `A design that calls for it. It is not built yet.${place?.quote ? ` “${place.quote}”` : ''}`
        return stop(built ? 'built' : 'planned', place ? `${place.passage.href}#${place.passage.part}` : project.href, project.title, say, 2, place?.quote ?? null)
      })
  const groups: Record<StopKind, SkillStop[]> = { learned, used, built: of(true), planned: of(false) }
  const chosen = KINDS.map((kind) => groups[kind].slice(0, MOST[kind]))
  const stops = chosen.flat()
  const kinds = chosen.filter((group) => group.length > 0).length
  if (stops.length < 3 || kinds < 2) return null
  // The short way: the first of each kind, when that leaves something out.
  if (kinds < stops.length) for (const group of chosen) if (group[0]) group[0].short = true
  return { slug: `skill-${slug}`, title: name, href: `/skills/${slug}`, stops, left: KINDS.reduce((sum, kind) => sum + groups[kind].length, 0) - stops.length }
}

/** "2 courses, 1 role and 3 projects that exist": what a tour goes along. */
export function wayInWords(stops: readonly SkillStop[]): string {
  const count = (kind: StopKind) => stops.filter((one) => one.kind === kind).length
  const parts = [
    count('learned') > 0 ? plural(count('learned'), 'course') : null,
    count('used') > 0 ? plural(count('used'), 'role') : null,
    count('built') > 0 ? plural(count('built'), 'project') : null,
    count('planned') > 0 ? `${plural(count('planned'), 'design')} that ${count('planned') === 1 ? 'is' : 'are'} not built yet` : null,
  ].filter((part): part is string => part !== null)
  return parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
}
