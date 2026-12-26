// @ts-check
/**
 * The companion of a guided tour (ADR-0038). It starts on the page of a tour,
 * goes along to the next pages, says what to look at, and marks the part it
 * speaks of. A visitor who wanders off keeps the site to himself: the bar gets
 * short and offers the way back. All of it is in this tab (sessionStorage), and
 * nothing is sent anywhere.
 */
import { all, find, on, root } from './core.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */
/** @typedef {{ href: string, path: string, title: string, say: string, minutes: number, short: boolean }} Stop */
/** @typedef {{ slug: string, title: string, href: string, stops: Stop[] }} Tour */
/** @typedef {{ tour: Tour, short: boolean, at: number, seen: number[], going: boolean }} Trip */

export const KEY = 'phq-tour'

/** @returns {Trip | null} */
function read() {
  try {
    const trip = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    return trip && Array.isArray(trip.tour?.stops) && Array.isArray(trip.seen) ? trip : null
  } catch {
    return null
  }
}

/** @param {Trip | null} trip */
function keep(trip) {
  try {
    if (trip) sessionStorage.setItem(KEY, JSON.stringify(trip))
    else sessionStorage.removeItem(KEY)
  } catch {
    // Without storage a tour is its page with links.
  }
}

/** The places of the stops on this trip, in order. @param {Trip} trip */
const placesOf = ({ tour, short }) => tour.stops.flatMap((stop, index) => (short && !stop.short ? [] : [index]))

/** @returns {Cleanup | undefined} */
export function tours() {
  const bar = document.querySelector('[data-tour-bar]')
  if (!(bar instanceof HTMLElement)) return
  const part = (/** @type {string} */ name) => bar.querySelector(`[data-tour-${name}]`)
  const [home, count, say, back, next, leave, progress] = ['home', 'count', 'say', 'back', 'next', 'leave', 'progress'].map(part)
  if (!(home instanceof HTMLAnchorElement && count && say && back instanceof HTMLAnchorElement && next instanceof HTMLAnchorElement && leave instanceof HTMLButtonElement && progress instanceof HTMLProgressElement)) return

  /** @type {Element | null} */
  let marked = null
  const clear = () => {
    marked?.removeAttribute('data-tour-here')
    marked = null
    root.removeAttribute('data-touring')
    bar.hidden = true
  }

  const show = () => {
    clear()
    const trip = read()
    if (!trip?.going) return
    const { tour } = trip
    const places = placesOf(trip)
    const path = window.location.pathname
    // The home of the tour shows all of this itself.
    if (path === tour.href) return
    const known = tour.stops[trip.at]?.path === path && places.includes(trip.at) ? trip.at : places.find((index) => tour.stops[index].path === path)
    home.href = tour.href
    home.textContent = tour.title
    bar.hidden = false
    root.setAttribute('data-touring', '')
    progress.max = places.length

    if (known === undefined) {
      const waits = tour.stops[trip.at]
      count.textContent = ''
      say.textContent = `The tour waits for you at “${waits.title}”.`
      progress.value = places.indexOf(trip.at) + 1
      back.hidden = true
      next.href = waits.href
      next.textContent = 'Back to the tour'
      leave.textContent = 'End it'
      return
    }

    trip.at = known
    if (!trip.seen.includes(known)) trip.seen.push(known)
    keep(trip)
    const here = places.indexOf(known)
    const stop = tour.stops[known]
    count.textContent = `${here + 1} of ${places.length}`
    say.textContent = stop.say
    progress.value = here + 1
    const [before, after] = [tour.stops[places[here - 1]], tour.stops[places[here + 1]]]
    back.hidden = !before
    if (before) back.href = before.href
    next.href = after ? after.href : `${tour.href}#end`
    next.textContent = after ? `Next: ${after.title}` : 'Where it ends'
    leave.textContent = 'Leave'

    const id = stop.href.split('#')[1]
    const spoken = id ? document.getElementById(id) : null
    marked = spoken?.closest('section, article, figure') ?? spoken
    marked?.setAttribute('data-tour-here', '')
  }

  /** Two stops can stand on one page: the links say which one is meant. @param {number} step */
  const move = (step) => {
    const trip = read()
    if (!trip) return
    const places = placesOf(trip)
    const to = places[places.indexOf(trip.at) + step]
    if (to === undefined) return
    trip.at = to
    keep(trip)
  }

  // The page of a tour: its starts, and what was seen.
  const data = document.querySelector('[data-tour-data]')
  /** @type {Tour | null} */
  const own = data ? JSON.parse(data.textContent ?? 'null') : null
  const trip = read()
  if (own && trip?.tour.slug === own.slug) for (const index of trip.seen) document.querySelector(`[data-tour-stop="${index}"]`)?.setAttribute('data-seen', '')

  /** @param {number} at @param {boolean} short */
  const begin = (at, short) => {
    if (!own) return
    const before = read()
    keep({ tour: own, short, at, seen: before?.tour.slug === own.slug ? before.seen : [], going: true })
  }

  show()
  return all([
    ...find('[data-tour-start]', HTMLAnchorElement).map((link) => on(link, 'click', () => own && begin(link.dataset.tourStart === 'short' ? own.stops.findIndex((stop) => stop.short) : 0, link.dataset.tourStart === 'short'))),
    ...find('[data-tour-enter]', HTMLAnchorElement).map((link) => on(link, 'click', () => begin(Number(link.dataset.tourEnter), false))),
    on(back, 'click', () => move(-1)),
    on(next, 'click', () => {
      if (!back.hidden || next.textContent?.startsWith('Next')) move(1)
    }),
    on(leave, 'click', () => {
      const now = read()
      if (now) keep({ ...now, going: false })
      clear()
    }),
    // Two stops on one page, and the way back of the browser.
    on(window, 'hashchange', show),
    on(window, 'pageshow', (event) => {
      if (/** @type {PageTransitionEvent} */ (event).persisted) show()
    }),
    clear,
  ])
}
