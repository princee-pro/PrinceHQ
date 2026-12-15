import type { Metadata } from 'next'
import Link from 'next/link'

import { EmptyState } from '@/components/museum'
import { formatDay, machineDate } from '@/content/format'
import { labelFor, NOTE_KINDS } from '@/content/options'
import { getWings, listNotes } from '@/server/public-data'
import ui from '@/components/strata/ui.module.css'

import { PageFrame } from '../_components/frame'
import pages from '../_components/pages.module.css'
import { WingHeader } from '../_components/wing-header'

export const revalidate = 60

export const metadata: Metadata = { title: 'Writing' }

export default async function WritingPage() {
  const [wings, notes] = await Promise.all([getWings(), listNotes()])
  return (
    <PageFrame wing="writing">
      <WingHeader wingKey="writing" wings={wings} />
      <div className={`${ui.wrap} ${ui.body}`}>
        {notes.length === 0 ? (
          <EmptyState>Nothing written here yet.</EmptyState>
        ) : (
          <div className={pages.catalogue}>
            {notes.map((note) => (
              <article key={note.slug} className={pages.row} data-reveal="">
                <p className={pages.meta}>
                  {labelFor(NOTE_KINDS, note.kind)}
                  {note.publishedOn ? (
                    <>
                      {' · '}
                      <time dateTime={machineDate(note.publishedOn)}>{formatDay(note.publishedOn)}</time>
                    </>
                  ) : null}
                </p>
                <h2 className={pages.rowTitle}>
                  <Link href={`/writing/${note.slug}`}>{note.title}</Link>
                </h2>
                {note.summary ? <p className={pages.intro}>{note.summary}</p> : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </PageFrame>
  )
}
