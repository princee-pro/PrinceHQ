'use client'

import { useAllFormFields, useDocumentInfo, useForm, useFormModified } from '@payloadcms/ui'
import { reduceFieldsToValues } from 'payload/shared'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

import { partName } from '@/content/parts'

import { Icon } from './Icon'
import { CHANGED, KeepTemplate, PartPicker, useParts } from './Parts'

// The real page beside its form (ADR-0034). Every pause keeps the draft and
// shows it: the same page as the Preview button opens, in a frame that only
// this address may use. A click on a part of the page opens that part in the
// form, and the part being edited is marked on the page.
//
// It never publishes. What it saves is a draft, exactly like "Save Draft".

const WIDTHS = { phone: 390, tablet: 820, computer: 1360 } as const
type Width = keyof typeof WIDTHS
const NAMES: Record<Width, string> = { phone: 'Phone', tablet: 'Tablet', computer: 'Computer' }
const PAUSE = 1_100
const MEMORY = 'phq-beside'
const [LEAST, MOST] = [28, 72]

type Memory = { open: boolean; share: number; width: Width }
const FIRST: Memory = { open: false, share: 48, width: 'computer' }

function remembered(): Memory {
  try {
    const kept = JSON.parse(localStorage.getItem(MEMORY) ?? '{}') as Partial<Memory>
    return { open: kept.open === true, share: Math.min(MOST, Math.max(LEAST, Number(kept.share) || FIRST.share)), width: kept.width && kept.width in WIDTHS ? kept.width : FIRST.width }
  } catch {
    return FIRST
  }
}
function remember(memory: Memory): void {
  opened = memory
  try {
    localStorage.setItem(MEMORY, JSON.stringify(memory))
  } catch {
    // A browser without storage: it opens closed next time.
  }
}

const never = () => () => {}
let opened: Memory | null = null
/** What was remembered when a form opened; every form after it starts from what was chosen last. */
const first = (): Memory => (opened ??= remembered())

/** The form without what a save itself changes. */
const written = (fields: Parameters<typeof reduceFieldsToValues>[0]): string => {
  const values = reduceFieldsToValues(fields, true) as Record<string, unknown>
  delete values.updatedAt
  delete values._status
  return JSON.stringify(values)
}

const PART = '[id^="exhibit-"]:not([id$="-title"])'
/** "exhibit-3" on the page is the third part in the form (src/server/public-data/blocks.ts). */
const partOf = (element: Element | null): number | null => {
  const match = /^exhibit-(\d+)$/.exec(element?.closest(PART)?.id ?? '')
  return match ? Number(match[1]) - 1 : null
}
const rowOf = (part: number) => document.getElementById(`blocks-row-${part}`)

const MARK = 'data-being-edited'
const FRAME_STYLE = `
  [data-preview-bar] { display: none !important }
  ${PART} { cursor: pointer; outline: 1px solid transparent; outline-offset: 14px; transition: outline-color .16s }
  ${PART}:hover { outline-color: rgb(201 164 106 / .5) }
  [${MARK}] { outline: 2px solid #c9a46a }
`

/** The page's own policy allows no inline style, but a sheet made by a script of this address. */
function dress(page: Document): void {
  const sheet = new (page.defaultView as Window & typeof globalThis).CSSStyleSheet()
  sheet.replaceSync(FRAME_STYLE)
  page.adoptedStyleSheets.push(sheet)
}

