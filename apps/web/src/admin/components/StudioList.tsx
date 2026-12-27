'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'

import { fold } from '@/admin/find'
import type { SavedView } from '@/admin/many-fields'
import { dropViewAction, keepViewAction } from '@/admin/many-actions'
import type { StudioRow } from '@/admin/studio'
import { plural } from '@/content/format'

import { Icon } from './Icon'
import { Many } from './Many'

type Row = StudioRow & { edited: string }
type Props = { /** The workspace, for the lists he keeps. Null: these rows cannot be chosen. */ workspace: string | null; views: SavedView[]; rows: Row[]; kinds: { collection: string; label: string; count: number }[]; kind: string | null; tables: { collection: string; label: string; href: string }[]; empty: string }

const PAGE = 100
const STATES = [
  { key: 'all', label: 'Any state', test: () => true },
  { key: 'live', label: 'On the site', test: (row: Row) => row.visible },
  { key: 'waiting', label: 'Changes wait or draft', test: (row: Row) => row.state === 'changed' || row.state === 'draft' },
  { key: 'private', label: 'Private', test: (row: Row) => !row.visible },
] as const
const ORDERS = [
  { key: 'place', label: 'As they belong together' },
  { key: 'edited', label: 'Edited lately' },
  { key: 'title', label: 'By name' },
] as const

function State({ row }: { row: Row }) {
  if (row.state === null) return row.note === 'Not answered yet' ? <span className="phq-state" data-state="changed">Not answered</span> : null
  const shown = row.state === 'published' ? (row.visible ? 'published' : 'private') : row.state
  return (
    <span className="phq-state" data-state={shown}>
      {{ published: 'Live', private: 'Private', changed: 'Changes wait', draft: 'Draft' }[shown]}
    </span>
  )
}

/** The lists he keeps, and the way to keep this one. */
function Views({ views, now, chosen, onOpen }: { views: SavedView[]; now: Omit<SavedView, 'id' | 'name' | 'keys'>; chosen: string[]; onOpen: (view: SavedView) => void }) {
  const [own, setOwn] = useState(views)
  const [naming, setNaming] = useState<'filter' | 'selection' | null>(null)
  const [name, setName] = useState('')
  const [busy, begin] = useTransition()
  const field = useRef<HTMLInputElement>(null)
  // He pressed "Keep": the next thing he does is type its name.
  useEffect(() => {
    if (naming) field.current?.focus()
  }, [naming])
  const filtered = now.query.trim() !== '' || now.kind !== null || now.state !== 'all'
  const keep = () =>
    begin(async () => {
      const answer = await keepViewAction({ ...now, id: `${Date.now().toString(36)}`, name: name.trim(), keys: naming === 'selection' ? chosen : null })
      if (answer.ok) setOwn(answer.views.filter(({ workspace }) => workspace === now.workspace))
      setNaming(null)
      setName('')
    })
  const drop = (id: string) =>
    begin(async () => {
      const answer = await dropViewAction(id)
      if (answer.ok) setOwn(answer.views.filter(({ workspace }) => workspace === now.workspace))
    })
  if (own.length === 0 && !filtered && chosen.length === 0) return null
  return (
    <div className="phq-views">
      {own.map((view) => (
        <span key={view.id} className="phq-views__one">
          <button type="button" onClick={() => onOpen(view)}>
            {view.name}
            {view.keys ? <small> {view.keys.length}</small> : null}
          </button>
          <button type="button" disabled={busy} aria-label={`Forget the list ${view.name}`} onClick={() => drop(view.id)}>
            <Icon name="close" size={12} />
          </button>
        </span>
      ))}
      {naming ? (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (name.trim() !== '') keep()
          }}
        >
          <input type="text" ref={field} value={name} maxLength={60} aria-label={naming === 'filter' ? 'Name of this filter' : 'Name of this selection'} placeholder="Its name" onChange={(event) => setName(event.target.value)} />
          <button type="submit" className="phq-text-button" disabled={busy || name.trim() === ''}>
            Keep
          </button>
          <button type="button" className="phq-text-button" onClick={() => setNaming(null)}>
            Not now
          </button>
        </form>
      ) : (
        <>
          {filtered ? (
            <button type="button" className="phq-text-button" onClick={() => setNaming('filter')}>
              Keep this filter
            </button>
          ) : null}
          {chosen.length > 0 ? (
            <button type="button" className="phq-text-button" onClick={() => setNaming('selection')}>
              Keep this selection
            </button>
          ) : null}
        </>
      )}
    </div>
  )
}

