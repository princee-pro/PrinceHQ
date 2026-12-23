// @ts-check
/**
 * The PrinceHQ enhancement layer (S1 section 3, DESIGN.md §5, ADR-0015).
 *
 * One first-party module, loaded as an external script (the CSP stays
 * script-src 'self'). No hydration, no library, no inline script. Every page
 * is complete server HTML; this file only adds behaviour to elements that
 * opt in with data- attributes, one controller per behaviour:
 *
 *   header      [data-header]          scrolled state after 24 px, progress line
 *   menus       details[data-menu]     Escape, outside click, focus return, one open at a time
 *   palette     dialog[data-palette]   Ctrl/Cmd+K, grouped results, arrows, Enter, Escape
 *   backToTop   [data-back-to-top]     shown after one viewport; focus to #main
 *   lightbox    a[data-lightbox]       opens its <dialog> instead of the image; focus returns (S2)
 *   learningMap [data-map]             lights an entry's path on hover and focus (S3)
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

/** @typedef {() => void} Cleanup */
/** @typedef {{ title: string, kind: string, url: string, summary: string | null }} Entry */

const root = document.documentElement
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const finePointer = matchMedia('(pointer: fine)')

/** @param {string} effect */
function effectOn(effect) {
  if (reducedMotion.matches || root.dataset.motion === 'off') return false
  return (root.dataset.effects ?? '').split(/\s+/).includes(effect)
}

/**
 * @param {EventTarget} target
 * @param {string} type
 * @param {(event: Event) => void} handler
 * @param {AddEventListenerOptions} [options]
 * @returns {Cleanup}
 */
function on(target, type, handler, options) {
  target.addEventListener(type, handler, options)
  return () => target.removeEventListener(type, handler, options)
}

/**
 * Runs `work` at most once per animation frame.
 * @param {() => void} work
 */
function perFrame(work) {
  let frame = 0
  return {
    schedule() {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0
          work()
        })
      }
    },
    cancel() {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    },
  }
}

/** @param {(Cleanup | undefined)[]} cleanups @returns {Cleanup} */
function all(cleanups) {
  return () => {
    for (const cleanup of cleanups) cleanup?.()
  }
}

/**
 * @template {Element} T
 * @param {string} selector
 * @param {new (...args: any[]) => T} type
 * @returns {T[]}
 */
function find(selector, type) {
  /** @type {T[]} */
  const found = []
  for (const element of document.querySelectorAll(selector)) if (element instanceof type) found.push(element)
  return found
}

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
// palette: the search dialog. The index is fetched again on every open
// (ADR-0008 R3), so a record withdrawn while the page stays open leaves the
// results at the next open. One request at a time; the last results stay
// visible while the next index loads. If a fetch fails, the old index is
// dropped, the palette says so, and its form and link still reach /ask.

/** @param {unknown} data @returns {Entry[]} */
function readIndex(data) {
  const entries = data && typeof data === 'object' && 'entries' in data ? data.entries : null
  if (!Array.isArray(entries)) throw new Error('index')
  return entries.flatMap((raw) => {
    if (!raw || typeof raw !== 'object') return []
    const { title, kind, url, summary } = /** @type {Record<string, unknown>} */ (raw)
    // Internal pages only: a path, never another origin.
    if (typeof title !== 'string' || typeof kind !== 'string' || typeof url !== 'string') return []
    if (!url.startsWith('/') || url.startsWith('//')) return []
    return [{ title, kind, url, summary: typeof summary === 'string' ? summary : null }]
  })
}

/** @param {Entry[]} entries @param {string} query @returns {Entry[]} */
function search(entries, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return entries.filter((entry) => entry.kind === 'Page')
  /** @type {{ entry: Entry, score: number, order: number }[]} */
  const scored = []
  entries.forEach((entry, order) => {
    const title = entry.title.toLowerCase()
    const rest = `${entry.kind} ${entry.summary ?? ''}`.toLowerCase()
    let score = 0
    for (const word of words) {
      if (title.startsWith(word)) score += 4
      else if (title.includes(word)) score += 3
      else if (rest.includes(word)) score += 1
      else return
    }
    scored.push({ entry, score, order })
  })
  return scored
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 30)
    .map((item) => item.entry)
}

