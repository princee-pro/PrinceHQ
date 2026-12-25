'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { fold } from '@/admin/find'
import type { StudioRow } from '@/admin/studio'

import { Icon } from './Icon'

type Row = StudioRow & { edited: string }
type Props = { rows: Row[]; kinds: { collection: string; label: string; count: number }[]; kind: string | null; library: boolean; tables: { collection: string; label: string; href: string }[]; empty: string }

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

export function StudioList({ rows, kinds, kind, library, tables, empty }: Props) {
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState(kinds.some(({ collection }) => collection === kind) ? kind : null)
  const [state, setState] = useState<(typeof STATES)[number]['key']>('all')
  const [order, setOrder] = useState<(typeof ORDERS)[number]['key']>(rows.some(({ child }) => child) ? 'place' : 'edited')
  const [most, setMost] = useState(PAGE)

  const shown = useMemo(() => {
    const asked = fold(query).split(/\s+/).filter(Boolean)
    const test = STATES.find(({ key }) => key === state)?.test ?? (() => true)
    const found = rows.filter((row) => (!chosen || row.collection === chosen) && test(row) && asked.every((word) => fold(`${row.title} ${row.type} ${row.under ?? ''} ${row.note ?? ''}`).includes(word)))
    if (order === 'edited') return [...found].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    if (order === 'title') return [...found].sort((a, b) => a.title.localeCompare(b.title))
    return found
  }, [rows, query, chosen, state, order])
  const asTree = order === 'place' && query.trim() === '' && state === 'all' && !chosen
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
      </div>
      {library ? (
        <ul className="phq-library">
          {shown.slice(0, most).map((row) => (
            <li key={row.key}>
              <Link href={row.href} prefetch={false}>
                <span className="phq-library__picture">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a private picture, read with the owner's session */}
                  {row.picture ? <img src={row.picture} alt="" loading="lazy" /> : <Icon name="record" size={28} />}
                </span>
                <span className="phq-library__title">{row.title}</span>
              </Link>
              <p>{row.note}</p>
              <p>{row.under ? `Used by ${row.under}` : 'Not used anywhere'}</p>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="phq-rows phq-rows--studio">
          {shown.slice(0, most).map((row) => (
            <li key={row.key} data-child={(asTree && row.child) || undefined}>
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
      )}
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
