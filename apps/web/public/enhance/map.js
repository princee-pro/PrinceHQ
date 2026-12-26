// @ts-check
/**
 * The maps (S3, ADR-0020): entries in columns joined by lines, and the
 * journey. Pointing at an entry, or focusing it, lights its path. In the big
 * map a visitor can also hold entries, search, filter by school and fold the
 * map to one path; in the journey, move along the months.
 */
import { all, find, on } from './core.js'

/** @param {Element} node @param {string} name */
const words = (node, name) => (node.getAttribute(name) ?? '').split(' ').filter(Boolean)
const LIST = new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' })
/** @param {number} count @param {string} one @param {string} many */
const count = (count, one, many) => `${count} ${count === 1 ? one : many}`

/** @param {HTMLElement} map */
function mapOf(map) {
  const nodes = [...map.querySelectorAll('[data-map-node]')].flatMap((element) =>
    element instanceof HTMLElement ? [{ element, id: element.dataset.mapNode ?? '', links: new Set(words(element, 'data-map-links')), label: element.querySelector('a, span, b')?.textContent?.trim() ?? '' }] : [],
  )
  const lines = [...map.querySelectorAll('[data-map-line]')].map((element) => ({ element, ends: words(element, 'data-map-line') }))
  const byId = new Map(nodes.map((node) => [node.id, node]))

  /** Lights `lit`; `self` are the entries it is about. @param {Set<string>} lit @param {Set<string>} self */
  const paint = (lit, self) => {
    map.toggleAttribute('data-map-active', lit.size > 0)
    for (const { element, id } of nodes) {
      if (lit.has(id)) element.setAttribute('data-lit', self.has(id) ? 'self' : '')
      else element.removeAttribute('data-lit')
    }
    for (const { element, ends } of lines) element.toggleAttribute('data-lit', ends.length > 0 && ends.every((id) => lit.has(id)))
  }
  /** @param {string} id */
  const pathOf = (id) => new Set([id, ...(byId.get(id)?.links ?? [])])
  return { nodes, lines, byId, paint, pathOf }
}

/** @param {EventTarget | null} target */
const nodeIdOf = (target) => (target instanceof Element ? (target.closest('[data-map-node]')?.getAttribute('data-map-node') ?? null) : null)

/**
 * The simple behaviour every map has: the entry under the pointer or focus.
 * @param {HTMLElement} map
 * @param {(id: string | null) => void} show
 */
function follow(map, show) {
  const focused = () => (document.activeElement && map.contains(document.activeElement) ? nodeIdOf(document.activeElement) : null)
  return all([
    on(map, 'pointerover', (event) => {
      const id = nodeIdOf(event.target)
      if (id && event instanceof PointerEvent && event.pointerType === 'mouse') show(id)
    }),
    on(map, 'pointerleave', () => show(focused())),
    on(map, 'focusin', (event) => show(nodeIdOf(event.target))),
    on(map, 'focusout', (event) => {
      if (!nodeIdOf(/** @type {FocusEvent} */ (event).relatedTarget)) show(null)
    }),
  ])
}

