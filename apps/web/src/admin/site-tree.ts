import { buildNavigation, CONTACT_HREF, type NavEntry, type NavRow, SEARCH_HREF } from '@/content/navigation'
import { OWN_PLACES, type OwnPlace } from '@/content/own-pages'
import type { PreviewCollection, PreviewGlobal } from '@/content/preview'

import { type Doc, type Entry, type GlobalEntry, publicPath, refId, type State, words } from './content'

// The whole site as a tree (ADR-0035): what the menu holds, what stands on
// each page, and what exists and is not to be seen. It is read from the same
// records as the site, so nobody keeps it up to date.

export type Leaf = {
  key: string
  title: string
  /** Its address, when visitors can open it. */
  href: string | null
  edit: string
  preview: string | null
  state: State
  visible: boolean
  /** Where a link to it stands, when its place in the tree does not say it. */
  where: string | null
  /** What it is, when its name does not say it. */
  note: string | null
  below: Leaf[]
}
export type Branch = { label: string; hint: string; leaves: Leaf[] }

const number = (value: unknown): number => (typeof value === 'number' ? value : 9999)
const GALLERY = ['flagship', 'collection', 'laboratory']

const leafOf = (entry: Entry, below: Leaf[] = [], more: Partial<Leaf> = {}): Leaf => ({
  key: `${entry.collection}:${entry.id}`,
  title: entry.title,
  href: publicPath(entry),
  edit: `/admin/collections/${entry.collection}/${entry.id}`,
  preview: `/api/preview?collection=${entry.collection}&id=${entry.id}`,
  state: entry.state,
  visible: entry.visible,
  where: null,
  note: null,
  below,
  ...more,
})

/** What of the site's own is edited where. Research, skills and the exhibits are made of the records of others. */
const EDITED_IN: Partial<Record<NavEntry['key'], PreviewGlobal>> = { about: 'about', words: 'words', cv: 'profile' }
const MADE_OF: Partial<Record<NavEntry['key'], string>> = {
  research: 'Made of your research projects.',
  skills: 'Made of your skills and what shows them.',
  cv: 'Made of your profile, roles, schools and certificates.',
  exhibits: 'Made of the exhibits your project pages use.',
  numbers: 'Made of the numbers on your pages. The ones you do not give are under Page texts.',
  colophon: 'Made of your decisions and the texts of this page.',
}

