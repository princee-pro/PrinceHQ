'use client'

import { useDocumentDrawer, useDocumentInfo, useField, useFormModified } from '@payloadcms/ui'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import type { AboutLink, AboutRecord } from '@/admin/about-record'
import type { SkillHint } from '@/admin/suggest'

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

/**
 * Skills the record's own words name (ADR-0029). "Add" puts one into the form,
 * like choosing it by hand: it is not saved, and nothing changes for a visitor.
 */
function SkillHints({ field, skills }: { field: string; skills: SkillHint[] }) {
  const { value, setValue } = useField<(number | string)[]>({ path: field })
  const has = new Set((Array.isArray(value) ? value : []).map(String))
  const added = skills.filter((skill) => has.has(String(skill.id)))
  const open = skills.filter((skill) => !has.has(String(skill.id)))
  if (open.length === 0 && added.length === 0) return null
  return (
    <section>
      <h3>Skills it mentions</h3>
      <p className="phq-quiet">Its words name these, and it is not linked to them.</p>
      <ul className="phq-hints">
        {open.map((skill) => (
          <li key={skill.id}>
            <span>
              {skill.name}
              {skill.because.toLowerCase() === skill.name.toLowerCase() ? null : <small>It says “{skill.because}”.</small>}
            </span>
            <button type="button" className="phq-text-button" aria-label={`Add ${skill.name}`} onClick={() => setValue([...(Array.isArray(value) ? value : []), skill.id])}>
              Add
            </button>
          </li>
        ))}
      </ul>
      {added.length > 0 ? <p role="status">{added.length === 1 ? `${added[0].name} is in the form.` : `${added.length} are in the form.`} Save to keep {added.length === 1 ? 'it' : 'them'}.</p> : null}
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
      {about.twins.length > 0 ? (
        <section>
          <h3>Is this the same one?</h3>
          <ul>
            {about.twins.map((twin) => (
              <li key={twin.href}>
                <Link href={twin.href} prefetch={false}>
                  {twin.title}
                </Link>
                <span>{twin.because}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {about.hints ? <SkillHints field={about.hints.field} skills={about.hints.skills} /> : null}
      {collectionSlug === 'projects' || about.parts.length > 0 ? (
        <Links title={collectionSlug === 'credentials' ? 'Its courses' : 'Its pages and downloads'} links={about.parts}>
          {collectionSlug === 'projects' && id ? <AddPage project={id} onSaved={() => setAgain((now) => now + 1)} /> : null}
        </Links>
      ) : null}
      {about.usedBy.length > 0 ? <Links title="Used by" links={about.usedBy} /> : null}
      {about.past ? (
        <p>
          <Link className="phq-link" href={about.past} prefetch={false}>
            What it said before
          </Link>
        </p>
      ) : null}
      {about.card ? (
        <section>
          <h3>A shared link to it</h3>
          <a className="phq-share" href={about.card} target="_blank" rel="noreferrer" aria-label="Open the picture a shared link shows">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${about.card}?at=${encodeURIComponent(String(lastUpdateTime ?? ''))}`} alt="" width={1200} height={630} loading="lazy" />
          </a>
          <Link className="phq-link" href={`/admin/shares?page=${about.card.replace(/^\/share|\.png$/g, '')}`} prefetch={false}>
            See it in a message, or give it other words
          </Link>
        </section>
      ) : null}
    </aside>
  )
}
