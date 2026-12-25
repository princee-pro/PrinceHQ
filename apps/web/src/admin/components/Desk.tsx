'use client'

import { useDocumentDrawer, useDocumentInfo, useFormModified } from '@payloadcms/ui'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import type { AboutLink, AboutRecord } from '@/admin/about-record'

import { Icon } from './Icon'

// The panel beside every record (ADR-0026): where it stands for a visitor,
// what belongs to it, what uses it, what it misses. Read after the form, and
// again after every save.

const SHOWN = 6
const STATE = { published: null, changed: 'Changes wait', draft: 'Draft' } as const

function Links({ title, links, children }: { title: string; links: AboutLink[]; children?: React.ReactNode }) {
  const [all, setAll] = useState(false)
  return (
    <section>
      <h3>{title}</h3>
      <ul>
        {(all ? links : links.slice(0, SHOWN)).map((link) => (
          <li key={link.href}>
            <Link href={link.href} prefetch={false}>
              {link.title}
            </Link>
            <span>
              {link.type}
              {link.state && STATE[link.state] ? `, ${STATE[link.state]?.toLowerCase()}` : link.visible ? '' : ', private'}
            </span>
          </li>
        ))}
      </ul>
      {links.length > SHOWN && !all ? (
        <button type="button" className="phq-text-button" onClick={() => setAll(true)}>
          Show all {links.length}
        </button>
      ) : null}
      {children}
    </section>
  )
}

/** A new page of this project, in a drawer, with the project filled in. */
function AddPage({ project, onSaved }: { project: number | string; onSaved: () => void }) {
  const [Drawer, Toggler] = useDocumentDrawer({ collectionSlug: 'rooms' })
  return (
    <>
      <Toggler className="phq-button phq-button--quiet" aria-label="Add a page">
        <Icon name="plus" size={14} />
        Add a page
      </Toggler>
      <Drawer initialData={{ project }} onSave={onSaved} />
    </>
  )
}

export function Desk() {
  const { id, collectionSlug, globalSlug, lastUpdateTime } = useDocumentInfo()
  const modified = useFormModified()
  const [about, setAbout] = useState<AboutRecord | 'failed' | null>(null)
  const [again, setAgain] = useState(0)
  const query = globalSlug ? `global=${globalSlug}` : id !== undefined && id !== null ? `collection=${collectionSlug}&id=${encodeURIComponent(String(id))}` : null

  useEffect(() => {
    if (!query) return
    const asked = new AbortController()
    fetch(`/api/control/about?${query}`, { cache: 'no-store', signal: asked.signal })
      .then(async (response) => setAbout(response.ok ? ((await response.json()) as AboutRecord) : 'failed'))
      .catch(() => {
        if (!asked.signal.aborted) setAbout('failed')
      })
    return () => asked.abort()
  }, [query, lastUpdateTime, again])

  if (!query) return <aside className="phq-desk"><p className="phq-desk__stands" data-tone="private">New. Nothing is saved yet.</p></aside>
  if (about === null) return <aside className="phq-desk" aria-busy="true"><p className="phq-quiet">Looking up where this is used…</p></aside>
  if (about === 'failed') {
    return (
      <aside className="phq-desk">
        <p className="phq-quiet">Where this is used could not be read. Editing works as usual.</p>
        <button type="button" className="phq-text-button" onClick={() => setAgain(again + 1)}>
          Try again
        </button>
      </aside>
    )
  }
  return (
    <aside className="phq-desk" aria-label="About this record">
      <p className="phq-desk__stands" data-tone={about.tone} role="status">
        {about.stands}
        {modified ? <strong> You have changes that are not saved.</strong> : null}
      </p>
      {about.review ? (
        <Link className="phq-link" href={about.review}>
          See what publishing changes
        </Link>
      ) : null}
      {about.findings.length > 0 ? (
        <section>
          <h3>Missing or wrong here</h3>
          <ul>
            {about.findings.map((finding) => (
              <li key={finding.id} data-level={finding.level}>
                It {finding.says}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {collectionSlug === 'projects' || about.parts.length > 0 ? (
        <Links title={collectionSlug === 'credentials' ? 'Its courses' : 'Its pages and downloads'} links={about.parts}>
          {collectionSlug === 'projects' && id ? <AddPage project={id} onSaved={() => setAgain((now) => now + 1)} /> : null}
        </Links>
      ) : null}
      {about.usedBy.length > 0 ? <Links title="Used by" links={about.usedBy} /> : null}
    </aside>
  )
}