export function siteTree(entries: readonly Entry[], globals: readonly GlobalEntry[]): Branch[] {
  const of = (collection: PreviewCollection, test: (entry: Entry) => boolean = () => true) => entries.filter((entry) => entry.collection === collection && test(entry)).sort((a, b) => number(a.latest.order) - number(b.latest.order) || a.title.localeCompare(b.title))
  const global = (key: PreviewGlobal) => globals.find((option) => option.global === key)
  const settings = global('navigation')?.live
  const rows = ((settings?.items as Doc[] | undefined) ?? []).map((row): NavRow => ({ page: words(row.page), label: words(row.label), header: row.header !== false }))
  const navigation = buildNavigation(rows)

  const own = of('pages', ({ latest }) => refId(latest.parent) === null).map((entry) => {
    const place = (words(entry.latest.place) ?? 'nowhere') as OwnPlace
    const below = of('pages', ({ latest }) => refId(latest.parent) === entry.id).map((child) => leafOf(child))
    return { place, leaf: leafOf(entry, below, { note: 'Your own page', where: placeName(place) }) }
  })
  const stands = new Set(navigation.header.map(({ key }) => key))

  const labelOf = new Map([...navigation.header, ...navigation.more].map((entry) => [entry.key, entry.label]))
  const underOf = (entry: NavEntry): string => (entry.parent && stands.has(entry.parent) ? `Under ${labelOf.get(entry.parent)}` : 'In the menu of a phone, and the search')

  const inside: Partial<Record<NavEntry['key'], () => Leaf[]>> = {
    projects: () => of('projects').sort((a, b) => GALLERY.indexOf(String(a.latest.gallery)) - GALLERY.indexOf(String(b.latest.gallery))).map((project) => leafOf(project, of('rooms', ({ latest }) => refId(latest.project) === project.id).map((room) => leafOf(room)), { note: project.latest.gallery === 'flagship' ? 'Flagship' : null })),
    experience: () => of('experience').map((entry) => leafOf(entry)),
    education: () => of('education').map((entry) => leafOf(entry)),
    credentials: () => of('credentials', ({ latest }) => latest.kind !== 'course').map((entry) => leafOf(entry, of('credentials', ({ latest }) => refId(latest.parent) === entry.id).map((course) => leafOf(course)))),
    writing: () => of('notes').map((entry) => leafOf(entry)),
    research: () => of('publications').map((entry) => leafOf(entry)),
    tours: () => of('tours').map((entry) => leafOf(entry)),
  }

  const section = (entry: NavEntry): Leaf => {
    const edited = EDITED_IN[entry.key]
    const mine = own.filter(({ place }) => place === entry.key).map(({ leaf }) => leaf)
    const below = [...(inside[entry.key]?.() ?? []), ...mine]
    const empty = (entry.key === 'writing' || entry.key === 'tours') && !below.some(({ visible }) => visible)
    return {
      key: `page:${entry.key}`,
      title: entry.label,
      href: empty ? null : entry.href,
      edit: `/admin/globals/${edited ?? 'wings'}`,
      preview: null,
      state: (edited ? global(edited) : global('wings'))?.state ?? 'published',
      visible: !empty,
      where: empty ? 'Nowhere while it is empty' : stands.has(entry.key) ? null : underOf(entry),
      note: MADE_OF[entry.key] ?? null,
      below,
    }
  }
  const fixed = (title: string, href: string, slug: PreviewGlobal, where: string | null = null): Leaf => ({ key: `page:${href}`, title, href, edit: `/admin/globals/${slug}`, preview: null, state: global(slug)?.state ?? 'published', visible: true, where, note: null, below: [] })

  return [
    { label: 'In the header', hint: 'What everybody sees first.', leaves: [fixed('Homepage', '/', 'home'), ...navigation.header.map(section), ...own.filter(({ place }) => place === 'header').map(({ leaf }) => leaf), fixed('Contact', CONTACT_HREF, 'contact')] },
    { label: 'In the menu', hint: 'One step further: under an entry of the header, and in the menu of a phone.', leaves: [...navigation.more.map(section), fixed('Search', SEARCH_HREF, 'navigation', 'In the header')] },
    { label: 'Somewhere else', hint: 'Your own pages in the footer, and those that only a search or a link leads to.', leaves: own.filter(({ place }) => place === 'footer' || place === 'nowhere').map(({ leaf }) => leaf) },
  ].filter(({ leaves }) => leaves.length > 0)
}

const placeName = (place: OwnPlace): string => OWN_PLACES.find(({ value }) => value === place)?.label.split(/[,:]/)[0] ?? ''

/** How many pages there are under a leaf, itself included, and how many of them visitors can open. */
export const count = (leaves: readonly Leaf[]): { all: number; open: number; waiting: number } =>
  leaves.reduce(
    (sum, leaf) => {
      const below = count(leaf.below)
      return { all: sum.all + 1 + below.all, open: sum.open + Number(leaf.href !== null) + below.open, waiting: sum.waiting + Number(leaf.state !== 'published') + below.waiting }
    },
    { all: 0, open: 0, waiting: 0 },
  )

export type Show = 'all' | 'open' | 'closed'
/** Only the pages visitors can open, or only those they cannot, with the way down to them. */
export function only(leaves: readonly Leaf[], show: Show): Leaf[] {
  if (show === 'all') return [...leaves]
  return leaves.flatMap((leaf) => {
    const below = only(leaf.below, show)
    const fits = show === 'open' ? leaf.href !== null : leaf.href === null || leaf.state !== 'published'
    return fits || below.length > 0 ? [{ ...leaf, below }] : []
  })
}
