
// Guided tours (ADR-0038). A tour is one visitor's question, answered at a few
// places of the site. Plain data and pure functions: the Control Room, the
// public pages and the tests share them.

export const TOUR_ENDS = [
  { value: 'cv', label: 'Read my CV', href: '/cv' },
  { value: 'contact', label: 'Write to me', href: '/contact' },
  { value: 'research', label: 'Look through my research', href: '/research' },
  { value: 'projects', label: 'See all my projects', href: '/projects' },
  { value: 'exhibits', label: 'Try the exhibits', href: '/exhibits' },
  { value: 'credentials', label: 'Open the credential library', href: '/credentials' },
] as const
export type TourEnd = (typeof TOUR_ENDS)[number]['value']

export type StopSource = { address: string | null; part: string | null; title: string | null; say: string | null; minutes: number | null; short: boolean }
export type Stop = { href: string; path: string; title: string; say: string; minutes: number; short: boolean }

const PATH = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/
/** Headings and parts have plain ids. */
const PART = /^[a-z0-9][a-z0-9-]{0,80}$/i

/** An address of this site, without a host, a query or a part: what a stop may hold. */
export const validAddressOf = (value: unknown): string | true =>
  typeof value === 'string' && PATH.test(value) && !['admin', 'api', 'refresh', 'media', 'downloads', 'drawings'].includes(value.split('/')[1]) ? true : 'Choose a page of this site, like /projects/axiis.'
export const validPart = (value: unknown): string | true => (value === null || value === undefined || value === '' || (typeof value === 'string' && PART.test(value)) ? true : 'Choose a part of the page, or leave it empty.')

/**
 * The stops that a visitor can open, each with a name. `titles` holds every
 * public address: a page that is private or gone takes its stop with it, so a
 * tour never leads nowhere. Website health says so to the owner.
 */
export function openStops(stops: readonly StopSource[], titles: ReadonlyMap<string, string>): Stop[] {
  return stops.flatMap((stop): Stop[] => {
    const name = stop.address === null ? undefined : titles.get(stop.address)
    if (stop.address === null || name === undefined || !stop.say) return []
    return [{ href: stop.part ? `${stop.address}#${stop.part}` : stop.address, path: stop.address, title: stop.title ?? name, say: stop.say, minutes: Math.max(1, stop.minutes ?? 2), short: stop.short }]
  })
}

export const minutesOf = (stops: readonly Pick<Stop, 'minutes'>[]): number => stops.reduce((sum, { minutes }) => sum + minutes, 0)
/** The short way, when it is a real choice: some stops, and not all of them. */
export function shortWay<S extends Pick<Stop, 'short'>>(stops: readonly S[]): S[] | null {
  const short = stops.filter((stop) => stop.short)
  return short.length > 0 && short.length < stops.length ? short : null
}

export const TOURS_HREF = '/tours'
export const tourHref = (slug: string): string => `${TOURS_HREF}/${encodeURIComponent(slug)}`