export function StudioList({ workspace, views, rows, kinds, kind, tables, empty }: Props) {
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState(kinds.some(({ collection }) => collection === kind) ? kind : null)
  const [state, setState] = useState<(typeof STATES)[number]['key']>('all')
  const [order, setOrder] = useState<(typeof ORDERS)[number]['key']>(rows.some(({ child }) => child) ? 'place' : 'edited')
  const [most, setMost] = useState(PAGE)
  // Null: he is reading. A list: he is choosing.
  const [picked, setPicked] = useState<string[] | null>(null)
  const [last, setLast] = useState<number | null>(null)
  const [changing, setChanging] = useState(false)

  const shown = useMemo(() => {
    const asked = fold(query).split(/\s+/).filter(Boolean)
    const test = STATES.find(({ key }) => key === state)?.test ?? (() => true)
    const found = rows.filter((row) => (!chosen || row.collection === chosen) && test(row) && asked.every((word) => fold(`${row.title} ${row.type} ${row.under ?? ''} ${row.note ?? ''}`).includes(word)))
    if (order === 'edited') return [...found].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    if (order === 'title') return [...found].sort((a, b) => a.title.localeCompare(b.title))
    return found
  }, [rows, query, chosen, state, order])
  const asTree = order === 'place' && query.trim() === '' && state === 'all' && !chosen
  const choose = (index: number, on: boolean, range: boolean) => {
    const now = picked ?? []
    // With Shift, everything from the last one to this one.
    const [from, to] = range && last !== null ? [Math.min(last, index), Math.max(last, index)] : [index, index]
    const keys = shown.slice(from, to + 1).map(({ key }) => key)
    setPicked(on ? [...now, ...keys.filter((key) => !now.includes(key))] : now.filter((key) => !keys.includes(key)))
    setLast(index)
  }
  // In the order of the list, so that numbering them follows what he sees.
  const chosenRows = (() => {
    const own = new Set(picked ?? [])
    const inView = shown.filter(({ key }) => own.has(key))
    const seen = new Set(inView.map(({ key }) => key))
    return [...inView, ...rows.filter(({ key }) => own.has(key) && !seen.has(key))]
  })()
  const open = (view: SavedView) => {
    setQuery(view.query)
    setChosen(kinds.some(({ collection }) => collection === view.kind) ? view.kind : null)
    setState(STATES.find(({ key }) => key === view.state)?.key ?? 'all')
    setOrder(ORDERS.find(({ key }) => key === view.order)?.key ?? 'edited')
    setPicked(view.keys ? view.keys.filter((key) => rows.some((row) => row.key === key)) : null)
    setMost(PAGE)
  }
  const table = tables.find(({ collection }) => collection === chosen) ?? (tables.length === 1 ? tables[0] : null)

  if (rows.length === 0) return <p className="phq-quiet phq-section">{empty}</p>
  return (
    <section className="phq-section" aria-label="Records">
      <div className="phq-filter">
        {kinds.length > 1 ? (
          <div className="phq-tabs" role="group" aria-label="Kind">
            {[{ collection: null, label: 'All', count: rows.length }, ...kinds].map((option) => (
              <button key={option.collection ?? 'all'} type="button" aria-pressed={chosen === option.collection} onClick={() => { setChosen(option.collection); setMost(PAGE) }}>
                {option.label} <span>{option.count}</span>
              </button>
            ))}
          </div>
        ) : null}
        <label className="phq-field phq-field--find">
          <span className="phq-visually-hidden">Find in this list</span>
          <Icon name="search" size={16} />
          <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setMost(PAGE) }} placeholder="Find in this list" />
        </label>
        {rows.some(({ state: own }) => own !== null) ? (
          <label className="phq-field">
            <span className="phq-visually-hidden">State</span>
            <select value={state} onChange={(event) => setState(event.target.value as typeof state)}>
              {STATES.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="phq-field">
          <span className="phq-visually-hidden">Order</span>
          <select value={order} onChange={(event) => setOrder(event.target.value as typeof order)}>
            {ORDERS.filter(({ key }) => key !== 'place' || rows.some(({ child }) => child)).map(({ key, label }) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <p className="phq-quiet" role="status">
          {shown.length === rows.length ? `${rows.length} in all` : `${shown.length} of ${rows.length}`}
        </p>
        {workspace ? (
          <button type="button" className="phq-button phq-button--quiet" aria-pressed={picked !== null} onClick={() => { setPicked(picked === null ? [] : null); setLast(null); setChanging(false) }}>
            {picked === null ? 'Choose several' : 'Stop choosing'}
          </button>
        ) : null}
      </div>
      {workspace ? <Views views={views} now={{ workspace, query, kind: chosen, state, order }} chosen={picked ?? []} onOpen={open} /> : null}
      {picked !== null ? (
        <div className="phq-picked">
          <p role="status">
            <b>{plural(chosenRows.length, 'record')}</b> chosen
          </p>
          {shown.some(({ key }) => !picked.includes(key)) ? (
            <button type="button" className="phq-text-button" onClick={() => setPicked([...picked, ...shown.map(({ key }) => key).filter((key) => !picked.includes(key))])}>
              Choose all {shown.length} in this list
            </button>
          ) : null}
          {picked.length > 0 ? (
            <button type="button" className="phq-text-button" onClick={() => setPicked([])}>
              Choose none
            </button>
          ) : null}
          <button type="button" className="phq-button" disabled={chosenRows.length === 0 || changing} onClick={() => setChanging(true)}>
            Change them
          </button>
        </div>
      ) : null}
      {changing ? <Many chosen={chosenRows.map(({ key, title, collection }) => ({ key, title, collection }))} onClose={() => setChanging(false)} /> : null}
      <ul className="phq-rows phq-rows--studio" data-choosing={picked !== null || undefined}>
          {shown.slice(0, most).map((row, index) => (
            <li key={row.key} data-child={(asTree && row.child) || undefined} data-picked={picked?.includes(row.key) || undefined}>
              {picked !== null ? <input type="checkbox" className="phq-pick" checked={picked.includes(row.key)} aria-label={`Choose ${row.title}`} onChange={() => undefined} onClick={(event) => choose(index, event.currentTarget.checked, event.shiftKey)} /> : null}
              <Link className="phq-rows__main" href={row.href} prefetch={false}>
                {row.title}
              </Link>
              <span className="phq-rows__type">
                {row.type}
                {row.under && !(asTree && row.child) ? `, ${row.under}` : ''}
              </span>
              <State row={row} />
              <span className="phq-rows__when">{row.edited}</span>
              <span className="phq-rows__ways">
                {row.preview ? (
                  <a className="phq-link" href={row.preview} target="_blank" rel="noopener" aria-label={`Preview ${row.title}`}>
                    Preview
                  </a>
                ) : null}
                {row.page ? (
                  <a className="phq-link" href={row.page} target="_blank" rel="noopener" aria-label={`Open ${row.title} on the site`}>
                    <Icon name="out" size={16} />
                  </a>
                ) : null}
              </span>
            </li>
          ))}
      </ul>
      {shown.length === 0 ? <p className="phq-quiet">Nothing matches. Take away a filter, or search the whole Control Room with Ctrl K.</p> : null}
      {shown.length > most ? (
        <button type="button" className="phq-button phq-button--quiet" onClick={() => setMost(most + PAGE)}>
          Show {Math.min(PAGE, shown.length - most)} more
        </button>
      ) : null}
      {table ? (
        <p className="phq-quiet phq-table-link">
          <Link className="phq-link" href={table.href} prefetch={false}>
            {table.label} as a table
          </Link>{' '}
          with columns of your choice, filters and actions for many at once.
        </p>
      ) : null}
    </section>
  )
}
