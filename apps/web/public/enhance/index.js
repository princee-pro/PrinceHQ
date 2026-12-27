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
 *   tabs        nav[data-tabs]         marks the part of the page being read (ADR-0020)
 *   copyLink    a[data-copy-link]      copies the address of a heading (ADR-0020)
 *   palette     dialog[data-palette]   the search (palette.js, search.js)
 *   backToTop   [data-back-to-top]     shown after one viewport; focus to #main
 *   lightbox    a[data-lightbox]       opens its <dialog> instead of the image; focus returns (S2)
 *   choiceQuery fieldset[data-choice-query]  a radio choice kept in the address (ADR-0023)
 *   seam        input[data-seam]       moves the line between the two sides of a picture (ADR-0049)
 *   maps        [data-map]             paths, holding, filters, months (map.js)
 *   labs        [data-lab]             the exhibits a visitor can work (labs.js, loaded only where there is one)
 *   library     [data-library]         the credential library (library.js, loaded only where there is one)
 *   history     [data-history]         how a project changed, step by step (history.js, loaded only where there is one)
 *   tour        [data-tour-data] or a tour in this tab: its companion (tour.js, loaded only then)
 *   cite        details[data-cite]     a reference, completed and copied (ADR-0024)
 *   reveal      [data-reveal]          IntersectionObserver; visible until this module runs
 *   magnetic    [data-magnetic]        4–8 px pull of [data-magnetic-target]
 *   spotlight   [data-spotlight]       a soft light under the pointer
 *   tilt        [data-tilt]            1–3° on the decorative plate only
 *   cursor      (created here)         a brass ring beside the native cursor
 *   drift       [data-drift]           paused outside the viewport and when hidden
 *
 * The server writes the owner's motion level and effects on <html>
 * (data-motion, data-effects). A reduced-motion request always wins.
 * Pointer work is coalesced in requestAnimationFrame. Each controller
 * returns a cleanup; a change of the motion or pointer media queries
 * tears everything down and starts again.
 */

import { comfort } from './comfort.js'
import { all, effectOn, find, finePointer, on, perFrame, reducedMotion, root } from './core.js'
import { maps } from './map.js'
import { palette, remember } from './palette.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */

// ---------------------------------------------------------------------------
// header: frosted after 24 px of scroll; a brass progress line on long pages.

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
// tabs: the section tabs mark the part of the page being read, and keep that
// tab in view. The address changes only when a tab is chosen.

