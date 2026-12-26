// @ts-check
/**
 * The search (ADR-0020, ADR-0027): everything published, grouped and
 * filtered, with what a line cannot say beside it. It is useful from its
 * first frame: the pages of the site come from the menu that is already in
 * the document, and are searched like everything else until the index is here.
 *
 * The index is asked for again on every open, and what an earlier open knew is
 * not used before the server has confirmed it (ADR-0008 R3): a record
 * withdrawn while the page stays open is not offered once more. An index that
 * did not change comes back without its body, so this costs one short answer.
 * If it cannot be read, the pages stay, and the search says so and offers to
 * try again.
 *
 * The last pages a visitor read are kept in their own browser and nowhere
 * else, to be offered when the search opens empty.
 */
import { all, find, on } from './core.js'
import { pieces, rank, suggest, why, wordsOf } from './search.js'

/** @typedef {import('./search.js').Entry} Entry */
/** @typedef {{ entries: Entry[], groups: { key: string, label: string }[], meanings: [string, string][], suggestions: string[] }} Index */

const RECENT = 'princehq.recent'
const RECENT_LIMIT = 5
const PER_GROUP = 5
/** An index confirmed this lately, by a hand on its way to the button, is not asked for again. */
const FRESH = 1_500

/** @returns {{ title: string, url: string }[]} */
function recent() {
  try {
    const value = JSON.parse(localStorage.getItem(RECENT) ?? '[]')
    return Array.isArray(value) ? value.filter((item) => typeof item?.title === 'string' && typeof item?.url === 'string' && /^\/(?!\/)/.test(item.url)) : []
  } catch {
    return []
  }
}

/** Notes this page as read, on this device. The homepage, the search, a preview and pages that do not exist are left out. */
export function remember() {
  const title = document.querySelector('main h1')?.textContent?.trim()
  const { pathname } = window.location
  if (!title || pathname === '/' || pathname.startsWith('/search') || !document.querySelector('main')?.dataset.place || document.querySelector('[data-preview-bar]')) return
  try {
    const next = [{ title, url: pathname }, ...recent().filter((item) => item.url !== pathname)].slice(0, RECENT_LIMIT + 1)
    localStorage.setItem(RECENT, JSON.stringify(next))
  } catch {
    // Storage may be full or forbidden: the search works without it.
  }
}

/** Forgets the pages that are no longer published. @param {Set<string>} published */
function keepOnly(published) {
  try {
    const kept = recent()
    const still = kept.filter((item) => published.has(item.url))
    if (still.length < kept.length) localStorage.setItem(RECENT, JSON.stringify(still))
  } catch {
    // Storage may be forbidden: there is nothing to forget.
  }
}

/** Whether there is more to say about an entry than its line does. @param {Entry | null} entry */
const tells = (entry) => Boolean(entry && (entry.figure || entry.facts?.length || entry.links?.length || entry.check))

const text = (/** @type {unknown} */ value) => (typeof value === 'string' && value !== '' ? value : null)

const arrayOf = (/** @type {unknown} */ value) => (Array.isArray(value) ? value : [])

/** The one address that may lead elsewhere: an issuer's own page. @param {unknown} value */
function readCheck(value) {
  const check = /** @type {Record<string, unknown>} */ (value && typeof value === 'object' ? value : {})
  const [title, url] = [text(check.title), text(check.url)]
  return title && url && /^https:\/\//.test(url) ? { title, url } : null
}

/** The pages of the site, from the menu in this document. @returns {Entry[]} */
function pagesHere() {
  const seen = new Set()
  return find('[data-menu-modal] nav a[href^="/"]', HTMLAnchorElement).flatMap((link) => {
    const url = link.getAttribute('href') ?? ''
    const title = (link.querySelector('span') ?? link).textContent?.trim() ?? ''
    if (!title || url === '/search' || seen.has(url)) return []
    seen.add(url)
    return [{ title, group: 'pages', url, summary: link.querySelector('small')?.textContent?.trim() || null }]
  })
}

