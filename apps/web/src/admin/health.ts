import { formatPeriod, plural } from '@/content/format'

import { skillRows } from './confirm'
import { type Asset, type Doc, type Entry, type GlobalEntry, refId } from './content'
import { addressesOf, type Reference } from './relations'
import { pairsAlike } from './suggest'
import { wordsOf } from './texts'

// The site checks itself (ADR-0025). Pure functions over what the Control Room
// loaded: no network, no model, no guess. Each check says what is wrong, on
// which record, and where to put it right. A finding can be set aside; its id
// stays the same for as long as the cause does.

/** broken: a visitor meets it. gap: something is missing. idea: nothing is wrong, and it could be better. */
export type Level = 'broken' | 'gap' | 'idea'
export type Finding = { id: string; check: CheckKey; level: Level; record: string; says: string; href: string }

export const CHECKS = {
  address: { level: 'broken', title: 'Addresses that lead nowhere', about: 'Every link in your texts leads to a page that exists, or is a complete https address.' },
  outside: { level: 'broken', title: 'Links to other sites that are gone', about: 'Every page of another site that you link to was still there when you last asked.' },
  hidden: { level: 'broken', title: 'Pages that use something private', about: 'What a public page refers to is public as well.' },
  orphan: { level: 'broken', title: 'Pages nobody can reach', about: 'Every public page belongs to a project that is public too.' },
  lost: { level: 'broken', title: 'Files that are not on this machine', about: 'Every picture and file in the library can be opened.' },
  dates: { level: 'broken', title: 'Dates that contradict each other', about: 'Nothing ends before it began, no two schools claim the same months, no course is older than its programme, and no year of yours is later than a record.' },
  stops: { level: 'gap', title: 'Tours with a stop that is closed', about: 'Every stop of a guided tour stands on a page that visitors can open.' },
  text: { level: 'gap', title: 'Records without an introduction', about: 'Each public record has the sentence that lists, search results and shared links show.' },
  source: { level: 'gap', title: 'Numbers without a source', about: 'Every figure on a page says where it comes from.' },
  download: { level: 'gap', title: 'Downloads that are not finished', about: 'A download has a file, its three checks and a decision.' },
  proof: { level: 'gap', title: 'Certificates without proof', about: 'A completed certificate has a link or a picture that confirms it.' },
  skills: { level: 'gap', title: 'Skills that nothing shows', about: 'Each public skill is used by a project, a role or a course.' },
  taught: { level: 'gap', title: 'Schools and roles that name no skill', about: 'Each school with subjects, and each role, names the skills it taught or used.' },
  unused: { level: 'gap', title: 'Things nobody uses', about: 'Every picture, file and organisation is used somewhere.' },
  connect: { level: 'idea', title: 'Connections worth making', about: 'Each project is linked to the skills its texts name.' },
  words: { level: 'idea', title: 'Short forms without an explanation', about: 'Short forms used on several pages are explained under Plain words.' },
  empty: { level: 'idea', title: 'Places that are still empty', about: 'Every section of the site has something in it.' },
  stale: { level: 'gap', title: 'Pages that say how old they are', about: 'A page that shows when it was last changed was changed in the last five weeks.' },
  unsettled: { level: 'gap', title: 'States that no longer fit their dates', about: 'Nothing is called in progress after its last day, or completed without one.' },
  twice: { level: 'gap', title: 'Records that may be there twice', about: 'No two records of one kind share a link or nearly a name. Choose both in their list to compare them.' },
  thin: { level: 'idea', title: 'Pages with little on them', about: 'Each page has enough to read that opening it was worth it.' },
  old: { level: 'idea', title: 'Is this still true?', about: 'Each record was looked at as often as you asked, and each project at least twice a year.' },
} as const satisfies Record<string, { level: Level; title: string; about: string }>
export type CheckKey = keyof typeof CHECKS

