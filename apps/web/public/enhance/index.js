// @ts-check
/**
 * The PrinceHQ enhancement layer (S1 section 3, DESIGN.md §5, ADR-0015).
 *
 * First-party modules, loaded as external scripts (the CSP stays
 * script-src 'self'). No hydration, no library, no inline script. Every page
 * is complete server HTML; this file only adds behaviour to elements that
 * opt in with data- attributes, one controller per behaviour:
 *
 *   header      [data-header]          scrolled state after 24 px, progress line
 *   menus       details[data-menu]     Escape, outside click, focus return, one open at a time;
 *                                      [data-menu-hover] opens under a resting pointer (ADR-0020)
 *   tabs        nav[data-tabs]         opens a long row of pages at the current one (ADR-0020)
 *   reading     ul[data-spy]           marks the part of the text being read (ADR-0050)
 *   copyLink    a[data-copy-link]      copies the address of a heading (ADR-0020)
 *   palette     dialog[data-palette]   the search (palette.js, search.js)
 *   backToTop   [data-back-to-top]     shown after one viewport; focus to #main
 *   lightbox    a[data-lightbox]       opens its <dialog> instead of the image; focus returns (S2)
 *   choiceQuery fieldset[data-choice-query]  a radio choice kept in the address (ADR-0023)
 *   maps        [data-map]             paths, holding, filters, months (map.js)
 *   labs        [data-lab]             the exhibits a visitor can work (labs.js, loaded only where there is one)
 *   library     [data-library]         the credential library (library.js, loaded only where there is one)
 *   history     [data-history]         how a project changed, step by step (history.js, loaded only where there is one)
 *   tour        [data-tour-data] or a tour in this tab: its companion (tour.js, loaded only then)
 *   cite        details[data-cite]     a reference, completed and copied (ADR-0024)
 *
 * Nothing here moves for decoration (ADR-0050). The server writes the owner's
 * motion level on <html> (data-motion); a reduced-motion request always wins.
 * Pointer work is coalesced in requestAnimationFrame. Each controller
 * returns a cleanup; a change of the motion or pointer media queries
 * tears everything down and starts again.
 */

import { comfort } from './comfort.js'
import { all, find, finePointer, on, perFrame, reducedMotion, root } from './core.js'
import { maps } from './map.js'
import { palette, remember } from './palette.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */

// ---------------------------------------------------------------------------
// header: frosted after 24 px of scroll; a progress line on long pages.

function header() {
  const bar = document.querySelector('[data-header]')
  if (!(bar instanceof HTMLElement)) return
  const update = () => {
    const y = window.scrollY
    const max = document.documentElement.scrollHeight - window.innerHeight
    bar.toggleAttribute('data-scrolled', y > 24)
    const long = max > window.innerHeight
    bar.toggleAttribute('data-long', long)
    if (long) bar.style.setProperty('--progress', String(Math.min(1, Math.max(0, y / max))))
  }
  const frame = perFrame(update)
  update()
  return all([
    on(window, 'scroll', frame.schedule, { passive: true }),
    on(window, 'resize', frame.schedule, { passive: true }),
    frame.cancel,
  ])
}

// ---------------------------------------------------------------------------
// menus: <details> disclosures. One open at a time; Escape closes and returns
// focus to the summary; a click or focus outside closes; following a link
// inside closes (same-page anchors included).

/** Panels that open under a resting mouse, and close when it has left for a moment. The arrow and the keyboard work as always. */
function restingPointer() {
  if (!finePointer.matches) return []
  return find('[data-menu-hover]', HTMLElement).flatMap((entry) => {
    const menu = entry.querySelector('details[data-menu]')
    if (!(menu instanceof HTMLDetailsElement)) return []
    let timer = 0
    let openedAt = -Infinity
    /** @param {boolean} open @param {number} delay */
    const later = (open, delay) => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (!open && menu.contains(document.activeElement)) return
        if (open && !menu.open) openedAt = performance.now()
        menu.open = open
      }, delay)
    }
    /** @param {Event} event */
    const mouse = (event) => event instanceof PointerEvent && event.pointerType === 'mouse'
    return [
      on(entry, 'pointerenter', (event) => mouse(event) && later(true, 120)),
      on(entry, 'pointerleave', (event) => mouse(event) && later(false, 220)),
      // A click on the arrow just after the panel opened by itself must not close it.
      on(menu, 'click', (event) => {
        if (event.target instanceof Element && event.target.closest('summary') && performance.now() - openedAt < 400) event.preventDefault()
        openedAt = -Infinity
      }),
      () => window.clearTimeout(timer),
    ]
  })
}