/** What can be done with the part he chose on the page: move it, copy it, keep it, take it away, or put another one after it. */
function PartTools({ part, onPart }: { part: number | null; onPart: (part: number | null) => void }) {
  const { allowed, rows, parts, insert, move, duplicate, remove } = useParts()
  const [open, setOpen] = useState<'choose' | 'keep' | null>(null)
  const [said, setSaid] = useState('')
  if (allowed.length === 0) return null
  const row = part === null ? undefined : rows[part]
  const at = row ? (part as number) : rows.length - 1
  const name = row ? (row.heading ?? partName(row.kind)) : null
  const tool = (label: string, icon: 'up' | 'down' | 'copy' | 'keep' | 'bin', off: boolean, act: () => void) => (
    <button type="button" disabled={off} aria-label={`${label}: ${name}`} title={label} onClick={act}>
      <Icon name={icon} size={17} />
    </button>
  )
  return (
    <div className="phq-beside__part" role="toolbar" aria-label="The part you chose">
      <p>
        {row ? (
          <>
            <b>{name}</b> <span>{`${at + 1} of ${rows.length}`}</span>
          </>
        ) : rows.length === 0 ? (
          'This page has no parts yet.'
        ) : (
          'Click a part of the page to change it, or to move it.'
        )}
      </p>
      <span className="phq-visually-hidden" role="status">
        {said}
      </span>
      {row ? (
        <span>
          {tool('Move up', 'up', at === 0, () => {
            move(at, at - 1)
            onPart(at - 1)
            setSaid(`${name} is now number ${at}.`)
          })}
          {tool('Move down', 'down', at === rows.length - 1, () => {
            move(at, at + 1)
            onPart(at + 1)
            setSaid(`${name} is now number ${at + 2}.`)
          })}
          {tool('Duplicate', 'copy', false, () => {
            duplicate(at)
            onPart(at + 1)
            setSaid(`A copy of ${name} stands after it.`)
          })}
          {tool('Keep as a template', 'keep', false, () => setOpen('keep'))}
          {tool('Take away', 'bin', false, () => {
            remove(at)
            onPart(null)
            setSaid(`${name} is taken away. Undo brings it back.`)
          })}
        </span>
      ) : null}
      <button type="button" className="phq-beside__add" onClick={() => setOpen('choose')}>
        <Icon name="plus" size={14} />
        {row ? 'Add after it' : 'Add'}
      </button>
      {open === 'choose' ? (
        <PartPicker
          allowed={allowed}
          onClose={() => setOpen(null)}
          onChoose={(chosen, what) => {
            setOpen(null)
            void insert(chosen, at + 1).then(() => {
              onPart(at + 1)
              setSaid(`${what} is added.`)
              void openPart(at + 1)
            })
          }}
        />
      ) : null}
      {open === 'keep' && row ? <KeepTemplate parts={parts().slice(at, at + 1)} suggested={row.heading ?? ''} onDone={() => setOpen(null)} /> : null}
    </div>
  )
}

type Says = 'opening' | 'ready' | 'waiting' | 'keeping' | 'kept' | 'failed'
const SAYS: Record<Says, string> = {
  opening: 'Opening the page…',
  ready: 'Your draft. Visitors do not see it.',
  waiting: 'Kept as soon as you pause.',
  keeping: 'Keeping your draft…',
  kept: 'Draft kept. Visitors do not see it.',
  failed: 'Your draft could not be kept. Try “Save Draft”, or log in again.',
}

