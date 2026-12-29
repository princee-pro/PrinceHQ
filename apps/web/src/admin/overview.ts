import type { Entry } from './content'

// The sentences and counts of the overview. Pure, and tested: a number on this
// page says exactly what it counts.

const SMALL = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'] as const
export const inWords = (count: number): string => SMALL[count] ?? String(count)
export const counted = (count: number, one: string, many = `${one}s`): string => `${inWords(count)} ${count === 1 ? one : many}`
const capital = (value: string) => `${value.charAt(0).toUpperCase()}${value.slice(1)}`

export function statusSentence(waiting: number, unread: number, broken: number | null = null): string {
  const parts = [
    waiting > 0 ? `${counted(waiting, 'change')} ${waiting === 1 ? 'is' : 'are'} not on the site yet` : null,
    unread > 0 ? `${counted(unread, 'message')} ${unread === 1 ? 'is' : 'are'} unread` : null,
    broken ? `${counted(broken, 'thing')} on the site ${broken === 1 ? 'needs' : 'need'} fixing` : null,
  ].filter((part): part is string => part !== null)
  if (parts.length === 0) return 'Everything is live. Nothing waits for you.'
  return `${capital(parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`)}.`
}

export type Count = { label: string; says: string; href: string }

/** What a visitor can open now, each kind counted by itself. */
export function onTheSite(entries: readonly Entry[]): Count[] {
  const open = entries.filter(({ visible }) => visible)
  const of = (collection: Entry['collection'], test: (entry: Entry) => boolean = () => true) => open.filter((entry) => entry.collection === collection && test(entry)).length
  const flagships = of('projects', ({ live }) => live?.gallery === 'flagship')
  const projects = of('projects')
  const [programmes, courses] = [of('credentials', ({ live }) => live?.kind !== 'course'), of('credentials', ({ live }) => live?.kind === 'course')]
  const offered = entries.filter((entry) => entry.collection === 'materials' && entry.visible && entry.live?.offerDownload === true).length
  const materials = of('materials')
  const list = (path: string) => `/admin/collections/${path}`
  return [
    { label: 'Projects', says: `${counted(flagships, 'flagship')}, ${projects - flagships} in the library`, href: list('projects') },
    { label: 'Project pages', says: counted(of('rooms'), 'page'), href: list('rooms') },
    ...(of('pages') > 0 ? [{ label: 'Pages of your own', says: counted(of('pages'), 'page'), href: list('pages') }] : []),
    ...(of('tours') > 0 ? [{ label: 'Guided tours', says: counted(of('tours'), 'tour'), href: list('tours') }] : []),
    { label: 'Downloads', says: materials === 0 ? 'none' : `${counted(offered, 'file')} open, ${inWords(materials - offered)} not yet`, href: list('materials') },
    { label: 'Experience', says: counted(of('experience'), 'role'), href: list('experience') },
    { label: 'Education', says: counted(of('education'), 'school'), href: list('education') },
    { label: 'Certificates', says: `${inWords(programmes)}, and ${counted(courses, 'course')} inside them`, href: list('credentials') },
    { label: 'Skills', says: counted(of('skills'), 'skill'), href: list('skills') },
    { label: 'Research', says: of('publications') === 0 ? 'no publication yet' : counted(of('publications'), 'publication'), href: list('publications') },
    { label: 'Writing', says: of('notes') === 0 ? 'no article yet' : counted(of('notes'), 'article'), href: list('notes') },
  ]
}

export type Batch = { at: string; titles: string[] }

/** What changed for visitors, newest first. What changed within ten minutes of each other is one event. */
export function publications(past: readonly { title: string; at: string }[], most: number): Batch[] {
  const batches: Batch[] = []
  let last = Number.POSITIVE_INFINITY
  for (const { title, at } of past) {
    const moment = new Date(at).getTime()
    if (last - moment > 600_000) {
      if (batches.length === most) break
      batches.push({ at, titles: [] })
    }
    const titles = batches[batches.length - 1]?.titles
    if (titles && !titles.includes(title)) titles.push(title)
    last = moment
  }
  return batches
}
