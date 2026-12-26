import Link from 'next/link'

import { Band, Folded, PageOpening, Row } from '@/components/learning'
import { writingOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { formatDay, plural, yearOf } from '@/content/format'
import { labelFor, NOTE_KINDS } from '@/content/options'
import { getWings, listNotes, type PublicNoteCard } from '@/server/public-data'

import { missing } from '../_components/missing'
import { shared } from '../_components/shared'
import writing from './writing.module.css'

export const revalidate = 60

export const generateMetadata = () => shared('/writing', { title: 'Writing', description: 'Essays and notes about the systems I build, the research behind them, and what went wrong.' })

const SHELVES_FROM = 8

function Entry({ note }: { note: PublicNoteCard }) {
  return (
    <Row title={note.title} href={`/writing/${note.slug}`} meta={[labelFor(NOTE_KINDS, note.kind), note.publishedOn ? formatDay(note.publishedOn) : null].filter(Boolean).join(', ')}>
      {note.summary ? <p>{note.summary}</p> : null}
    </Row>
  )
}

/** Everything written, newest first, a shelf for each year (S7-D). The page exists from the first public article on. */
export default async function WritingPage() {
  const [wings, notes] = await Promise.all([getWings(), listNotes()])
  if (notes.length === 0) missing()
  const yearFor = (note: PublicNoteCard) => (note.publishedOn ? yearOf(note.publishedOn) : null)
  // A handful is one list. Shelves come when there is something to put on them.
  const years =
    notes.length <= SHELVES_FROM
      ? [{ id: 'articles', title: 'All articles', notes }]
      : [...new Set(notes.map(yearFor))].map((year) => ({ id: year ? `year-${year}` : 'undated', title: year ? String(year) : 'Without a date', notes: notes.filter((note) => yearFor(note) === year) }))
  const topics = [...new Set(notes.flatMap((note) => note.tags))]
    .map((topic) => ({ topic, count: notes.filter((note) => note.tags.includes(topic)).length }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic))

  return (
    <>
      <PageOpening trail={[]} title="Writing" lede={wings.writing.intro ?? 'Essays and shorter notes about the systems I build, the research behind them, and what went wrong on the way.'} art={wings.writing.drawing ? writingOpening() : null} />
      {years.length > 1 ? <SectionTabs label="On this page" here={{ title: 'Writing', href: '#main' }} tabs={[...years.map((year) => ({ label: year.title, href: `#${year.id}` })), ...(topics.length > 1 ? [{ label: 'Topics', href: '#topics-title' }] : [])]} /> : null}
      {years.map((year, index) => (
        <Band key={year.id} id={year.id} title={year.title} surface="paper" tone={index % 2 === 1 ? 'linen' : undefined}>
          <Folded
            className={writing.list}
            items={year.notes.map((note) => (
              <Entry key={note.slug} note={note} />
            ))}
          />
        </Band>
      ))}
      {topics.length > 1 ? (
        <Band id="topics-title" title="By topic" tone="raised">
          <ul className={writing.topics}>
            {topics.map(({ topic, count }) => (
              <li key={topic}>
                <Link href={`/search?q=${encodeURIComponent(topic)}&in=writing`} rel="nofollow">
                  {topic} <span>{plural(count, 'article')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Band>
      ) : null}
    </>
  )
}