/** @param {unknown} data @returns {Index} */
function readIndex(data) {
  const raw = /** @type {Record<string, unknown>} */ (data && typeof data === 'object' ? data : {})
  if (!Array.isArray(raw.entries)) throw new Error('index')
  const entries = raw.entries.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const entry = /** @type {Record<string, unknown>} */ (item)
    const [title, group, url] = [text(entry.title), text(entry.group), text(entry.url)]
    // Internal pages only: a path, or a place on this page; never another origin.
    if (!title || !group || !url || !/^(\/(?!\/)|#[a-z-]+$)/.test(url)) return []
    return [{ title, group, url, note: text(entry.note), summary: text(entry.summary), terms: text(entry.terms), figure: text(entry.figure), facts: arrayOf(entry.facts), links: arrayOf(entry.links), check: readCheck(entry.check) }]
  })
  return { entries, groups: arrayOf(raw.groups), meanings: arrayOf(raw.meanings), suggestions: arrayOf(raw.suggestions).map(String) }
}

/**
 * @param {string} tag
 * @param {Record<string, string>} [data]
 * @param {(Node | string)[]} [children]
 */
function make(tag, data = {}, children = []) {
  const element = document.createElement(tag)
  for (const [key, value] of Object.entries(data)) element.dataset[key] = value
  element.append(...children)
  return element
}

/** One small drawing per kind of result, on a 16 by 16 sheet. */
const GLYPHS = /** @type {Record<string, string>} */ ({
  actions: 'M3 8h9M8.5 4.5L12 8l-3.5 3.5',
  projects: 'M2.5 5.5L8 2.5l5.5 3v5L8 13.5l-5.5-3zM2.5 5.5L8 8.5l5.5-3M8 8.5v5',
  research: 'M2.5 13.5h11M4 13C6.5 13 6.5 4 8 4s1.5 9 4 9',
  experience: 'M2.5 5h6M5 8h8.5M2.5 11h7',
  education: 'M2 6l6-2.5L14 6 8 8.5zM4.5 7.3V11c2 1.5 5 1.5 7 0V7.3',
  skills: 'M4 4.5a1.5 1.5 0 100-.01M12 6a1.5 1.5 0 100-.01M6.5 12.5a1.5 1.5 0 100-.01M5.5 5l5 .8M5 6l1.5 5M8 12l3.5-4.7',
  credentials: 'M4 2.5h8v7H4zM6 5h4M6 7h2.5M6.5 9.5V13.5L8 12.3l1.5 1.2V9.5',
  writing: 'M3 4h10M3 7h10M3 10h6',
  decisions: 'M8 2.5v3M8 5.5L4 9v4M8 5.5L12 9v4',
  pages: 'M4 2.5h5l3 3v8H4zM9 2.5v3h3',
})

/** @param {string} group */
function glyph(group) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', GLYPHS[group] ?? GLYPHS.pages)
  svg.append(path)
  return svg
}

/** @param {string} value @param {string[]} words */
const marked = (value, words) => pieces(value, words).map((piece) => (piece.hit ? make('mark', {}, [piece.text]) : piece.text))