function menus() {
  const list = find('details[data-menu]', HTMLDetailsElement)
  if (list.length === 0) return
  /** @param {HTMLDetailsElement | null} keep */
  const closeAll = (keep) => {
    for (const menu of list) if (menu !== keep && menu.open) menu.open = false
  }
  /** @param {EventTarget | null} target */
  const closeOutside = (target) => {
    for (const menu of list) if (menu.open && target instanceof Node && !menu.contains(target)) menu.open = false
  }
  return all([
    ...restingPointer(),
    ...list.map((menu) =>
      on(menu, 'toggle', () => {
        if (menu.open) closeAll(menu)
      }),
    ),
    ...list.map((menu) =>
      on(menu, 'click', (event) => {
        if (event.target instanceof Element && event.target.closest('a[href]')) menu.open = false
      }),
    ),
    on(document, 'keydown', (event) => {
      if (!(event instanceof KeyboardEvent) || event.key !== 'Escape') return
      const open = list.find((menu) => menu.open)
      if (!open) return
      open.open = false
      open.querySelector('summary')?.focus()
      event.preventDefault()
    }),
    on(document, 'pointerdown', (event) => closeOutside(event.target)),
    on(document, 'focusin', (event) => closeOutside(event.target)),
    on(window, 'pagehide', () => closeAll(null)),
  ])
}

// ---------------------------------------------------------------------------
// tabs: a row of pages too long for a phone opens at the page the visitor is on.

function tabs() {
  find('nav[data-tabs]', HTMLElement).forEach((bar) => {
    const [list, open] = [bar.querySelector('ul'), bar.querySelector('[aria-current]')]
    if (!(list instanceof HTMLElement) || !open || list.scrollWidth <= list.clientWidth) return
    const [box, frame] = [open.getBoundingClientRect(), list.getBoundingClientRect()]
    list.scrollLeft += box.left - frame.left - (frame.width - box.width) / 2
  })
  return undefined
}

// ---------------------------------------------------------------------------
// reading: the list beside a text marks the part being read. The address
// changes only when a part is chosen.

function reading() {
  return all(
    find('ul[data-spy]', HTMLElement).map((list) => {
      const parts = [...list.querySelectorAll('a[href*="#"]')].flatMap((link) => {
        const target = document.getElementById(decodeURIComponent(link.getAttribute('href')?.split('#')[1] ?? ''))
        return target ? [{ link, target }] : []
      })
      if (parts.length < 2) return undefined
      const frame = list.closest('nav')
      /** @type {Element | null} */
      let current = null
      const update = () => {
        if (list.getClientRects().length === 0) return
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
        const reached = parts.filter(({ target }) => target.getBoundingClientRect().top <= window.innerHeight * 0.3)
        const next = (atEnd && reached.length > 0 ? parts.at(-1) : reached.at(-1))?.link ?? null
        if (next === current) return
        current?.removeAttribute('aria-current')
        next?.setAttribute('aria-current', 'location')
        current = next
        // A list longer than the screen follows, without moving the page.
        if (next && frame && frame.scrollHeight > frame.clientHeight) {
          const [box, edge] = [next.getBoundingClientRect(), frame.getBoundingClientRect()]
          if (box.top < edge.top || box.bottom > edge.bottom) frame.scrollTop += box.top - edge.top - edge.height / 2
        }
      }
      const steps = perFrame(update)
      update()
      return all([on(window, 'scroll', steps.schedule, { passive: true }), on(window, 'resize', steps.schedule, { passive: true }), steps.cancel, () => current?.removeAttribute('aria-current')])
    }),
  )
}

// ---------------------------------------------------------------------------
// copyLink: the link beside a heading also puts its address on the clipboard.

function copyLink() {
  const status = document.createElement('p')
  status.setAttribute('role', 'status')
  status.dataset.toast = ''
  let timer = 0
  return all([
    on(document, 'click', (event) => {
      const link = event.target instanceof Element ? event.target.closest('a[data-copy-link]') : null
      if (!(link instanceof HTMLAnchorElement) || !navigator.clipboard) return
      void navigator.clipboard.writeText(link.href).then(
        () => {
          if (!status.isConnected) document.body.append(status)
          status.textContent = 'Link copied'
          link.dataset.copied = ''
          window.clearTimeout(timer)
          timer = window.setTimeout(() => {
            status.textContent = ''
            delete link.dataset.copied
          }, 1800)
        },
        () => undefined,
      )
    }),
    () => status.remove(),
  ])
}

// ---------------------------------------------------------------------------
// labs: the exhibits a visitor can work. Their code is fetched only on a page
// that shows one.

/**
 * A module that is fetched only by a page that needs it.
 * @param {string} selector
 * @param {() => Promise<() => Cleanup | undefined>} load
 */
function later(selector, load) {
  if (!document.querySelector(selector)) return
  /** @type {Cleanup | undefined} */
  let stop
  let stopped = false
  void load().then((start) => {
    if (!stopped) stop = start()
  })
  return () => {
    stopped = true
    stop?.()
  }
}
const labs = () => later('[data-lab]', async () => (await import('./labs.js')).labs)
/** A tour begins on its own page, and goes on in every page of this tab until it is left (ADR-0038). */
function tour() {
  let going = false
  try {
    going = sessionStorage.getItem('phq-tour') !== null
  } catch {
    // Without storage a tour is its page with links.
  }
  return later(going ? '[data-tour-bar]' : '[data-tour-data]', async () => (await import('./tour.js')).tours)
}
const history = () => later('[data-history]', async () => (await import('./history.js')).histories)
const library = () => later('[data-library]', async () => (await import('./library.js')).libraries)

