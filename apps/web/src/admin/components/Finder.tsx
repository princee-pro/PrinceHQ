'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'

import { buildItems, find, type FindItem } from '@/admin/find'

import { Icon, isIcon } from './Icon'
import { refreshIndex, useIndex, useRecent } from './use-index'

// The Control Room's search and command palette (ADR-0025). Ctrl K or Cmd K
// from anywhere except inside a text editor, where that key makes a link.
// It lives in the header, which is on the screen at every width: inside the
// menu it opened without a box while the menu was closed on a phone (S7-V).

export const OPEN_FINDER = 'phq:find'
export const openFinder = () => window.dispatchEvent(new Event(OPEN_FINDER))

const STATE = { published: null, changed: 'Changes wait', draft: 'Draft' } as const
const STARTS = ['/admin/publishing', '/admin/health', '/admin/studio/work', 'new:/admin/collections/projects', 'new:/admin/collections/notes', 'new:/admin/collections/credentials']

export function Finder() {
  const router = useRouter()
  const { index, status } = useIndex()
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [at, setAt] = useState(0)
  const recent = useRecent()
  const id = useId()

  const open = useCallback(() => {
    if (dialog.current?.open) return
    setQuery('')
    setAt(0)
    dialog.current?.showModal()
    void refreshIndex(10_000)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return
      if ((event.target as HTMLElement | null)?.isContentEditable) return
      event.preventDefault()
      if (dialog.current?.open) dialog.current.close()
      else open()
    }
    window.addEventListener('keydown', onKey)
    // A click on the dark around the box closes it.
    const box = dialog.current
    const onOutside = (event: MouseEvent) => event.target === box && box?.close()
    window.addEventListener(OPEN_FINDER, open)
    box?.addEventListener('click', onOutside)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_FINDER, open)
      box?.removeEventListener('click', onOutside)
    }
  }, [open])

  const items = useMemo(() => buildItems(index), [index])
  const groups = useMemo((): { group: string; items: FindItem[] }[] => {
    if (query.trim() !== '') return find(items, query)
    const last = recent.map((href) => items.find((item) => item.href === href && item.group !== 'Settings')).filter((item): item is FindItem => item !== undefined)
    return [
      { group: 'Lately', items: last.slice(0, 6) },
      { group: 'Start here', items: items.filter(({ key }) => STARTS.includes(key)) },
    ].filter(({ items: own }) => own.length > 0)
  }, [items, query, recent])
  const flat = groups.flatMap(({ items: own }) => own)
  const active = flat[Math.min(at, flat.length - 1)]

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [at, query])

  const go = (item: FindItem | undefined, onSite: boolean) => {
    if (!item) return
    if (onSite) {
      if (item.record?.page) window.open(item.record.page, '_blank', 'noopener')
      return
    }
    dialog.current?.close()
    router.push(item.href)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (flat.length > 0) setAt((now) => (Math.min(now, flat.length - 1) + (event.key === 'ArrowDown' ? 1 : flat.length - 1)) % flat.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      go(active, event.ctrlKey || event.metaKey)
    }
  }

  return (
    <dialog ref={dialog} className="phq-finder" aria-label="Search the Control Room">
      <div className="phq-finder__box">
        <div className="phq-finder__ask">
          <Icon name="search" />
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={active ? `${id}-${active.key}` : undefined}
            aria-label="Find a record, a setting or an action"
            placeholder="Find a record, a setting or an action"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setAt(0)
            }}
            onKeyDown={onKeyDown}
          />
          <button type="button" className="phq-finder__close" onClick={() => dialog.current?.close()} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <div className="phq-finder__list" id={`${id}-list`} role="listbox" aria-label="Results" ref={list}>
          {groups.map(({ group, items: own }) => (
            <div key={group} role="group" aria-label={group}>
              <p className="phq-finder__group" aria-hidden="true">
                {group}
              </p>
              {own.map((item) => (
                <a
                  key={item.key}
                  id={`${id}-${item.key}`}
                  role="option"
                  tabIndex={-1}
                  href={item.href}
                  aria-selected={item === active}
                  className="phq-finder__item"
                  onMouseMove={() => active !== item && setAt(flat.indexOf(item))}
                  onClick={(event) => {
                    // With Ctrl it opens a tab, as every link does.
                    if (event.ctrlKey || event.metaKey || event.shiftKey) return
                    event.preventDefault()
                    go(item, false)
                  }}
                >
                  <Icon name={item.group === 'Make' ? 'plus' : isIcon(item.icon) ? item.icon : 'work'} />
                  <span className="phq-finder__title">{item.title}</span>
                  <span className="phq-finder__detail">{item.detail}</span>
                  {item.record?.state && STATE[item.record.state] ? <span className="phq-state" data-state={item.record.state}>{STATE[item.record.state]}</span> : null}
                </a>
              ))}
            </div>
          ))}
          {query.trim() !== '' && flat.length === 0 ? <p className="phq-finder__none">{index ? `Nothing here is called “${query.trim()}”.` : status === 'failed' ? 'Your records could not be read. Places and actions still work.' : 'Reading your records…'}</p> : null}
        </div>
        <div className="phq-finder__foot">
          <p>
            <kbd>↑</kbd> <kbd>↓</kbd> choose <kbd>Enter</kbd> open
            <span className="phq-finder__save">
              <kbd>Ctrl S</kbd> saves a form, from anywhere in it
            </span>
            {active?.record?.page ? (
              <>
                {' '}
                <kbd>Ctrl Enter</kbd> see it on the site
              </>
            ) : null}
          </p>
          {status === 'failed' ? (
            <button type="button" className="phq-text-button" onClick={() => void refreshIndex()}>
              Read the records again
            </button>
          ) : (
            <p role="status">{index ? `${index.records.length} records` : 'Reading your records…'}</p>
          )}
        </div>
      </div>
    </dialog>
  )
}