function Panel({ query, action, method, memory, change }: { query: string; action: string; method: 'PATCH' | 'POST'; memory: Memory; change: (next: Partial<Memory>) => void }) {
  const { submit } = useForm()
  const [fields] = useAllFormFields()
  const modified = useFormModified()
  const { lastUpdateTime, unpublishedVersionCount, setUnpublishedVersionCount } = useDocumentInfo()
  const [says, setSays] = useState<Says>('opening')
  const [room, setRoom] = useState(0)
  /** Two frames: the next page loads behind the one that is shown, so nothing flickers. */
  const [shown, setShown] = useState(0)
  const frames = useRef<(HTMLIFrameElement | null)[]>([null, null])
  const holder = useRef<HTMLDivElement>(null)
  const place = useRef({ x: 0, y: 0 })
  const editing = useRef<number | null>(null)
  /** The part the tools below the bar work on. */
  const [part, setPart] = useState<number | null>(null)
  const [asked, setAsked] = useState(0)
  const before = useRef<string | null>(null)
  const running = useRef(false)
  const address = `/api/preview?${query}`

  const mark = useCallback((page: Document | null | undefined, part: number | null, move: boolean) => {
    if (!page) return
    for (const old of page.querySelectorAll(`[${MARK}]`)) old.removeAttribute(MARK)
    const element = part === null ? null : page.getElementById(`exhibit-${part + 1}`)
    element?.setAttribute(MARK, '')
    if (element && move) element.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [])

  const load = useCallback(() => {
    const next = frames.current[1 - shown]
    const now = frames.current[shown]?.contentWindow
    try {
      if (now) place.current = { x: now.scrollX, y: now.scrollY }
    } catch {
      // The frame left this address: it starts from the top.
    }
    if (next) next.src = `${address}&at=${Date.now()}`
  }, [address, shown])

  /** A frame has its page: dress it, put it where the last one was, show it. */
  const arrived = (index: number) => {
    const page = frames.current[index]?.contentDocument
    if (!page?.body || page.location.href === 'about:blank') return
    dress(page)
    page.defaultView?.scrollTo({ left: place.current.x, top: place.current.y, behavior: 'instant' })
    mark(page, editing.current, false)
    page.addEventListener(
      'click',
      (event) => {
        const target = event.target as Element | null
        // Working an exhibit is not a wish to edit it, and links stay on this page.
        if (target?.closest('input, select, textarea, button, summary, [role="slider"]')) return
        const link = target?.closest('a')
        if (link && !link.getAttribute('href')?.startsWith('#')) event.preventDefault()
        const clicked = partOf(target)
        if (clicked !== null) {
          void openPart(clicked)
          editing.current = clicked
          setPart(clicked)
          mark(page, clicked, false)
        } else if (target?.closest('h1')) (document.getElementById('field-title') ?? document.getElementById('field-name'))?.focus()
      },
      true,
    )
    setShown(index)
    setSays((now) => (now === 'opening' ? 'ready' : now))
  }

  // The first page, and again after a save made by hand or a publication.
  const saved = useRef<unknown>(undefined)
  useEffect(() => {
    if (saved.current === lastUpdateTime && saved.current !== undefined) return
    saved.current = lastUpdateTime
    if (!running.current) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the record was saved
  }, [lastUpdateTime])

  // Every pause keeps the draft.
  const text = written(fields)
  const keep = useCallback(async () => {
    if (running.current) return false
    running.current = true
    setSays('keeping')
    const result = await submit({
      action,
      method,
      overrides: { _status: 'draft' },
      skipValidation: true,
      acceptValues: { overrideLocalChanges: false },
      // One sitting is one version.
      context: { getDocPermissions: false, incrementVersionCount: unpublishedVersionCount === 0 },
      disableFormWhileProcessing: false,
      disableSuccessStatus: true,
    }).catch(() => undefined)
    running.current = false
    const ok = result?.res?.ok === true
    setSays(ok ? 'kept' : 'failed')
    if (ok) {
      // Something waits now, so "Publish changes" has something to publish.
      setUnpublishedVersionCount((count) => Math.max(1, count))
      load()
    }
    return true
  }, [submit, action, method, load, unpublishedVersionCount, setUnpublishedVersionCount])

  useEffect(() => {
    if (before.current === null || !modified) {
      before.current = text
      return
    }
    if (before.current === text) return
    setSays((now) => (now === 'keeping' ? now : 'waiting'))
    let timer = 0
    const attempt = () => {
      const asked = text
      void keep().then((ran) => {
        if (ran) before.current = asked
        else timer = window.setTimeout(attempt, 300)
      })
    }
    timer = window.setTimeout(attempt, PAUSE)
    return () => window.clearTimeout(timer)
  }, [text, modified, keep, asked])

  // Undo and templates change the form as a whole: it is kept like something he wrote.
  useEffect(() => {
    const changed = () => {
      before.current = ''
      setAsked((now) => now + 1)
    }
    window.addEventListener(CHANGED, changed)
    return () => window.removeEventListener(CHANGED, changed)
  }, [])

  // The part of the form that has the focus is marked on the page.
  useEffect(() => {
    const follow = (event: FocusEvent) => {
      const row = (event.target as Element | null)?.closest?.('[id^="blocks-row-"]')
      const focused = row ? Number(/^blocks-row-(\d+)/.exec(row.id)?.[1]) : null
      if (focused === null || focused === editing.current) return
      editing.current = focused
      setPart(focused)
      mark(frames.current[shown]?.contentDocument, focused, true)
    }
    document.addEventListener('focusin', follow)
    return () => document.removeEventListener('focusin', follow)
  }, [mark, shown])

  useLayoutEffect(() => {
    const element = holder.current
    if (!element) return
    const watch = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width))
    watch.observe(element)
    return () => watch.disconnect()
  }, [])

  const wide = WIDTHS[memory.width]
  const scale = room > 0 ? Math.min(1, room / wide) : 1

  const drag = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    const move = (at: PointerEvent) => change({ share: Math.min(MOST, Math.max(LEAST, Math.round((1 - at.clientX / innerWidth) * 100))) })
    const handle = event.currentTarget
    const stop = () => {
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', stop)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', stop)
  }

  return (
    <section className="phq-beside" aria-label="The page">
      {/* A separator that moves is a control: it takes the focus and the arrow keys (WAI-ARIA, window splitter). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        className="phq-beside__edge"
        role="separator"
        aria-orientation="vertical"
        aria-label="Width of the page"
        aria-valuenow={memory.share}
        aria-valuemin={LEAST}
        aria-valuemax={MOST}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onPointerDown={drag}
        onKeyDown={(event) => {
          const step = { ArrowLeft: 4, ArrowRight: -4 }[event.key]
          if (!step) return
          event.preventDefault()
          change({ share: Math.min(MOST, Math.max(LEAST, memory.share + step)) })
        }}
      />
      <header className="phq-beside__bar">
        <p role="status" data-says={says}>
          {SAYS[says]}
        </p>
        <div className="phq-beside__widths" role="group" aria-label="Show it as on a">
          {(Object.keys(WIDTHS) as Width[]).map((width) => (
            <button key={width} type="button" aria-pressed={memory.width === width} onClick={() => change({ width })}>
              {NAMES[width]}
            </button>
          ))}
        </div>
        <button type="button" className="phq-beside__close" onClick={() => change({ open: false })} aria-label="Close the page">
          <Icon name="close" size={16} />
        </button>
      </header>
      <PartTools
        part={part}
        onPart={(next) => {
          editing.current = next
          setPart(next)
          mark(frames.current[shown]?.contentDocument, next, false)
        }}
      />
      <div className="phq-beside__room" ref={holder}>
        {[0, 1].map((index) => (
          <iframe
            key={index}
            ref={(element) => {
              frames.current[index] = element
            }}
            title={index === shown ? 'The page with your draft on it' : 'Loading the next version'}
            aria-hidden={index !== shown}
            tabIndex={index === shown ? 0 : -1}
            data-shown={index === shown ? '' : undefined}
            onLoad={() => arrived(index)}
            style={{ width: wide, height: `calc(100% / ${scale})`, transform: `scale(${scale})`, marginInlineStart: Math.max(0, (room - wide * scale) / 2) }}
          />
        ))}
      </div>
    </section>
  )
}

const pause = (ms: number) => new Promise((done) => window.setTimeout(done, ms))

/** The row of a part. Only the open tab of a form is drawn, so it may take a look at the others. */
async function findRow(part: number): Promise<HTMLElement | null> {
  if (rowOf(part)) return rowOf(part)
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('.collection-edit .tabs-field__tab-button, .global-edit .tabs-field__tab-button')]
  const open = tabs.find((tab) => tab.classList.contains('tabs-field__tab-button--active'))
  for (const tab of tabs) {
    if (tab === open) continue
    tab.click()
    for (let tries = 0; tries < 6; tries++) {
      await pause(40)
      if (rowOf(part)) return rowOf(part)
    }
  }
  open?.click()
  return null
}

/** Opens a part in the form: unfolds it, brings it into view and puts the cursor in its first field. */
async function openPart(part: number): Promise<void> {
  const row = await findRow(part)
  if (!row) return
  if (row.querySelector('.collapsible--collapsed')) row.querySelector<HTMLButtonElement>('.collapsible__toggle')?.click()
  row.scrollIntoView({ block: 'start', behavior: 'smooth' })
  await pause(260)
  row.querySelector<HTMLElement>('.collapsible__content :is(input:not([type="hidden"]), textarea, [contenteditable="true"])')?.focus({ preventScroll: true })
}

/** The switch in the bar of the form, and the panel it opens. */
export function Beside({ query, action, method }: { query: string; action: string; method: 'PATCH' | 'POST' }) {
  // The server does not know what this browser remembers: it draws the switch as closed.
  const inBrowser = useSyncExternalStore(never, () => true, () => false)
  const [chosen, setChosen] = useState<Memory | null>(null)
  const kept = useRef<Memory | null>(null)
  const memory = chosen ?? (inBrowser ? first() : FIRST)
  const change = useCallback((next: Partial<Memory>) => {
    const then = { ...(kept.current ?? first()), ...next }
    kept.current = then
    remember(then)
    setChosen(then)
  }, [])

  useEffect(() => {
    if (!memory.open) return
    const { body } = document
    body.dataset.beside = ''
    body.style.setProperty('--beside', `${memory.share}vw`)
    return () => {
      delete body.dataset.beside
      body.style.removeProperty('--beside')
    }
  }, [memory.open, memory.share])

  return (
    <>
      <button type="button" className="phq-button phq-button--quiet phq-view-on-site" aria-pressed={memory.open} onClick={() => change({ open: !memory.open })} title="The real page next to the form. It follows what you write. Only you see it.">
        {memory.open ? 'Close the page' : 'Edit beside the page'}
      </button>
      {memory.open ? createPortal(<Panel query={query} action={action} method={method} memory={memory} change={change} />, document.body) : null}
    </>
  )
}