function palette() {
  const dialog = document.querySelector('dialog[data-palette]')
  const input = dialog?.querySelector('[data-palette-input]')
  const results = dialog?.querySelector('[data-palette-results]')
  const status = dialog?.querySelector('[data-palette-status]')
  const fallback = dialog?.querySelector('[data-palette-fallback]')
  const closer = dialog?.querySelector('[data-palette-close]')
  if (
    !(dialog instanceof HTMLDialogElement) ||
    !(input instanceof HTMLInputElement) ||
    !(results instanceof HTMLElement) ||
    !(status instanceof HTMLElement) ||
    !(fallback instanceof HTMLAnchorElement) ||
    !(closer instanceof HTMLButtonElement)
  ) {
    return
  }

  /** @type {Entry[] | null} */
  let index = null
  /** @type {Promise<void> | null} */
  let loading = null
  let failed = false
  /** @type {HTMLElement | null} */
  let opener = null
  /** @type {HTMLAnchorElement[]} */
  let options = []
  let active = -1

  const load = () =>
    (loading ??= fetch('/search-index.json', { cache: 'no-store', headers: { accept: 'application/json' } })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status))
        return response.json()
      })
      .then((data) => {
        index = readIndex(data)
        failed = false
      })
      .catch(() => {
        // Never keep showing an index that could no longer be checked.
        index = null
        failed = true
      })
      .finally(() => {
        loading = null
      }))

  /** @param {number} next */
  const select = (next) => {
    options[active]?.setAttribute('aria-selected', 'false')
    active = next
    const option = options[active]
    if (option) {
      option.setAttribute('aria-selected', 'true')
      input.setAttribute('aria-activedescendant', option.id)
      option.scrollIntoView({ block: 'nearest' })
    } else {
      input.removeAttribute('aria-activedescendant')
    }
  }

  const render = () => {
    const query = input.value.trim()
    fallback.href = query ? `/ask?q=${encodeURIComponent(query)}` : '/ask'
    if (!index) {
      results.hidden = true
      results.replaceChildren()
      options = []
      active = -1
      select(-1)
      input.setAttribute('aria-expanded', 'false')
      status.textContent = failed ? 'Quick search is unavailable. Search everything instead.' : 'Loading the index…'
      return
    }
    const matches = search(index, query)
    /** @type {Map<string, Entry[]>} */
    const groups = new Map()
    for (const entry of matches) groups.set(entry.kind, [...(groups.get(entry.kind) ?? []), entry])
    options = []
    const nodes = [...groups].map(([kind, entries], groupIndex) => {
      const group = document.createElement('div')
      const label = document.createElement('div')
      const labelId = `palette-group-${groupIndex}`
      group.setAttribute('role', 'group')
      group.setAttribute('aria-labelledby', labelId)
      group.dataset.group = ''
      label.id = labelId
      label.dataset.groupLabel = ''
      label.textContent = kind
      group.append(label)
      for (const entry of entries) {
        const option = document.createElement('a')
        option.id = `palette-option-${options.length}`
        option.href = entry.url
        option.tabIndex = -1
        option.setAttribute('role', 'option')
        option.setAttribute('aria-selected', 'false')
        option.dataset.option = ''
        const title = document.createElement('span')
        title.dataset.optionTitle = ''
        title.textContent = entry.title
        option.append(title)
        if (entry.summary) {
          const summary = document.createElement('span')
          summary.dataset.optionSummary = ''
          summary.textContent = entry.summary
          option.append(summary)
        }
        options.push(option)
        group.append(option)
      }
      return group
    })
    results.replaceChildren(...nodes)
    results.hidden = options.length === 0
    input.setAttribute('aria-expanded', String(options.length > 0))
    status.textContent =
      options.length === 0
        ? `No quick results for “${query}”. Search everything for more.`
        : `${options.length} result${options.length === 1 ? '' : 's'}`
    active = -1
    select(options.length > 0 ? 0 : -1)
  }

  /** @param {HTMLElement | null} from */
  const open = (from) => {
    if (dialog.open) return
    opener = from ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    for (const menu of find('details[data-menu]', HTMLDetailsElement)) menu.open = false
    input.value = ''
    dialog.showModal()
    input.focus()
    render()
    void load().then(() => {
      if (dialog.open) render()
    })
  }

  const openers = find('[data-palette-open]', HTMLElement)
  for (const element of openers) {
    element.setAttribute('role', 'button')
    element.setAttribute('aria-haspopup', 'dialog')
    // The shortcut exists only once this layer runs, so only now is it announced.
    element.setAttribute('aria-keyshortcuts', 'Control+K Meta+K')
  }
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
  for (const hint of find('[data-shortcut]', HTMLElement)) hint.textContent = shortcut

  return all([
    ...openers.map((element) =>
      on(element, 'click', (event) => {
        event.preventDefault()
        open(element)
      }),
    ),
    ...openers.map((element) =>
      on(element, 'keydown', (event) => {
        if (event instanceof KeyboardEvent && event.key === ' ') {
          event.preventDefault()
          open(element)
        }
      }),
    ),
    on(document, 'keydown', (event) => {
      if (!(event instanceof KeyboardEvent) || event.isComposing) return
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (dialog.open) dialog.close()
        else open(null)
      }
    }),
    on(input, 'input', render),
    on(input, 'keydown', (event) => {
      if (!(event instanceof KeyboardEvent) || options.length === 0) return
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        select((active + step + options.length) % options.length)
      } else if (event.key === 'Enter' && options[active]) {
        event.preventDefault()
        window.location.assign(options[active].href)
      }
    }),
    on(results, 'pointermove', (event) => {
      const option = event.target instanceof Element ? event.target.closest('[data-option]') : null
      const next = option instanceof HTMLAnchorElement ? options.indexOf(option) : -1
      if (next >= 0 && next !== active) select(next)
    }),
    on(closer, 'click', () => dialog.close()),
    // A click on the backdrop lands on the dialog element itself.
    on(dialog, 'click', (event) => {
      if (event.target === dialog) dialog.close()
    }),
    on(dialog, 'close', () => {
      const back = opener
      opener = null
      if (back?.isConnected) back.focus()
    }),
    () => {
      if (dialog.open) dialog.close()
      for (const element of openers) {
        element.removeAttribute('role')
        element.removeAttribute('aria-haspopup')
        element.removeAttribute('aria-keyshortcuts')
      }
    },
  ])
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
// learningMap (S3): the entry under the pointer or focus lights every entry
// and line on its path; the rest steps back. The entries are plain links.