function tabs() {
  return all(
    find('nav[data-tabs]', HTMLElement).map((bar) => {
      const list = bar.querySelector('ul')
      const open = bar.querySelector('[aria-current]')
      /** @param {Element} tab */
      const show = (tab) => {
        if (!(list instanceof HTMLElement) || list.scrollWidth <= list.clientWidth) return
        const [box, frame] = [tab.getBoundingClientRect(), list.getBoundingClientRect()]
        list.scrollLeft += box.left - frame.left - (frame.width - box.width) / 2
      }
      if (bar.dataset.tabs !== 'spy') {
        if (open) show(open)
        return undefined
      }
      const parts = [...bar.querySelectorAll('ul a[href^="#"]')].flatMap((tab) => {
        const target = document.getElementById(decodeURIComponent(tab.getAttribute('href')?.slice(1) ?? ''))
        return target ? [{ tab, target: target.closest('section') ?? target }] : []
      })
      /** @type {Element | null} */
      let current = null
      const update = () => {
        const line = bar.getBoundingClientRect().bottom + window.innerHeight * 0.25
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
        const reached = parts.filter(({ target }) => target.getBoundingClientRect().top <= line)
        const next = (atEnd && reached.length > 0 ? parts.at(-1) : reached.at(-1))?.tab ?? null
        if (next === current) return
        current?.removeAttribute('aria-current')
        next?.setAttribute('aria-current', 'location')
        current = next
        if (next) show(next)
      }
      const frame = perFrame(update)
      update()
      return all([
        on(window, 'scroll', frame.schedule, { passive: true }),
        on(window, 'resize', frame.schedule, { passive: true }),
        frame.cancel,
        () => current?.removeAttribute('aria-current'),
      ])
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
// reveal: whatever is in view stays visible; the rest rises into view once.

function reveal() {
  if (!effectOn('reveal') || !('IntersectionObserver' in window)) return
  const items = find('[data-reveal]', HTMLElement)
  for (const item of items) {
    const box = item.getBoundingClientRect()
    if (box.top < window.innerHeight && box.bottom > 0) item.setAttribute('data-revealed', '')
  }
  const observer = new IntersectionObserver(
    (entries) => {
      let order = 0
      for (const entry of entries) {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue
        // Grouped reveals: at most six stagger; the rest appear together.
        entry.target.style.transitionDelay = `calc(var(--stagger) * ${Math.min(order, 5)})`
        order += 1
        entry.target.setAttribute('data-revealed', '')
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  )
  for (const item of items) if (!item.hasAttribute('data-revealed')) observer.observe(item)
  return () => {
    observer.disconnect()
    for (const item of items) item.setAttribute('data-revealed', '')
  }
}

// ---------------------------------------------------------------------------
// magnetic, spotlight, tilt: pointer effects, fine pointers only.

function magnetic() {
  if (!effectOn('magnetic') || !finePointer.matches) return
  const MAX = 6
  return all(
    find('[data-magnetic]', HTMLElement).map((hit) => {
      const face = hit.querySelector('[data-magnetic-target]')
      if (!(face instanceof HTMLElement)) return undefined
      let x = 0
      let y = 0
      const frame = perFrame(() => {
        face.style.setProperty('--pull-x', `${x}px`)
        face.style.setProperty('--pull-y', `${y}px`)
      })
      return all([
        on(hit, 'pointermove', (event) => {
          if (!(event instanceof PointerEvent) || event.pointerType !== 'mouse') return
          const box = hit.getBoundingClientRect()
          x = Math.max(-MAX, Math.min(MAX, (event.clientX - box.left - box.width / 2) * 0.2))
          y = Math.max(-MAX, Math.min(MAX, (event.clientY - box.top - box.height / 2) * 0.3))
          frame.schedule()
        }),
        on(hit, 'pointerleave', () => {
          x = 0
          y = 0
          frame.schedule()
        }),
        frame.cancel,
        () => {
          face.style.removeProperty('--pull-x')
          face.style.removeProperty('--pull-y')
        },
      ])
    }),
  )
}

function spotlight() {
  if (!effectOn('spotlight') || !finePointer.matches) return
  return all(
    find('[data-spotlight]', HTMLElement).map((area) => {
      let x = 0
      let y = 0
      const frame = perFrame(() => {
        area.style.setProperty('--spot-x', `${x}px`)
        area.style.setProperty('--spot-y', `${y}px`)
      })
      return all([
        on(area, 'pointermove', (event) => {
          if (!(event instanceof PointerEvent) || event.pointerType !== 'mouse') return
          const box = area.getBoundingClientRect()
          x = event.clientX - box.left
          y = event.clientY - box.top
          area.setAttribute('data-spot-active', '')
          frame.schedule()
        }),
        on(area, 'pointerleave', () => area.removeAttribute('data-spot-active')),
        frame.cancel,
        () => area.removeAttribute('data-spot-active'),
      ])
    }),
  )
}

function tilt() {
  if (!effectOn('tilt') || !finePointer.matches) return
  const MAX = 3
  return all(
    find('[data-tilt]', HTMLElement).map((plate) => {
      const area = plate.parentElement ?? plate
      let rx = 0
      let ry = 0
      const frame = perFrame(() => {
        plate.style.setProperty('--tilt-x', `${rx}deg`)
        plate.style.setProperty('--tilt-y', `${ry}deg`)
      })
      return all([
        on(area, 'pointermove', (event) => {
          if (!(event instanceof PointerEvent) || event.pointerType !== 'mouse') return
          const box = area.getBoundingClientRect()
          ry = ((event.clientX - box.left) / box.width - 0.5) * 2 * MAX
          rx = -((event.clientY - box.top) / box.height - 0.5) * 2 * MAX
          frame.schedule()
        }),
        on(area, 'pointerleave', () => {
          rx = 0
          ry = 0
          frame.schedule()
        }),
        frame.cancel,
        () => {
          plate.style.removeProperty('--tilt-x')
          plate.style.removeProperty('--tilt-y')
        },
      ])
    }),
  )
}

// ---------------------------------------------------------------------------
// cursor: a 10 px brass ring that grows on links; the native cursor stays.

function cursor() {
  if (!effectOn('cursor') || !finePointer.matches) return
  const ring = document.createElement('div')
  ring.setAttribute('data-cursor-ring', '')
  ring.setAttribute('aria-hidden', 'true')
  document.body.append(ring)
  let x = 0
  let y = 0
  let grow = false
  const frame = perFrame(() => {
    ring.style.setProperty('--cursor-x', `${x}px`)
    ring.style.setProperty('--cursor-y', `${y}px`)
    ring.style.setProperty('--cursor-scale', grow ? '2.4' : '1')
  })
  return all([
    on(document, 'pointermove', (event) => {
      if (!(event instanceof PointerEvent) || event.pointerType !== 'mouse') return
      x = event.clientX
      y = event.clientY
      grow =
        event.target instanceof Element &&
        event.target.closest('a[href], button, summary, label, [role="option"]') !== null
      ring.setAttribute('data-visible', '')
      frame.schedule()
    }),
    on(document.documentElement, 'pointerleave', () => ring.removeAttribute('data-visible')),
    frame.cancel,
    () => ring.remove(),
  ])
}

// ---------------------------------------------------------------------------
// drift: the hero background pans slowly, only while it is in view and the
// page is visible.

function drift() {
  if (!effectOn('drift') || !('IntersectionObserver' in window)) return
  const layers = find('[data-drift]', HTMLElement)
  if (layers.length === 0) return
  /** @type {Set<Element>} */
  const inView = new Set()
  const apply = () => {
    for (const layer of layers) layer.toggleAttribute('data-paused', document.hidden || !inView.has(layer))
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) inView.add(entry.target)
      else inView.delete(entry.target)
    }
    apply()
  })
  for (const layer of layers) {
    layer.setAttribute('data-paused', '')
    observer.observe(layer)
  }
  return all([
    on(document, 'visibilitychange', apply),
    () => observer.disconnect(),
    () => {
      for (const layer of layers) layer.removeAttribute('data-paused')
    },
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
// seam (ADR-0049): a range input that moves the line between a finished thing
// and its construction. Without this module the line stands where it is.

function seam() {
  const cleanups = []
  for (const range of find('input[data-seam]', HTMLInputElement)) {
    const frame = range.closest('[data-sides]')
    if (!(frame instanceof HTMLElement)) continue
    const move = () => frame.style.setProperty('--seam', `${range.value}%`)
    range.disabled = false
    if (range.value !== range.defaultValue) move()
    cleanups.push(on(range, 'input', move))
  }
  return all(cleanups)
}

// ---------------------------------------------------------------------------
// Start, and start again when the motion or pointer preferences change.

/** @type {Record<string, () => Cleanup | undefined>} */
const CONTROLLERS = { header, comfort: () => comfort(restart), menus, tabs, palette, copyLink, backToTop, lightbox, choiceQuery, seam, maps, labs, library, history, tour, cite, print, reveal, magnetic, spotlight, tilt, cursor, drift }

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
