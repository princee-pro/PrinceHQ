'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'

import { fold } from '@/admin/find'
import type { Shelf, Shown } from '@/admin/studio'

import { Icon } from './Icon'

// The library as shelves (ADR-0040): certificates, pictures on pages, files,
// and what nobody uses. A picture opens large, with what it is and where it
// is used, and the arrow keys go to the next one.

type Item = Shown & { edited: string }
const SHELVES: { key: Shelf; title: string; about: string }[] = [
  { key: 'certificates', title: 'Certificates', about: 'As the credential library shows them. The empty frames are certificates that have no picture yet.' },
  { key: 'pages', title: 'On pages', about: 'Pictures that a page shows.' },
  { key: 'files', title: 'Files', about: 'Notebooks and PDFs. A visitor gets one only through a download you switched on.' },
  { key: 'unused', title: 'Used by nothing', about: 'No page, record or setting shows these. Keep them, or open one to delete it.' },
]

function Viewer({ items, at, go, close }: { items: Item[]; at: number; go: (at: number) => void; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const item = items[at]
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  if (!item) return null
  return (
    <dialog
      ref={dialog}
      className="phq-viewer"
      aria-labelledby="phq-viewer-title"
      onClose={close}
      onCancel={close}
      onKeyDown={(event) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
        if (step && items[at + step]) {
          event.preventDefault()
          go(at + step)
        }
      }}
    >
      <div className="phq-viewer__picture">
        {/* eslint-disable-next-line @next/next/no-img-element -- a private picture, read with the owner's session */}
        {item.full ? <img src={item.full} alt={item.title} /> : <Icon name="record" size={56} />}
      </div>
      <div className="phq-viewer__about">
        <button type="button" className="phq-beside__close" aria-label="Close" onClick={close}>
          <Icon name="close" size={18} />
        </button>
        <h2 id="phq-viewer-title">{item.title}</h2>
        <ul className="phq-viewer__facts">
          {item.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
          <li>Changed {item.edited}</li>
        </ul>
        <h3>Used by</h3>
        {item.usedBy.length === 0 ? (
          <p className="phq-quiet">Nothing.</p>
        ) : (
          <ul>
            {item.usedBy.map((user) => (
              <li key={user.href}>
                <Link href={user.href} prefetch={false}>
                  {user.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <footer>
          <Link className="phq-button" href={item.href} prefetch={false}>
            {item.shelf === 'files' ? 'Open it' : 'Change it'}
          </Link>
          <span>
            <button type="button" className="phq-button phq-button--quiet" disabled={at === 0} onClick={() => go(at - 1)}>
              Previous
            </button>
            <button type="button" className="phq-button phq-button--quiet" disabled={at === items.length - 1} onClick={() => go(at + 1)}>
              Next
            </button>
          </span>
          <p className="phq-quiet" role="status">
            {at + 1} of {items.length}
          </p>
        </footer>
      </div>
    </dialog>
  )
}

export function Shelves({ items }: { items: Item[] }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const shown = useMemo(() => {
    const asked = fold(query).split(/\s+/).filter(Boolean)
    return items.filter((item) => asked.every((word) => fold(`${item.title} ${item.facts.join(' ')} ${item.usedBy.map(({ title }) => title).join(' ')}`).includes(word)))
  }, [items, query])
  const own = SHELVES.map((shelf) => ({ ...shelf, items: shown.filter((item) => item.shelf === shelf.key).sort((a, b) => Number(a.missing) - Number(b.missing)) })).filter((shelf) => shelf.items.length > 0)
  const order = own.flatMap((shelf) => shelf.items.filter(({ missing }) => !missing))
  const at = order.findIndex(({ key }) => key === open)

  if (items.length === 0) return <p className="phq-quiet phq-section">Nothing here yet. Add a picture or a file above.</p>
  return (
    <>
      <div className="phq-filter phq-section">
        <label className="phq-field phq-field--find">
          <span className="phq-visually-hidden">Find in the library</span>
          <Icon name="search" size={16} />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find in the library" />
        </label>
        <p className="phq-quiet" role="status">
          {shown.length === items.length ? own.map((shelf) => `${shelf.items.filter(({ missing }) => !missing).length} ${shelf.title.toLowerCase()}`).join(', ') : `${shown.length} of ${items.length}`}
        </p>
      </div>
      {own.map((shelf) => (
        <section key={shelf.key} className="phq-section" aria-labelledby={`phq-shelf-${shelf.key}`}>
          <h2 id={`phq-shelf-${shelf.key}`}>{shelf.title}</h2>
          <p className="phq-quiet">{shelf.about}</p>
          <ul className="phq-library" data-shelf={shelf.key}>
            {shelf.items.map((item) =>
              item.missing ? (
                <li key={item.key}>
                  <Link href={item.href} prefetch={false}>
                    <span className="phq-library__picture" data-empty="">
                      Add its picture
                    </span>
                    <span className="phq-library__title">{item.title}</span>
                  </Link>
                  <p>{item.facts[0]}</p>
                </li>
              ) : (
                <li key={item.key}>
                  <button type="button" onClick={() => setOpen(item.key)}>
                    <span className="phq-library__picture">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a private picture, read with the owner's session */}
                      {item.small ? <img src={item.small} alt="" loading="lazy" /> : <b>{item.sort}</b>}
                    </span>
                    <span className="phq-library__title">{shelf.key === 'certificates' ? item.usedBy[0].title : item.title}</span>
                  </button>
                  {shelf.key === 'certificates' ? null : <p>{shelf.key === 'pages' ? item.usedBy.map(({ title }) => title).slice(0, 2).join(', ') : item.facts.slice(shelf.key === 'files' ? 1 : 0, 2).join(', ')}</p>}
                </li>
              ),
            )}
          </ul>
        </section>
      ))}
      {shown.length === 0 ? <p className="phq-quiet">Nothing matches.</p> : null}
      {open !== null && at >= 0 ? <Viewer items={order} at={at} go={(next) => setOpen(order[next].key)} close={() => setOpen(null)} /> : null}
    </>
  )
}