export type HealthInput = {
  entries: readonly Entry[]
  globals: readonly GlobalEntry[]
  assets: readonly Asset[]
  /** What each record and global refers to in its published version. Key: "projects:4" or "global:home". */
  references: ReadonlyMap<string, Reference[]>
  /** The files a page can open. */
  onDisk: (asset: Asset) => boolean
  /** Every address of the site that answers, without its trailing slash. */
  pages: ReadonlySet<string>
  /** Addresses of other sites that answered that there is nothing there. */
  gone?: ReadonlySet<string>
  now?: number
}

const DAY = 24 * 3_600_000
const WEEK = 7 * DAY
/** How long a page that shows its own date stays fresh, and how long a project does. In weeks. */
const FRESH = 5
const PROJECT = 26
/** Fewer words than this on a page of its own, and nothing drawn or to try. */
const LITTLE = 60
const editOf = (entry: Entry) => `/admin/collections/${entry.collection}/${entry.id}`
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

const whole = (term: string) => new RegExp(`(?<![\\p{L}\\p{N}])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u')

/** Whether an address in a text can work: a page of this site, or a complete https or mailto address. */
export function addressWorks(address: string, pages: ReadonlySet<string>): boolean {
  if (/^https:\/\/[^\s/]+\.[^\s/]+/.test(address) || /^mailto:[^\s@]+@[^\s@]+$/.test(address) || address.startsWith('#')) return true
  if (!address.startsWith('/') || address.startsWith('//')) return false
  const path = address.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  // A subject page belongs to its school.
  return pages.has(path) || (/^\/education\/[^/]+\/[^/]+$/.test(path) && pages.has(path.split('/').slice(0, 3).join('/')))
}

const INTRODUCTION: Partial<Record<Entry['collection'], { field: string; says: string }>> = {
  projects: { field: 'summary', says: 'has no summary. Lists, search and shared links have nothing to show.' },
  rooms: { field: 'lede', says: 'has no opening sentence.' },
  pages: { field: 'lede', says: 'has no opening sentence.' },
  notes: { field: 'summary', says: 'has no summary.' },
  publications: { field: 'abstract', says: 'has no abstract.' },
  education: { field: 'overview', says: 'has no overview.' },
  experience: { field: 'summary', says: 'has no summary.' },
  materials: { field: 'summary', says: 'has no summary.' },
}

export function findProblems({ entries, globals, assets, references, onDisk, pages, gone = new Set(), now = Date.now() }: HealthInput): Finding[] {
  const found: Finding[] = []
  const add = (check: CheckKey, key: string, record: string, says: string, href: string) => found.push({ id: `${check}:${key}`, check, level: CHECKS[check].level, record, says, href })
  const byKey = new Map(entries.map((entry) => [`${entry.collection}:${entry.id}`, entry]))
  const open = entries.filter((entry) => entry.visible && entry.live)
  const used = new Set([...references.values()].flat().map(({ to, id }) => `${to}:${id}`))
  for (const { one, other, because } of pairsAlike(open)) add('twice', `${one.collection}:${one.id}:${other.id}`, one.title, `and ${other.title} have ${because}.`, editOf(one))

  for (const entry of open) {
    const live = entry.live as Doc
    const key = `${entry.collection}:${entry.id}`
    for (const address of new Set(addressesOf(live))) {
      if (!addressWorks(address, pages)) add('address', `${key}:${address}`, entry.title, `links to ${address}`, editOf(entry))
      else if (gone.has(address.replace(/#.*$/, ''))) add('outside', `${key}:${address}`, entry.title, `links to ${address}, and nothing is there any more.`, editOf(entry))
    }
    const hidden = new Set<string>()
    for (const { to, id } of references.get(key) ?? []) {
      const other = byKey.get(`${to}:${id}`)
      // Skills and organisations are named only where they are public: nothing breaks without them.
      if (!other || other.visible || to === 'skills' || to === 'organizations' || hidden.has(`${to}:${id}`)) continue
      hidden.add(`${to}:${id}`)
      add('hidden', `${key}:${to}:${id}`, entry.title, `refers to ${other.title}, which visitors cannot open.`, editOf(entry))
    }
    const introduction = INTRODUCTION[entry.collection]
    if (introduction && text(live[introduction.field]) === '') add('text', key, entry.title, introduction.says, editOf(entry))
    if (Array.isArray(live.blocks)) {
      for (const block of live.blocks as Doc[]) {
        if (block.blockType !== 'metrics') continue
        for (const item of (block.items ?? []) as Doc[]) {
          if (text(item.source) === '' && text(item.sourceUrl) === '') add('source', `${key}:${text(item.label)}`, entry.title, `says “${[text(String(item.value ?? '')), text(item.label)].filter(Boolean).join(' ')}” without a source.`, editOf(entry))
        }
      }
    }
    const [from, until] = [text(live.startDate), text(live.endDate)]
    if (from && until && until < from) add('dates', key, entry.title, 'ends before it begins.', editOf(entry))
    // A programme is confirmed by its own certificate, or by those of its courses.
    const proven = (doc: Doc | null) => text(doc?.verificationUrl) !== '' || Boolean(doc?.certificateImage)
    if (entry.collection === 'credentials' && live.kind !== 'course' && live.status === 'completed' && !proven(live) && !open.some((course) => course.collection === 'credentials' && refId(course.live?.parent) === entry.id && proven(course.live))) add('proof', key, entry.title, 'is completed, and has no link or picture that confirms it.', editOf(entry))
    const [skills, subjects] = [new Set((references.get(key) ?? []).filter(({ to }) => to === 'skills').map(({ id }) => id)).size, Array.isArray(live.modules) ? live.modules.length : 0]
    if (entry.collection === 'education' && subjects > 0 && skills === 0) add('taught', key, entry.title, `lists ${plural(subjects, 'subject')}, and none of them names a skill it taught.`, `/admin/confirm?record=${key}`)
    if (entry.collection === 'experience' && skills < 2) add('taught', key, entry.title, skills === 0 ? 'names no skill you used there.' : 'names one skill only. What else did you use there?', `/admin/confirm?record=${key}`)
    if (entry.collection === 'skills' && !used.has(key)) add('skills', key, entry.title, 'is on the site, and no project, role or course uses it.', editOf(entry))

    // How long nothing was changed. The number of times that went by is part of
    // the name, so "still true" is an answer for this time and not for ever.
    const weeks = Math.floor((now - new Date(text(live.updatedAt) || entry.updatedAt).getTime()) / WEEK)
    const asked = Number(live.remind) || null
    if (live.showUpdated === true && weeks >= FRESH && !asked) add('stale', `${key}:${Math.floor(weeks / FRESH)}`, entry.title, `shows that it was last changed ${weeks} weeks ago.`, editOf(entry))
    else {
      const every = asked ?? (entry.collection === 'projects' ? PROJECT : null)
      if (every !== null && weeks >= every) add('old', `${key}:${Math.floor(weeks / every)}`, entry.title, `was last changed ${weeks} weeks ago${asked ? `, and you asked to look at it every ${asked}` : ''}. Is it still true?`, editOf(entry))
    }

    const over = until !== '' && new Date(until).getTime() < now - 31 * DAY
    if (entry.collection === 'education' && live.status === 'in-progress' && over) add('unsettled', key, entry.title, 'is called in progress, and its last month is over.', editOf(entry))
    if (entry.collection === 'credentials') {
      const day = text(live.completedOn)
      if (live.status === 'in-progress' && day !== '' && new Date(day).getTime() < now) add('unsettled', key, entry.title, 'is called in progress, and it has a day of completion.', editOf(entry))
      const courses = open.filter((course) => course.collection === 'credentials' && refId(course.live?.parent) === entry.id)
      if (live.kind !== 'course' && live.status === 'completed') {
        const undated = [...(day === '' ? [entry] : []), ...courses.filter((course) => course.live?.status === 'completed' && text(course.live?.completedOn) === '')]
        if (undated.length > 0) add('unsettled', key, entry.title, undated[0] === entry && undated.length === 1 ? 'is completed, and has no day of completion.' : `has ${plural(undated.filter((one) => one !== entry).length, 'completed course')} without a day of completion.`, editOf(entry))
      }
      for (const course of courses) {
        const [first, last, own] = [text(live.startedOn).slice(0, 7), day.slice(0, 7), text(course.live?.completedOn).slice(0, 7)]
        if (own !== '' && ((first !== '' && own < first) || (last !== '' && own > last))) add('dates', `credentials:${course.id}`, course.title, `was completed ${own < first ? 'before its programme began' : 'after its programme was completed'}.`, editOf(course))
      }
    }

    if ((entry.collection === 'rooms' || entry.collection === 'pages' || entry.collection === 'notes' || entry.collection === 'publications') && live.blocks !== undefined) {
      const parts = Array.isArray(live.blocks) ? (live.blocks as Doc[]) : []
      const count = wordsOf({ blocks: live.blocks, body: live.body }).split(/\s+/).filter((word) => /\p{L}/u.test(word)).length
      if (count < LITTLE && !parts.some(({ blockType }) => ['interfaceStudy', 'diagram', 'figure', 'material', 'table', 'chart', 'equation'].includes(String(blockType)))) add('thin', key, entry.title, count === 0 ? 'has nothing on it below its opening.' : `has ${plural(count, 'word')} below its opening, and nothing to look at.`, editOf(entry))
    }
  }

  for (const entry of entries) {
    if (entry.collection === 'rooms' && entry.live?.visibility === 'public' && !entry.visible) add('orphan', `rooms:${entry.id}`, entry.title, 'is public, and its project is not. Nobody can open it.', editOf(entry))
    if (entry.collection === 'pages' && entry.live?.visibility === 'public' && !entry.visible) add('orphan', `pages:${entry.id}`, entry.title, 'is public, and the page above it is not. Nobody can open it.', editOf(entry))
    if (entry.collection === 'tours' && entry.visible) {
      const lost = ((entry.live?.stops ?? []) as Doc[]).filter((stop) => !addressWorks(text(stop.address), pages))
      if (lost.length > 0) add('stops', `tours:${entry.id}`, entry.title, `leaves out ${plural(lost.length, 'stop')}, because visitors cannot open ${lost.map((stop) => text(stop.address)).join(', ')}.`, editOf(entry))
    }
    if (entry.collection === 'materials' && entry.latest.offerDownload !== true) {
      const checks = ['checkedPrivacy', 'checkedLicence', 'checkedPublication'].filter((name) => entry.latest[name] !== true).length
      const says = !entry.latest.file ? 'has no file yet.' : checks > 0 ? `has a file. ${checks === 3 ? 'Its three checks are' : checks === 2 ? 'Two of its checks are' : 'One of its checks is'} still open, so nobody can download it.` : 'has a file and all its checks. The download is switched off.'
      add('download', `materials:${entry.id}`, entry.title, says, editOf(entry))
    }
  }

  // An organisation that no school, role, certificate or project names.
  for (const entry of open.filter(({ collection }) => collection === 'organizations')) {
    if (!used.has(`organizations:${entry.id}`)) add('unused', `organizations:${entry.id}`, entry.title, 'is an organisation that no record names.', editOf(entry))
  }

  // His own year for a skill, against what the records say: both as visitors have them.
  for (const { id, name, met, dates, edit } of skillRows(open.map((entry) => ({ ...entry, latest: entry.live as Doc })))) {
    if (met && dates.contradicts) add('dates', `skills:${id}`, name, `is first met in ${met.year}, you say, and ${dates.contradicts.title} (${formatPeriod(dates.contradicts.period)}) already lists it.`, edit)
  }

  // Two schools at once: more than a month in common.
  const schools = open.filter((entry) => entry.collection === 'education' && text(entry.live?.startDate))
  schools.forEach((one, index) => {
    for (const other of schools.slice(index + 1)) {
      const [a, b] = [one.live as Doc, other.live as Doc]
      const until = (doc: Doc) => (text(doc.endDate) ? new Date(text(doc.endDate)).getTime() : now)
      const shared = Math.min(until(a), until(b)) - Math.max(new Date(text(a.startDate)).getTime(), new Date(text(b.startDate)).getTime())
      if (shared > 32 * 24 * 3_600_000 && a.endUnknown !== true && b.endUnknown !== true) add('dates', `education:${one.id}:${other.id}`, one.title, `and ${other.title} share some months.`, editOf(one))
    }
  })

  for (const { global, title, live } of globals) {
    if (!live) continue
    for (const address of new Set(addressesOf(live))) {
      if (!addressWorks(address, pages)) add('address', `global:${global}:${address}`, title, `links to ${address}`, `/admin/globals/${global}`)
      else if (gone.has(address.replace(/#.*$/, ''))) add('outside', `global:${global}:${address}`, title, `links to ${address}, and nothing is there any more.`, `/admin/globals/${global}`)
    }
  }

  for (const asset of assets) {
    const href = `/admin/collections/${asset.collection}/${asset.id}`
    if (!onDisk(asset)) add('lost', `${asset.collection}:${asset.id}`, asset.title, 'is in the library, and its file is missing.', href)
    else if (!used.has(`${asset.collection}:${asset.id}`)) add('unused', `${asset.collection}:${asset.id}`, asset.title, 'is not used by any published page.', href)
  }

  const skills = open.filter((entry) => entry.collection === 'skills').map((entry) => ({ entry, pattern: whole(entry.title) }))
  for (const entry of open.filter(({ collection }) => collection === 'projects')) {
    const linked = new Set((references.get(`projects:${entry.id}`) ?? []).filter(({ to }) => to === 'skills').map(({ id }) => id))
    // The pages of a project speak for it.
    const said = [entry.live, ...open.filter((room) => room.collection === 'rooms' && room.live?.project === entry.id).map(({ live }) => live)].map((doc) => wordsOf(doc)).join(' ')
    const missing = skills.filter(({ entry: skill, pattern }) => !linked.has(skill.id) && pattern.test(said)).map(({ entry: skill }) => skill.title)
    if (missing.length > 0) add('connect', `projects:${entry.id}:${missing.join(',')}`, entry.title, `mentions ${missing.slice(0, 4).join(', ')}${missing.length > 4 ? ` and ${missing.length - 4} more` : ''}, and is not linked to ${missing.length === 1 ? 'it' : 'them'}.`, editOf(entry))
  }

  const glossary = globals.find(({ global }) => global === 'words')?.live
  const explained = new Set(((glossary?.words ?? []) as Doc[]).flatMap((row) => [text(row.word), ...text(row.also).split(',')].map((term) => term.trim().toUpperCase())))
  const names = new Set(entries.flatMap(({ title }) => title.toUpperCase().split(/[^\p{L}\p{N}]+/u)))
  const seen = new Map<string, Set<string>>()
  for (const entry of open.filter(({ collection }) => collection === 'projects' || collection === 'rooms' || collection === 'pages' || collection === 'notes' || collection === 'publications')) {
    for (const [short] of wordsOf(entry.live).matchAll(/(?<![\p{L}\p{N}-])[A-Z]{2,5}(?![\p{L}\p{N}-])/gu)) seen.set(short, (seen.get(short) ?? new Set()).add(entry.title))
  }
  for (const [short, where] of [...seen].sort((a, b) => b[1].size - a[1].size)) {
    if (where.size >= 3 && !explained.has(short) && !names.has(short) && !COMMON.has(short)) add('words', short, short, `is used on ${where.size} pages, and Plain words does not explain it.`, '/admin/globals/words')
  }

  if (!open.some(({ collection }) => collection === 'notes')) add('empty', 'notes', 'Writing', 'has no article yet, so visitors do not see the section.', '/admin/collections/notes/create')
  return found
}
/** Short forms that need no explanation, and the abbreviations of everyday writing. */
const COMMON = new Set(['AI', 'CV', 'PDF', 'OK', 'USD', 'EUR', 'RWF', 'UTC', 'AM', 'PM', 'ID', 'KB', 'MB', 'GB', 'II', 'III', 'IV', 'VI', 'HQ', 'IBM', 'ALX', 'URL', 'WWW'])