export function palette() {
  const dialog = document.querySelector('dialog[data-palette]')
  if (!(dialog instanceof HTMLDialogElement)) return
  /** @template {HTMLElement} T @param {string} name @param {new (...args: any[]) => T} type */
  const part = (name, type) => {
    const element = dialog.querySelector(`[data-palette-${name}]`)
    if (!(element instanceof type)) throw new Error(`palette: ${name}`)
    return element
  }
  const input = part('input', HTMLInputElement)
  const results = part('results', HTMLElement)
  const empty = part('empty', HTMLElement)
  const preview = part('preview', HTMLElement)
  const filters = part('filters', HTMLElement)
  const status = part('status', HTMLElement)
  const again = part('again', HTMLButtonElement)
  const fallback = part('fallback', HTMLAnchorElement)
  const closer = part('close', HTMLButtonElement)
  const chips = [...filters.querySelectorAll('button')]

  /** @type {Index | null} */
  let index = null
  /** @type {Promise<void> | null} */
  let loading = null
  let failed = false
  /** @type {HTMLElement | null} */
  let opener = null
  /** An entry, or the line that shows the rest of its group. @type {{ link: HTMLAnchorElement, entry: Entry | null }[]} */
  let options = []
  let active = -1
  let filter = ''
  let readAt = Number.NEGATIVE_INFINITY
  const here = pagesHere()

  const load = () =>
    (loading ??= fetch('/search-index.json', { cache: 'no-cache', headers: { accept: 'application/json' } })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status))
        return response.json()
      })
      .then((data) => {
        index = readIndex(data)
        keepOnly(new Set(index.entries.map((entry) => entry.url)))
        failed = false
        readAt = performance.now()
      })
      .catch(() => {
        // Never keep showing an index that could no longer be checked.
        index = null
        failed = true
        readAt = Number.NEGATIVE_INFINITY
      })
      .finally(() => {
        loading = null
        if (dialog.open) render()
      }))

  /** The groups by name, from the filters the server wrote. @param {string} group */
  const labelOf = (group) => chips.find((chip) => chip.dataset.filter === group)?.textContent?.trim() ?? group

  /** @param {string} label @param {{ title: string, url: string }[]} items */
  const onward = (label, items) => {
    const rows = items
      .filter((item) => text(item?.title) && /^\/(?!\/)/.test(item?.url ?? ''))
      .map((item) => {
        const link = document.createElement('a')
        link.href = item.url
        link.textContent = item.title
        return make('li', {}, [link])
      })
    return rows.length > 0 ? [make('p', { previewLabel: '' }, [label]), make('ul', {}, rows)] : []
  }

  /** What the line does not say: a drawing, facts, and where to go on. @param {Entry | null} entry */
  const show = (entry) => {
    // Before the index is here, or when none of the results has more to say, there is nothing to add to a line.
    preview.hidden = !entry || !index || input.value.trim() === '' || !options.some((option) => tells(option.entry))
    if (!entry || preview.hidden) return
    /** @type {Node[]} */
    const nodes = []
    if (entry.figure && /^[a-z-]+$/.test(entry.figure)) {
      const image = document.createElement('img')
      image.src = `/figures/${entry.figure}.svg`
      image.alt = ''
      image.width = 320
      image.height = 200
      nodes.push(image)
    }
    const rows = (entry.facts ?? []).flatMap(([name, value]) => (text(name) && text(value) ? [make('div', {}, [make('dt', {}, [name]), make('dd', {}, [value])])] : []))
    if (rows.length > 0) nodes.push(make('dl', {}, rows))
    for (const group of entry.links ?? []) nodes.push(...onward(group.label, arrayOf(group.items)))
    if (entry.check) {
      const link = document.createElement('a')
      link.href = entry.check.url
      link.rel = 'noopener noreferrer'
      link.dataset.check = ''
      link.textContent = entry.check.title
      nodes.push(link)
    }
    // Beside results that say more, one that does not keeps its place with its own sentence.
    if (nodes.length === 0 && entry.summary) nodes.push(make('p', {}, [entry.summary]))
    preview.replaceChildren(...nodes)
    preview.scrollTop = 0
  }

  /** @param {number} next */
  const select = (next) => {
    options[active]?.link.setAttribute('aria-selected', 'false')
    active = next
    const option = options[active]
    if (option) {
      option.link.setAttribute('aria-selected', 'true')
      input.setAttribute('aria-activedescendant', option.link.id)
      option.link.scrollIntoView({ block: 'nearest' })
    } else {
      input.removeAttribute('aria-activedescendant')
    }
    show(option?.entry ?? null)
  }

  /** @param {{ label: string, note?: string, entries: Entry[], more?: { count: number, group: string } }[]} groups @param {string[]} words */
  const list = (groups, words) => {
    options = []
    const nodes = groups.map((group, at) => {
      const labelId = `palette-group-${at}`
      const label = make('div', { groupLabel: '' }, [group.label])
      label.id = labelId
      const box = make('div', { group: '' }, [label])
      box.setAttribute('role', 'group')
      box.setAttribute('aria-labelledby', labelId)
      for (const entry of group.entries) {
        const link = document.createElement('a')
        link.id = `palette-option-${options.length}`
        link.href = entry.url
        link.tabIndex = -1
        link.setAttribute('role', 'option')
        link.setAttribute('aria-selected', 'false')
        link.dataset.option = ''
        const lines = make('span', { optionLines: '' }, [make('span', { optionTitle: '' }, marked(entry.title, words))])
        if (entry.summary) lines.append(make('span', { optionSummary: '' }, marked(entry.summary, words)))
        link.append(glyph(entry.group), lines)
        const reason = words.length > 0 ? why(entry, words) : null
        if (reason) link.append(make('span', { optionNote: '' }, ['mentions ', make('mark', {}, [reason])]))
        else if (entry.note) link.append(make('span', { optionNote: '' }, [entry.note]))
        options.push({ link, entry })
        box.append(link)
      }
      if (group.more) {
        // The last option of a group shows the rest of it.
        const { count, group: key } = group.more
        const more = document.createElement('a')
        more.id = `palette-option-${options.length}`
        more.href = `/search?q=${encodeURIComponent(input.value.trim())}&in=${key}`
        more.tabIndex = -1
        more.setAttribute('role', 'option')
        more.setAttribute('aria-selected', 'false')
        more.dataset.option = ''
        more.dataset.more = key
        more.textContent = `${count} more in ${group.label}`
        options.push({ link: more, entry: null })
        box.append(more)
      }
      return box
    })
    results.replaceChildren(...nodes)
    results.hidden = options.length === 0
    results.scrollTop = 0
    input.setAttribute('aria-expanded', String(options.length > 0))
  }

  /** @param {string} label @param {string[]} words */
  const tries = (label, words) =>
    make('p', { tries: '' }, [
      make('span', {}, [label]),
      ...words.map((word) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.try = word
        button.textContent = word
        return button
      }),
    ])

  /** Nothing typed: where to go, what was read last, what to try. Useful before the index is here. */
  const welcome = () => {
    const path = window.location.pathname
    const seen = recent().filter((item) => item.url !== path).slice(0, RECENT_LIMIT - 1)
    const byUrl = new Map((index?.entries ?? []).map((entry) => [entry.url, entry]))
    // Once the index is here, only pages that are still published are offered again.
    const read = seen.flatMap((item) => (index ? (byUrl.get(item.url) ?? []) : [{ title: item.title, group: 'pages', url: item.url }]))
    list(
      [
        { label: 'Go to', entries: here.filter((entry) => entry.url !== path) },
        { label: 'Read last, on this device', entries: read },
        { label: labelOf('actions'), entries: (index?.entries ?? []).filter((entry) => entry.group === 'actions').slice(0, read.length > 2 ? 4 : 6) },
      ].filter((group) => group.entries.length > 0),
      [],
    )
    const suggestions = index?.suggestions ?? []
    empty.replaceChildren(...(suggestions.length > 0 ? [tries('Try', suggestions)] : []))
    empty.hidden = suggestions.length === 0
  }

  /** Where results will be, while the index is on its way. */
  const waiting = () => {
    const rows = [0, 1, 2].map(() => make('span', { waiting: '' }))
    results.append(make('div', { group: '' }, rows))
    results.hidden = false
  }

  const render = () => {
    const query = input.value.trim()
    fallback.href = query ? `/search?q=${encodeURIComponent(query)}${filter ? `&in=${filter}` : ''}` : '/search'
    const reading = loading !== null && !index
    dialog.toggleAttribute('data-reading', loading !== null)
    dialog.toggleAttribute('data-welcome', !query)
    again.hidden = !failed || loading !== null
    active = -1
    filters.hidden = query === '' || !index
    if (!query) {
      filter = ''
      welcome()
      status.textContent = failed && !loading ? 'Only the pages of the menu are here: the rest could not be read.' : ''
      select(options.length > 0 ? 0 : -1)
      return
    }
    const words = wordsOf(query)
    const known = index ?? { entries: here, groups: [], meanings: [], suggestions: [] }
    const { hits, partial } = rank(known.entries, query, known.meanings)
    /** @type {Map<string, Entry[]>} */
    const byGroup = new Map()
    for (const { entry } of hits) byGroup.set(entry.group, [...(byGroup.get(entry.group) ?? []), entry])
    for (const chip of chips) {
      const key = chip.dataset.filter ?? ''
      const size = key ? (byGroup.get(key)?.length ?? 0) : hits.length
      chip.hidden = key !== '' && size === 0 && key !== filter
      chip.setAttribute('aria-pressed', String(key === filter))
      chip.dataset.count = String(size)
    }
    const shown = [...byGroup].filter(([key]) => !filter || key === filter)
    const meant = known.meanings.filter(([said]) => words.includes(said.toLowerCase())).flatMap(([, means]) => wordsOf(means))
    list(
      shown.map(([key, entries]) => {
        const all = filter !== '' || byGroup.size === 1
        const visible = all ? entries.slice(0, 40) : entries.slice(0, PER_GROUP)
        return { label: labelOf(key), entries: visible, ...(entries.length > visible.length && !all ? { more: { count: entries.length - visible.length, group: key } } : {}) }
      }),
      [...words, ...meant],
    )
    if (reading) {
      waiting()
      empty.hidden = true
      status.textContent = 'Reading everything published here…'
    } else if (options.length === 0) {
      const close = suggest(known.entries, query)
      empty.replaceChildren(
        make('p', { emptyTitle: '' }, [`Nothing here matches “${query}”.`]),
        ...(close.length > 0 ? [tries('Did you mean', close.map((entry) => entry.title))] : []),
        ...(known.suggestions.length > 0 ? [tries('Or try', known.suggestions.slice(0, 4))] : []),
      )
      empty.hidden = false
      status.textContent = failed ? 'Only the pages of the menu were searched: the rest could not be read.' : 'No results'
    } else {
      empty.hidden = true
      const total = shown.reduce((sum, [, entries]) => sum + entries.length, 0)
      status.textContent = `${total} result${total === 1 ? '' : 's'}${partial ? '. None has every word, so these have some of them' : ''}${failed ? '. Only the pages of the menu were searched: the rest could not be read.' : ''}`
    }
    select(options.length > 0 ? 0 : -1)
  }

  /** @param {HTMLElement | null} from */
  const open = (from) => {
    if (dialog.open) return
    opener = from ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    for (const menu of find('details[data-menu]', HTMLDetailsElement)) menu.open = false
    input.value = ''
    filter = ''
    if (performance.now() - readAt > FRESH) {
      index = null
      void load()
    }
    dialog.showModal()
    input.focus()
    render()
  }

  /** @param {number} step */
  const nextFilter = (step) => {
    const usable = chips.filter((chip) => !chip.hidden)
    const at = usable.findIndex((chip) => chip.dataset.filter === filter)
    filter = usable[(at + step + usable.length) % usable.length]?.dataset.filter ?? ''
    render()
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

  const typing = (/** @type {EventTarget | null} */ target) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))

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
      } else if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !dialog.open && !typing(event.target)) {
        event.preventDefault()
        open(null)
      }
    }),
    on(input, 'input', render),
    on(input, 'keydown', (event) => {
      if (!(event instanceof KeyboardEvent)) return
      if (event.altKey && (event.key === 'ArrowRight' || event.key === 'ArrowLeft') && !filters.hidden) {
        event.preventDefault()
        nextFilter(event.key === 'ArrowRight' ? 1 : -1)
      } else if (options.length > 0 && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        select((active + step + options.length) % options.length)
      } else if (event.key === 'Enter' && options[active]) {
        event.preventDefault()
        const { link } = options[active]
        if (link.dataset.more) {
          filter = link.dataset.more
          render()
          return
        }
        dialog.close()
        window.location.assign(link.href)
      }
    }),
    on(filters, 'click', (event) => {
      const chip = event.target instanceof Element ? event.target.closest('button') : null
      if (!chip) return
      filter = chip.dataset.filter ?? ''
      render()
      input.focus()
    }),
    on(empty, 'click', (event) => {
      const button = event.target instanceof Element ? event.target.closest('button') : null
      if (!button?.dataset.try) return
      input.value = button.dataset.try
      render()
      input.focus()
    }),
    on(results, 'click', (event) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link) return
      if (link.dataset.more) {
        event.preventDefault()
        filter = link.dataset.more
        render()
        input.focus()
      } else dialog.close()
    }),
    on(results, 'pointermove', (event) => {
      const link = event.target instanceof Element ? event.target.closest('[data-option]') : null
      const next = options.findIndex((option) => option.link === link)
      if (next >= 0 && next !== active) select(next)
    }),
    // A hand on its way to the button: the index can start now.
    ...openers.flatMap((element) =>
      ['pointerenter', 'focus'].map((event) =>
        on(element, event, () => {
          if (!loading && performance.now() - readAt > FRESH) void load()
        }),
      ),
    ),
    on(again, 'click', () => {
      void load()
      render()
      input.focus()
    }),
    on(preview, 'click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) dialog.close()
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