/** @param {HTMLElement} shell @param {HTMLElement} map */
function explorer(shell, map) {
  const { nodes, lines, byId, paint, pathOf } = mapOf(map)
  /** @template {Element} T @param {string} selector @param {new (...args: any[]) => T} type */
  const part = (selector, type) => {
    const element = shell.querySelector(selector)
    return element instanceof type ? element : null
  }
  const tools = part('[data-map-tools]', HTMLElement)
  const field = part('[data-map-find]', HTMLInputElement)
  const from = part('[data-map-from]', HTMLSelectElement)
  const only = part('[data-map-only]', HTMLButtonElement)
  const clear = part('[data-map-clear]', HTMLButtonElement)
  const status = part('[data-map-status]', HTMLElement)
  if (!tools || !field || !only || !clear || !status) return
  const hint = status.textContent ?? ''
  /** @type {Set<string>} */
  const held = new Set()
  /** @type {string | null} */
  let near = null

  /** The entries joined to every one of `ids`, and those entries. @param {string[]} ids */
  const shared = (ids) => {
    const paths = ids.map(pathOf)
    return new Set([...ids, ...[...(paths[0] ?? [])].filter((id) => paths.every((path) => path.has(id)))])
  }

  /** Lines follow the rows: hiding rows moves them. */
  const redraw = () => {
    /** @type {Map<string, number>} */
    const place = new Map()
    for (const list of map.querySelectorAll('ul')) {
      const box = list.getBoundingClientRect()
      for (const { element, id } of nodes) {
        if (!list.contains(element) || element.hasAttribute('data-map-off')) continue
        const row = element.getBoundingClientRect()
        place.set(id, row.top - box.top + row.height / 2)
      }
    }
    const height = Math.max(1, ...[...map.querySelectorAll('svg')].map((svg) => svg.getBoundingClientRect().height))
    for (const { element, ends } of lines) {
      const [a, b] = ends.map((id) => place.get(id))
      element.toggleAttribute('data-map-off', a === undefined || b === undefined)
      if (a === undefined || b === undefined) continue
      const [y1, y2] = [(a / height) * 1000, (b / height) * 1000]
      element.setAttribute('d', `M0 ${y1}C50 ${y1} 50 ${y2} 100 ${y2}`)
    }
  }

  /** @param {Set<string>} lit @param {string[]} about */
  const say = (lit, about) => {
    const others = nodes.filter(({ id }) => lit.has(id) && !about.includes(id))
    const column = (/** @type {string} */ kind) => others.filter(({ id }) => (kind === 'c' ? !/^[sp]-/.test(id) : id.startsWith(kind))).length
    const parts = [
      column('c') > 0 ? count(column('c'), 'course', 'courses') : '',
      column('s-') > 0 ? count(column('s-'), 'skill', 'skills') : '',
      column('p-') > 0 ? count(column('p-'), 'project', 'projects') : '',
    ].filter(Boolean)
    const names = LIST.format(about.map((id) => byId.get(id)?.label ?? ''))
    if (parts.length === 0) return about.length > 1 ? `Nothing on the map connects ${names}.` : `${names} has no path on this map.`
    return about.length > 1 ? `${names} meet in ${LIST.format(parts)}.` : `${names} connects to ${LIST.format(parts)}.`
  }

  const update = () => {
    const query = field.value.trim().toLowerCase()
    const group = from?.value ?? ''
    /** @type {Set<string>} */
    let lit = new Set()
    /** @type {string[]} */
    let about = []
    let message = hint
    if (held.size > 0) {
      about = [...held]
      lit = shared(about)
      message = say(lit, about)
    } else if (query) {
      about = nodes.filter(({ label }) => label.toLowerCase().includes(query)).map(({ id }) => id)
      lit = new Set(about.flatMap((id) => [...pathOf(id)]))
      message = about.length === 0 ? `Nothing on the map is called “${field.value.trim()}”.` : about.length === 1 ? say(lit, about) : `${about.length} entries match, with everything they connect to.`
    }
    // What is under the pointer shows its own path, over whatever is held.
    if (near && !held.has(near)) {
      const path = pathOf(near)
      paint(new Set([...path, ...held]), new Set([near, ...held]))
      if (held.size === 0 && !query) message = say(path, [near])
    } else {
      paint(lit, new Set(about))
    }
    status.textContent = message
    const folded = only.getAttribute('aria-pressed') === 'true' && lit.size > 0
    map.toggleAttribute('data-map-only', folded)
    map.toggleAttribute('data-map-held', lit.size > 0)
    for (const { element, id } of nodes) {
      const elsewhere = group !== '' && element.dataset.mapGroup !== undefined && element.dataset.mapGroup !== group
      element.toggleAttribute('data-map-off', elsewhere || (folded && !lit.has(id)))
      const pin = element.querySelector('[data-map-pin]')
      pin?.setAttribute('aria-pressed', String(held.has(id)))
    }
    clear.disabled = held.size === 0 && !query && !group
  }

  const settle = () => {
    update()
    redraw()
    const url = new URL(window.location.href)
    if (held.size > 0) url.searchParams.set('hold', [...held].join(','))
    else url.searchParams.delete('hold')
    if (url.href !== window.location.href) window.history.replaceState(null, '', url)
  }

  const pins = nodes.map(({ element, id, label }) => {
    const pin = document.createElement('button')
    pin.type = 'button'
    pin.dataset.mapPin = ''
    pin.setAttribute('aria-pressed', 'false')
    pin.setAttribute('aria-label', `Hold ${label}`)
    element.append(pin)
    return on(pin, 'click', () => {
      if (!held.delete(id)) held.add(id)
      near = null
      settle()
    })
  })
  tools.hidden = false
  for (const id of new URL(window.location.href).searchParams.get('hold')?.split(',') ?? []) if (byId.has(id)) held.add(id)
  if (held.size > 0) settle()

  return all([
    follow(map, (id) => {
      near = id
      update()
    }),
    on(field, 'input', settle),
    ...(from ? [on(from, 'change', settle)] : []),
    on(only, 'click', () => {
      only.setAttribute('aria-pressed', String(only.getAttribute('aria-pressed') !== 'true'))
      settle()
    }),
    on(clear, 'click', () => {
      held.clear()
      field.value = ''
      if (from) from.value = ''
      only.setAttribute('aria-pressed', 'false')
      settle()
      field.focus()
    }),
    on(window, 'resize', redraw, { passive: true }),
    ...pins,
    () => {
      for (const pin of map.querySelectorAll('[data-map-pin]')) pin.remove()
      tools.hidden = true
      paint(new Set(), new Set())
    },
  ])
}