function learningMap() {
  const cleanups = []
  for (const map of find('[data-map]', HTMLElement)) {
    const nodes = [...map.querySelectorAll('[data-map-node]')]
    const lines = [...map.querySelectorAll('[data-map-line]')]
    /** @param {Element | null} node */
    const light = (node) => {
      const self = node?.getAttribute('data-map-node') ?? null
      map.toggleAttribute('data-map-active', self !== null)
      const path = new Set(self === null ? [] : [self, ...(node?.getAttribute('data-map-links') ?? '').split(' ')])
      for (const other of nodes) {
        const id = other.getAttribute('data-map-node') ?? ''
        if (path.has(id)) other.setAttribute('data-lit', id === self ? 'self' : '')
        else other.removeAttribute('data-lit')
      }
      for (const line of lines) {
        line.toggleAttribute('data-lit', (line.getAttribute('data-map-line') ?? '').split(' ').every((id) => path.has(id)))
      }
    }
    /** @param {EventTarget | null} target */
    const nodeOf = (target) => (target instanceof Element ? target.closest('[data-map-node]') : null)
    const focused = () => (document.activeElement && map.contains(document.activeElement) ? nodeOf(document.activeElement) : null)
    cleanups.push(
      on(map, 'pointerover', (event) => {
        const node = nodeOf(event.target)
        if (node) light(node)
      }),
      on(map, 'pointerleave', () => light(focused())),
      on(map, 'focusin', (event) => light(nodeOf(event.target))),
      on(map, 'focusout', (event) => {
        if (!nodeOf(/** @type {FocusEvent} */ (event).relatedTarget)) light(null)
      }),
      () => light(null),
    )
  }
  return all(cleanups)
}

// ---------------------------------------------------------------------------
// Start, and start again when the motion or pointer preferences change.

/** @type {Record<string, () => Cleanup | undefined>} */
const CONTROLLERS = { header, menus, palette, backToTop, lightbox, learningMap, reveal, magnetic, spotlight, tilt, cursor, drift }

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
