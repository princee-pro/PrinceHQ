'use client'

import { useNav, usePreferences } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { editUrl, waitingIn } from '@/admin/index-shape'
import { locate, WORKSPACES } from '@/admin/workspaces'

import { Finder } from './Finder'
import { Icon } from './Icon'
import { noteRecent, refreshIndex, useIndex, useRecent } from './use-index'

const PIN_KEY = 'phq-pins'
const SHOWN_RECENT = 5

export function NavClient({ savedPins }: { savedPins: string[] }) {
  const pathname = usePathname() || '/admin'
  const { navOpen, setNavOpen, navRef, hydrated, shouldAnimate } = useNav()
  const { setPreference } = usePreferences()
  const { index } = useIndex()
  const [pins, setPins] = useState(savedPins)
  // The page he is on is not a place to go to.
  const recent = useRecent().filter((href) => href !== pathname)
  const { workspace: active, place } = locate(pathname)

  useEffect(() => {
    // After the page itself: the counts and the search are never what he waits for.
    const later = window.setTimeout(() => void refreshIndex(15_000), 400)
    noteRecent(pathname)
    return () => window.clearTimeout(later)
  }, [pathname])

  const waiting = index ? waitingIn(index) : 0
  const badges: Record<string, number> = { '/admin/publishing': waiting, '/admin/collections/inquiries': index?.unread ?? 0 }
  const badgeOf = (key: string) => (key === 'overview' ? waiting : key === 'people' ? (index?.unread ?? 0) : 0)

  const titleOf = (href: string): string | null => {
    const known = WORKSPACES.flatMap(({ places }) => places).find((option) => option.href === href)
    return known?.label ?? index?.records.find((record) => editUrl(record) === href)?.title ?? null
  }
  const pinned = pins.flatMap((href) => (titleOf(href) ? [{ href, title: titleOf(href) as string }] : []))
  const lately = recent.flatMap((href) => (titleOf(href) && !pins.includes(href) ? [{ href, title: titleOf(href) as string }] : [])).slice(0, SHOWN_RECENT)
  const canPin = titleOf(pathname) !== null

  const togglePin = async () => {
    const next = pins.includes(pathname) ? pins.filter((href) => href !== pathname) : [...pins, pathname]
    setPins(next)
    await setPreference(PIN_KEY, next, false)
  }

  // Payload keeps the same choice under the same name, so its own code opens the list as he left it.
  const toggleList = () => {
    setNavOpen(!navOpen)
    void setPreference('nav', { open: !navOpen }, true)
  }

  const classes = ['nav', 'phq-nav', navOpen && 'nav--nav-open', shouldAnimate && 'nav--nav-animate', hydrated && 'nav--nav-hydrated'].filter(Boolean).join(' ')
  return (
    <aside className={classes} aria-label="Control Room">
      <nav className="phq-rail" aria-label="Workspaces">
        {WORKSPACES.map(({ key, label, href, hint }) => (
          <Link key={key} href={href} prefetch={false} className="phq-rail__item" data-active={key === active || undefined} aria-current={key === active ? 'true' : undefined} title={hint}>
            <span className="phq-rail__icon">
              <Icon name={key} />
              {badgeOf(key) > 0 ? <span className="phq-rail__dot" /> : null}
            </span>
            <span>{label}</span>
            {badgeOf(key) > 0 ? <span className="phq-visually-hidden">, {badgeOf(key)} waiting</span> : null}
          </Link>
        ))}
        <span className="phq-rail__space" />
        <button type="button" className="phq-rail__item phq-rail__toggle" onClick={toggleList} aria-expanded={navOpen} aria-controls="phq-places">
          <span className="phq-rail__icon">
            <Icon name="panel" />
          </span>
          <span>{navOpen ? 'Hide list' : 'Show list'}</span>
        </button>
        <Link href="/admin/logout" prefetch={false} className="phq-rail__item">
          <span className="phq-rail__icon">
            <Icon name="leave" />
          </span>
          <span>Log out</span>
        </Link>
      </nav>
      <div className="phq-places nav__scroll" id="phq-places" ref={navRef} inert={!navOpen ? true : undefined}>
        <button type="button" className="phq-places__close" onClick={() => setNavOpen(false)}>
          <Icon name="close" />
          <span>Close the menu</span>
        </button>
        {WORKSPACES.map((workspace) => (
          <section key={workspace.key} data-active={workspace.key === active || undefined} aria-label={workspace.title}>
            <h2>
              <Link href={workspace.href} prefetch={false}>
                {workspace.title}
              </Link>
            </h2>
            <ul>
              {workspace.places.map((option) => (
                <li key={option.href}>
                  <Link href={option.href} prefetch={false} aria-current={option === place ? 'page' : undefined}>
                    <span>{option.label}</span>
                    {badges[option.href] ? <span className="phq-count">{badges[option.href]}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {pinned.length > 0 ? (
          <section data-active aria-label="Pinned" className="phq-places__own">
            <h2>Pinned</h2>
            <ul>
              {pinned.map(({ href, title }) => (
                <li key={href}>
                  <Link href={href} prefetch={false} aria-current={href === pathname ? 'page' : undefined}>
                    <span>{title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {lately.length > 0 ? (
          <section data-active aria-label="Lately" className="phq-places__own">
            <h2>Lately</h2>
            <ul>
              {lately.map(({ href, title }) => (
                <li key={href}>
                  <Link href={href} prefetch={false}>
                    <span>{title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {canPin ? (
          <button type="button" className="phq-text-button phq-places__pin" onClick={() => void togglePin()} aria-pressed={pins.includes(pathname)}>
            <Icon name="pin" size={16} />
            {pins.includes(pathname) ? 'Unpin this page' : 'Pin this page'}
          </button>
        ) : null}
      </div>
      <Finder />
    </aside>
  )
}