const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

/**
 * "What was I doing in…": moving along the months lights what ran then.
 * @param {HTMLElement} map @param {HTMLInputElement} range @param {(lit: Set<string>, self: Set<string>) => void} paint
 */
function months(map, range, paint) {
  const output = map.querySelector('[data-journey-output]')
  const control = range.closest('[data-journey-scrub]')
  if (!(output instanceof HTMLElement) || !(control instanceof HTMLElement)) return
  const rows = [...map.querySelectorAll('[data-from]')].flatMap((row) =>
    row instanceof HTMLElement ? [{ id: row.dataset.mapNode ?? '', from: Number(row.dataset.from), to: Number(row.dataset.to), label: row.querySelector('a, b')?.textContent ?? '' }] : [],
  )
  const first = Number(range.dataset.firstYear)
  const show = () => {
    const month = Number(range.value)
    const now = rows.filter((row) => row.from <= month && row.to >= month)
    const name = MONTH.format(new Date(Date.UTC(first, month)))
    paint(new Set(now.map(({ id }) => id)), new Set())
    map.style.setProperty('--at', String(month / (Number(range.max) + 1)))
    map.toggleAttribute('data-at', true)
    const words = now.length === 0 ? `${name}: nothing on record.` : `${name}: ${LIST.format(now.map(({ label }) => label))}.`
    output.textContent = words
    range.setAttribute('aria-valuetext', words)
  }
  control.hidden = false
  return all([
    on(range, 'input', show),
    () => {
      control.hidden = true
      map.removeAttribute('data-at')
    },
  ])
}

/**
 * "What had I met by…": moving along the months covers what came later, on the
 * staircase of skills and in its list (ADR-0036).
 * @param {HTMLElement} met
 */
function firstMet(met) {
  const [range, output, control, cover] = [met.querySelector('[data-met-range]'), met.querySelector('[data-met-output]'), met.querySelector('[data-met-scrub]'), met.querySelector('[data-met-cover]')]
  if (!(range instanceof HTMLInputElement) || !(output instanceof HTMLElement) || !(control instanceof HTMLElement) || !(cover instanceof SVGElement)) return
  const rows = [...met.querySelectorAll('[data-met-at]')].flatMap((row) =>
    row instanceof HTMLElement ? [{ row, at: Number(row.dataset.metAt), total: Number(row.dataset.metTotal), title: row.querySelector('h3')?.textContent ?? '' }] : [],
  )
  const [year, month, last] = [Number(range.dataset.firstYear), Number(range.dataset.firstMonth), Number(range.max)]
  const width = Number(cover.getAttribute('width'))
  const show = () => {
    const at = Number(range.value)
    for (const { row, at: from } of rows) row.toggleAttribute('data-later', from > at)
    const newest = rows.filter((row) => row.at <= at).at(-1)
    met.toggleAttribute('data-moved', at < last)
    // Just after the month, so the step of that month stays in the light.
    cover.setAttribute('x', String(Math.min(width, ((at + 0.5) / (Math.max(1, last) * Number(range.dataset.room))) * width)))
    const name = MONTH.format(new Date(Date.UTC(year, month + at)))
    const words = newest ? `${name}: ${newest.total} ${newest.total === 1 ? 'skill' : 'skills'}, the newest from ${newest.title}.` : `${name}: nothing on record.`
    output.textContent = words
    range.setAttribute('aria-valuetext', words)
  }
  control.hidden = false
  return all([
    on(range, 'input', show),
    () => {
      control.hidden = true
      met.removeAttribute('data-moved')
      for (const { row } of rows) row.removeAttribute('data-later')
    },
  ])
}

export function maps() {
  const met = find('[data-met]', HTMLElement).map(firstMet)
  return all([
    ...met,
    ...find('[data-map]', HTMLElement).map((map) => {
      const shell = map.closest('[data-map-shell]')
      if (shell instanceof HTMLElement) return explorer(shell, map)
      const { paint, pathOf } = mapOf(map)
      const range = map.querySelector('[data-journey-range]')
      return all([
        range instanceof HTMLInputElement ? months(map, range, paint) : undefined,
        follow(map, (id) => (id ? paint(pathOf(id), new Set([id])) : paint(new Set(), new Set()))),
        () => paint(new Set(), new Set()),
      ])
    }),
  ])
}