// ---------------------------------------------------------------------------
// choiceQuery: a set of radio buttons that is also in the address, so a
// filtered page can be linked. The filter itself is the stylesheet's.

function choiceQuery() {
  return all(
    find('fieldset[data-choice-query]', HTMLFieldSetElement).map((set) => {
      const name = set.dataset.choiceQuery ?? ''
      const wanted = new URLSearchParams(window.location.search).get(name)
      for (const input of set.querySelectorAll('input')) if (wanted && input.value === wanted) input.checked = true
      return on(set, 'change', (event) => {
        if (!(event.target instanceof HTMLInputElement)) return
        const url = new URL(window.location.href)
        if (event.target.value) url.searchParams.set(name, event.target.value)
        else url.searchParams.delete(name)
        window.history.replaceState(null, '', url)
      })
    }),
  )
}

// ---------------------------------------------------------------------------
// cite: a reference with the address the reader is using, until the site has
// one of its own, and a button that copies it (ADR-0024).

function cite() {
  const forms = find('details[data-cite]', HTMLDetailsElement)
  const cleanups = forms.flatMap((form) => {
    const path = form.dataset.cite ?? ''
    for (const text of form.querySelectorAll('[data-cite-text]')) {
      const words = text.textContent ?? ''
      const at = path === '' ? -1 : words.lastIndexOf(path)
      if (at >= 0) text.textContent = words.slice(0, at) + window.location.origin + words.slice(at)
    }
    form.dataset.cite = ''
    if (!navigator.clipboard) return []
    return Array.from(form.querySelectorAll('button[data-cite-copy]')).flatMap((button) => {
      if (!(button instanceof HTMLButtonElement)) return []
      button.hidden = false
      let timer = 0
      return [
        on(button, 'click', () => {
          void navigator.clipboard.writeText(button.previousElementSibling?.textContent ?? '').then(
            () => {
              button.textContent = 'Copied'
              window.clearTimeout(timer)
              timer = window.setTimeout(() => {
                button.textContent = 'Copy'
              }, 1800)
            },
            () => undefined,
          )
        }),
      ]
    })
  })
  return all(cleanups)
}

// print: "Save my CV as a PDF" opens the page and its print dialog.

function print() {
  const buttons = find('button[data-print-page]', HTMLButtonElement)
  for (const button of buttons) button.hidden = false
  if (buttons.length > 0 && window.location.hash === '#print') window.setTimeout(() => window.print(), 400)
  return all(buttons.map((button) => on(button, 'click', () => window.print())))
}

// ---------------------------------------------------------------------------
// backToTop: appears after one viewport of scroll; moves focus to #main.

function backToTop() {
  const link = document.querySelector('[data-back-to-top]')
  const main = document.getElementById('main')
  if (!(link instanceof HTMLAnchorElement) || !main) return
  const update = () => link.toggleAttribute('data-visible', window.scrollY > window.innerHeight)
  const frame = perFrame(update)
  update()
  return all([
    on(window, 'scroll', frame.schedule, { passive: true }),
    on(link, 'click', (event) => {
      event.preventDefault()
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' })
      main.focus({ preventScroll: true })
    }),
    frame.cancel,
    () => link.removeAttribute('data-visible'),
  ])
}

// ---------------------------------------------------------------------------
// lightbox (S2): a link to a full-size image opens the <dialog> it names
// instead. Without this module the link opens the image itself. Escape, the
// Close button and a click outside the image close it; focus returns to the
// link.

function lightbox() {
  const cleanups = []
  for (const link of find('a[data-lightbox]', HTMLAnchorElement)) {
    const dialog = document.getElementById(link.dataset.lightbox ?? '')
    if (!(dialog instanceof HTMLDialogElement)) continue
    cleanups.push(
      on(link, 'click', (event) => {
        const mouse = /** @type {MouseEvent} */ (event)
        if (mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.button !== 0) return
        event.preventDefault()
        dialog.showModal()
      }),
      on(dialog, 'click', (event) => {
        if (event.target === dialog) dialog.close()
      }),
      on(dialog, 'close', () => link.focus()),
    )
  }
  return all(cleanups)
}

// ---------------------------------------------------------------------------
// Start, and start again when the motion or pointer preferences change.

/** @type {Record<string, () => Cleanup | undefined>} */
const CONTROLLERS = { header, comfort: () => comfort(restart), menus, tabs, palette, copyLink, backToTop, lightbox, choiceQuery, maps, labs, library, history, tour, cite, print, reading }

/** @type {Cleanup[]} */
const running = []

function start() {
  for (const [name, controller] of Object.entries(CONTROLLERS)) {
    try {
      const cleanup = controller()
      if (cleanup) running.push(cleanup)
    } catch (error) {
      // One broken controller must not take the others down; the page works without it.
      console.error(`[enhance] ${name}`, error)
    }
  }
  root.setAttribute('data-enhanced', '')
}

function restart() {
  for (const cleanup of running.splice(0).reverse()) cleanup()
  root.removeAttribute('data-enhanced')
  start()
}

reducedMotion.addEventListener('change', restart)
finePointer.addEventListener('change', restart)
start()
remember()
