import 'server-only'

import { openStops, type Stop, type StopSource, TOUR_ENDS, tourHref } from '@/content/tours'

import { assertPublic, type PublicRecord } from './eligibility'
import { remembered } from './remembered'
import { listSearchIndex } from './search-index'
import { ANONYMOUS, ELIGIBILITY_FIELDS, LIST_LIMIT, payloadClient, RECORD_ORDER, text } from './values'

// Guided tours (ADR-0038). A stop is there while its page is: the addresses are
// checked against the search index, which holds every public one.

export type TourCard = { slug: string; title: string; question: string; lede: string | null; href: string; searchTerms: string | null }
export type Tour = TourCard & { stops: Stop[]; ending: string | null; limits: string | null; next: { label: string; href: string } | null }

const CARD_SELECT = { title: true, slug: true, question: true, lede: true, searchTerms: true, ...ELIGIBILITY_FIELDS } as const
const toCard = (record: PublicRecord): TourCard => ({ slug: String(record.slug), title: String(record.title), question: String(record.question), lede: text(record.lede), href: tourHref(String(record.slug)), searchTerms: text(record.searchTerms) })

/** Without their stops, for the menu and the search. */
export const listTourCards = (): Promise<TourCard[]> =>
  remembered('tour-cards', async () => {
    const payload = await payloadClient()
    const { docs } = await payload.find({ collection: 'tours', ...ANONYMOUS, depth: 0, limit: LIST_LIMIT, pagination: false, sort: [RECORD_ORDER, 'title'], select: CARD_SELECT })
    return docs.map((doc) => toCard(assertPublic(doc, 'tour')))
  })

const stopsOf = (value: unknown): StopSource[] =>
  Array.isArray(value)
    ? (value as Record<string, unknown>[]).map((row) => ({ address: text(row.address), part: text(row.part), title: text(row.title), say: text(row.say), minutes: typeof row.minutes === 'number' ? row.minutes : null, short: row.short === true }))
    : []

/** Every tour with its open stops. One that has none left is not shown. */
export const listTours = (): Promise<Tour[]> =>
  remembered('tours', async () => {
    const payload = await payloadClient()
    const [{ docs }, index] = await Promise.all([
      payload.find({ collection: 'tours', ...ANONYMOUS, depth: 0, limit: LIST_LIMIT, pagination: false, sort: [RECORD_ORDER, 'title'], select: { ...CARD_SELECT, stops: true, ending: true, limits: true, next: true } }),
      listSearchIndex(),
    ])
    // A shortcut of the search ("Explore AXIIS") names a page only when nothing else does.
    const named = (shortcut: boolean) => index.filter(({ group }) => (group === 'actions') === shortcut).map(({ url, title }): [string, string] => [url, title])
    const titles = new Map([['/', 'Homepage'], ...named(true), ...named(false)])
    return docs.flatMap((doc): Tour[] => {
      const record = assertPublic(doc, 'tour')
      const stops = openStops(stopsOf(record.stops), titles)
      const end = TOUR_ENDS.find(({ value }) => value === record.next)
      return stops.length > 0 ? [{ ...toCard(record), stops, ending: text(record.ending), limits: text(record.limits), next: end ? { label: end.label, href: end.href } : null }] : []
    })
  })
