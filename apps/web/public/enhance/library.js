// @ts-check
/**
 * The credential library (ADR-0037). The server draws the index by programme
 * and every certificate; this file arranges the same rows in other ways, shows
 * one certificate beside them, finds words, and holds a glass over the picture.
 * What is shown is in the address, so it can be sent to somebody.
 */
import { all, find, finePointer, on } from './core.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */
/** @typedef {{ key: string, title: string, note: string | null, entries: number[] }} Group */
/** @typedef {{ key: string, label: string, open: boolean, groups: Group[] }} Arrangement */

const wide = matchMedia('(width >= 1000px)')
const GLASS = 2

/** @param {HTMLElement} library @returns {Cleanup | undefined} */
function open(library) {
  const [controls, index, viewer, steps, says, nothing, finder, data] = [
    library.querySelector('[data-library-controls]'),
    library.querySelector('[data-library-groups]'),
    library.querySelector('[data-library-viewer]'),
    library.querySelector('[data-library-steps]'),
    library.querySelector('[data-library-says]'),
    library.querySelector('[data-library-nothing]'),
    library.querySelector('[data-library-find]'),
    library.querySelector('[data-library-data]'),
  ]
  if (!(controls instanceof HTMLElement && index instanceof HTMLElement && viewer instanceof HTMLElement && steps instanceof HTMLElement && says instanceof HTMLElement && nothing instanceof HTMLElement && finder instanceof HTMLInputElement && data)) return

  /** @type {Arrangement[]} */
  const arrangements = JSON.parse(data.textContent ?? '[]')
  const standard = arrangements[0]
  /** @type {Map<number, HTMLElement>} */
  const panels = new Map([...library.querySelectorAll('[data-panel]')].flatMap((panel) => (panel instanceof HTMLElement ? [[Number(panel.dataset.panel), panel]] : [])))
  // The rows and a group as the server drew them, to be copied.
  const drawn = index.cloneNode(true)
  if (!(drawn instanceof HTMLElement)) return
  /** @type {Map<number, Element>} */
  const rows = new Map()
  for (const row of drawn.querySelectorAll('li')) rows.set(Number(row.querySelector('a')?.dataset.entry), row)
  const frame = drawn.querySelector('details')
  const note = drawn.querySelector('details > p')
  if (!frame) return

  const words = new Map([...panels].map(([id, panel]) => [id, (panel.textContent ?? '').toLowerCase()]))
  let current = Number([...panels.values()].find((panel) => panel.hasAttribute('data-first'))?.dataset.panel)
  let by = standard.key
  /** @type {Set<number>} */
  let hidden = new Set()

  /** A certificate that is open under its row has links of its own: they are no rows. @param {Element} link */
  const isRow = (link) => index.contains(link) && !link.closest('[data-panel]')
  /** @param {string} within @param {number} id */
  const rowOf = (within, id) => [...index.querySelectorAll(`${within} a[data-entry="${id}"]`)].find(isRow)
  /** @returns {HTMLAnchorElement[]} The rows that can be seen, in their order. */
  const listed = () => [...index.querySelectorAll('a[data-entry]')].filter(isRow).flatMap((link) => (link instanceof HTMLAnchorElement && !link.closest('li')?.hidden ? [link] : []))

  function mark() {
    for (const link of library.querySelectorAll('[data-entry]')) {
      const own = Number(link.getAttribute('data-entry'))
      const inIndex = isRow(link)
      link.toggleAttribute('data-on', own === current)
      link.toggleAttribute('data-off', hidden.has(own))
      if (inIndex && own === current) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    }
    const order = [...new Set(listed().map((link) => Number(link.dataset.entry)))]
    const at = order.indexOf(current)
    for (const button of steps?.querySelectorAll('button') ?? []) button.disabled = order[at + Number(button.dataset.libraryStep)] === undefined
  }

  /** On a narrow screen the certificate opens under the row it belongs to. @param {HTMLElement | null} [row] */
  function place(row) {
    const panel = panels.get(current)
    if (!panel || !viewer) return
    const item = wide.matches ? null : (row ?? rowOf('details[open]', current))?.closest('li')
    if (item) item.append(panel)
    else viewer.append(panel)
    // The others go home, so that a new arrangement never throws one away.
    for (const other of panels.values()) if (other !== panel && !viewer.contains(other)) viewer.append(other)
  }

  /** @param {number} id @param {{ address?: boolean, row?: HTMLElement | null, focus?: boolean }} [how] */
  function show(id, { address = true, row = null, focus = false } = {}) {
    const panel = panels.get(id)
    if (!panel) return
    current = id
    for (const [own, other] of panels) other.toggleAttribute('data-shown', own === id)
    place(row)
    mark()
    if (viewer) viewer.scrollTop = 0
    if (address) {
      const url = new URL(window.location.href)
      url.hash = `c-${id}`
      window.history.replaceState(window.history.state, '', url)
    }
    if (says) says.textContent = `Showing ${panel.querySelector('h3')?.textContent ?? ''}`
    if (focus) panel.querySelector('h3')?.focus({ preventScroll: wide.matches })
  }

  /** On a narrow screen the certificate stands in the list, and may be far from what was pressed. @param {number} id */
  function bring(id) {
    if (!wide.matches) rowOf('details[open]', id)?.scrollIntoView({ block: 'start' })
  }

  function look() {
    const wanted = finder instanceof HTMLInputElement ? finder.value.trim().toLowerCase().split(/\s+/).filter(Boolean) : []
    hidden = new Set([...words].filter(([, text]) => !wanted.every((word) => text.includes(word))).map(([id]) => id))
    let found = 0
    for (const group of /** @type {NodeListOf<HTMLDetailsElement>} */ (index?.querySelectorAll('details'))) {
      let here = 0
      for (const item of group.querySelectorAll('li')) {
        // A certificate opened under its row has lists of its own.
        const id = Number(item.querySelector(':scope > a[data-entry]')?.getAttribute('data-entry'))
        if (!id || !(item instanceof HTMLElement)) continue
        item.hidden = hidden.has(id)
        if (!item.hidden) here += 1
      }
      group.hidden = here === 0
      found += here
      const count = group.querySelector('summary > span:last-of-type')
      if (count) count.textContent = String(here)
      if (wanted.length > 0) group.open = true
    }
    if (nothing instanceof HTMLElement) nothing.hidden = found > 0
    mark()
    return words.size - hidden.size
  }

  /** @param {string} key @param {boolean} [address] */
  function arrange(key, address = true) {
    const arrangement = arrangements.find((option) => option.key === key) ?? standard
    by = arrangement.key
    // The panels are outside the index before it is emptied.
    if (viewer) for (const panel of panels.values()) if (!viewer.contains(panel)) viewer.append(panel)
    index?.replaceChildren(
      ...arrangement.groups.map((group) => {
        const details = /** @type {HTMLDetailsElement} */ (frame?.cloneNode(true))
        const [title, count] = details.querySelectorAll('summary > span')
        title.textContent = group.title
        count.textContent = String(group.entries.length)
        details.querySelector(':scope > p')?.remove()
        if (group.note && note) {
          const line = /** @type {HTMLElement} */ (note.cloneNode(false))
          line.textContent = group.note
          details.querySelector('summary')?.after(line)
        }
        details.querySelector('ul')?.replaceChildren(...group.entries.flatMap((id) => (rows.has(id) ? [/** @type {Element} */ (rows.get(id)?.cloneNode(true))] : [])))
        details.open = arrangement.open || group.entries.includes(current)
        return details
      }),
    )
    // One group open is enough where an entry stands in several.
    if (!arrangement.open) [...(index?.querySelectorAll('details[open]') ?? [])].slice(1).forEach((group) => group.removeAttribute('open'))
    const choice = controls?.querySelector(`input[value="${by}"]`)
    if (choice instanceof HTMLInputElement) choice.checked = true
    look()
    place()
    if (address) {
      const url = new URL(window.location.href)
      if (by === standard.key) url.searchParams.delete('by')
      else url.searchParams.set('by', by)
      window.history.replaceState(window.history.state, '', url)
      if (says) says.textContent = `Arranged by ${arrangement.label.toLowerCase()}, ${arrangement.groups.length} groups`
    }
  }

  const fromAddress = () => {
    const id = Number(window.location.hash.replace(/^#c-/, ''))
    return panels.has(id) ? id : null
  }

  library.setAttribute('data-live', '')
  controls.hidden = false
  steps.hidden = false
  const asked = fromAddress()
  if (asked !== null) current = asked
  arrange(new URL(window.location.href).searchParams.get('by') ?? standard.key, false)
  show(current, { address: false })
  if (asked !== null) {
    if (wide.matches) library.scrollIntoView({ block: 'start' })
    else bring(asked)
  }

  return all([
    on(library, 'click', (event) => {
      const mouse = /** @type {MouseEvent} */ (event)
      const target = event.target instanceof Element ? event.target : null
      const button = target?.closest('[data-library-step]')
      if (button instanceof HTMLButtonElement) {
        const order = [...new Set(listed().map((link) => Number(link.dataset.entry)))]
        const next = order[order.indexOf(current) + Number(button.dataset.libraryStep)]
        if (next === undefined) return
        const group = rowOf('', next)?.closest('details')
        if (group instanceof HTMLDetailsElement) group.open = true
        show(next)
        bring(next)
        return
      }
      const link = target?.closest('[data-entry]')
      if (!link || mouse.metaKey || mouse.ctrlKey || mouse.shiftKey) return
      event.preventDefault()
      const id = Number(link.getAttribute('data-entry'))
      const inIndex = isRow(link)
      if (!inIndex && !rowOf('details[open] li:not([hidden])', id)) {
        const group = rowOf('', id)?.closest('details')
        if (group instanceof HTMLDetailsElement) group.open = true
      }
      const before = link.getBoundingClientRect().top
      // Pressed with the keyboard, the certificate takes the focus: it is what was asked for.
      show(id, { row: inIndex && link instanceof HTMLElement ? link : null, focus: inIndex && mouse.detail === 0 })
      // On a narrow screen the one that was open above it closes: the row stays under the finger.
      if (inIndex && !wide.matches) window.scrollBy(0, link.getBoundingClientRect().top - before)
      else bring(id)
    }),
    on(controls, 'change', (event) => {
      if (event.target instanceof HTMLInputElement && event.target.name === 'library-by') arrange(event.target.value)
    }),
    on(finder, 'input', () => {
      const found = look()
      says.textContent = finder.value.trim() === '' ? 'The whole library' : `${found} found`
    }),
    on(window, 'hashchange', () => {
      const id = fromAddress()
      if (id === null) return
      show(id, { address: false })
      bring(id)
    }),
    on(wide, 'change', () => place()),
    glass(library),
    () => {
      library.removeAttribute('data-live')
      controls.hidden = true
      steps.hidden = true
      for (const panel of panels.values()) {
        panel.removeAttribute('data-shown')
        viewer.append(panel)
      }
      index.replaceChildren(...drawn.childNodes)
    },
  ])
}

/** A glass over the certificate: twice its size, under the pointer. @param {HTMLElement} library */
function glass(library) {
  if (!finePointer.matches) return
  const lens = document.createElement('span')
  lens.setAttribute('data-glass', '')
  lens.setAttribute('aria-hidden', 'true')
  /** @type {HTMLElement | null} */
  let over = null
  const leave = () => {
    lens.remove()
    over = null
  }
  return all([
    on(library, 'pointermove', (event) => {
      const pointer = /** @type {PointerEvent} */ (event)
      const picture = event.target instanceof HTMLImageElement ? event.target : null
      const link = picture?.closest('a[data-lightbox]')
      if (!picture || !(link instanceof HTMLAnchorElement) || pointer.pointerType === 'touch') return leave()
      if (over !== link) {
        over = link
        link.style.position = 'relative'
        lens.style.backgroundImage = `url("${link.href}")`
        link.append(lens)
      }
      const box = picture.getBoundingClientRect()
      const frame = link.getBoundingClientRect()
      const [x, y] = [pointer.clientX - box.left, pointer.clientY - box.top]
      const [w, h] = [lens.offsetWidth, lens.offsetHeight]
      lens.style.left = `${pointer.clientX - frame.left - w / 2}px`
      lens.style.top = `${pointer.clientY - frame.top - h / 2}px`
      lens.style.backgroundSize = `${box.width * GLASS}px ${box.height * GLASS}px`
      lens.style.backgroundPosition = `${w / 2 - x * GLASS}px ${h / 2 - y * GLASS}px`
    }),
    on(library, 'pointerleave', leave),
    leave,
  ])
}

export const libraries = () => all(find('[data-library]', HTMLElement).map(open))
