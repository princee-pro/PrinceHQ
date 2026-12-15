import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries } from '@/components/blocks/ExhibitBlocks'
import { Prose } from '@/components/blocks/Prose'
import { ExhibitHeader, TableOfContents } from '@/components/museum'
import { Trail, trailTo } from '@/components/strata/Frame'
import { formatDay } from '@/content/format'
import { labelFor, NOTE_KINDS } from '@/content/options'
import { getNoteBySlug, listNotes } from '@/server/public-data'
import ui from '@/components/strata/ui.module.css'

import { PageFrame } from '../../_components/frame'
import pages from '../../_components/pages.module.css'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadNote = cache(getNoteBySlug)

export async function generateStaticParams() {
  const notes = await listNotes()
  return notes.map((note) => ({ slug: note.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const note = await loadNote((await params).slug)
  return note ? { title: note.title, description: note.summary ?? undefined } : {}
}

export default async function NotePage({ params }: Props) {
  const note = await loadNote((await params).slug)
  if (!note) notFound()
  const toc = tocEntries(note.blocks)
  const label = [labelFor(NOTE_KINDS, note.kind), note.publishedOn ? formatDay(note.publishedOn) : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <PageFrame wing="writing" page={note.title}>
      <article className={`${ui.wrap} ${ui.body}`}>
        <Trail crumbs={trailTo('writing', note.title)} />
        <ExhibitHeader label={label} title={note.title} lede={note.summary} />
        <div className={pages.exhibit}>
          <aside className={pages.exhibitAside} aria-label="About this note">
            <TableOfContents entries={toc} />
            {note.tags.length > 0 ? (
              <ul className={pages.chips} aria-label="Tags">
                {note.tags.map((tag) => (
                  <li key={tag}>
                    <span>{tag}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </aside>
          <div className={pages.stack}>
            {note.body ? <Prose data={note.body} /> : null}
            <ExhibitBlocks blocks={note.blocks} />
          </div>
        </div>
      </article>
    </PageFrame>
  )
}
