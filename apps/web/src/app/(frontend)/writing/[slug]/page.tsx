import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries } from '@/components/blocks/ExhibitBlocks'
import { Prose } from '@/components/blocks/Prose'
import { learningStyles, PageOpening, PreviousNext } from '@/components/learning'
import { articleOpening } from '@/components/openings'
import { ComfortButton, StructuredData } from '@/components/studio'
import { WordsOnPage } from '@/components/words/WordsOnPage'
import { headingIds, minutesToRead, shapeOf } from '@/content/article'
import { formatDay, machineDate, plural, yearOf } from '@/content/format'
import { labelFor, NOTE_KINDS } from '@/content/options'
import { cardHref } from '@/content/share'
import { siteUrl } from '@/content/site-url'
import { richTextToPlain } from '@/content/text-search'
import { wordsIn } from '@/content/words'
import { blocksText, getAuthor, getNoteBySlug, listNotes, listWords } from '@/server/public-data'

import { CitePage } from '../../_components/CitePage'
import { missing } from '../../_components/missing'
import { shared } from '../../_components/shared'
import styles from '../writing.module.css'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadNote = cache(getNoteBySlug)

export async function generateStaticParams() {
  const notes = await listNotes()
  return notes.map((note) => ({ slug: note.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const note = await loadNote((await params).slug)
  return note ? shared(`/writing/${note.slug}`, { title: note.title, description: note.summary ?? undefined, publishedOn: note.publishedOn }) : {}
}

function Contents({ entries }: { entries: { id: string; label: string; inner: boolean }[] }) {
  return (
    <ol>
      {entries.map((entry) => (
        <li key={entry.id} data-inner={entry.inner || undefined}>
          <a href={`#${entry.id}`}>{entry.label}</a>
        </li>
      ))}
    </ol>
  )
}

/** An article (S7-D): made for reading. Its opening is a drawing of the article itself. */
export default async function NotePage({ params }: Props) {
  const { slug } = await params
  const [note, notes, words, author] = await Promise.all([loadNote(slug), listNotes(), listWords(), getAuthor()])
  if (!note) missing()

  const text = `${richTextToPlain(note.body)} ${blocksText(note.blocks)}`
  const contents = [...[...headingIds(note.body).values()].map(({ id, label, tag }) => ({ id, label, inner: tag !== 'h2' })), ...tocEntries(note.blocks).map((entry) => ({ ...entry, inner: false }))]
  const at = notes.findIndex((other) => other.slug === note.slug)
  const step = (index: number) => (notes[index] ? { title: notes[index].title, href: `/writing/${notes[index].slug}` } : null)

  const base = siteUrl()
  return (
    <article>
      {base ? (
        <StructuredData
          data={{
            '@type': 'BlogPosting',
            headline: note.title,
            description: note.summary ?? undefined,
            datePublished: note.publishedOn ? machineDate(note.publishedOn) : undefined,
            keywords: note.tags.length > 0 ? note.tags.join(', ') : undefined,
            inLanguage: 'en',
            url: `${base}/writing/${note.slug}`,
            image: base + cardHref(`/writing/${note.slug}`),
            author: { '@type': 'Person', '@id': `${base}/#person`, name: author ?? undefined, url: base },
          }}
        />
      ) : null}
      <PageOpening trail={[{ label: 'Writing', href: '/writing' }]} title={note.title} lede={note.summary} art={articleOpening(shapeOf(note.body))}>
        <div className={styles.about}>
          <span>{labelFor(NOTE_KINDS, note.kind)}</span>
          {note.publishedOn ? <time dateTime={machineDate(note.publishedOn)}>{formatDay(note.publishedOn)}</time> : null}
          <span>{plural(minutesToRead(text), 'minute')} to read</span>
          <button type="button" data-print-page="" hidden>
            Print it
          </button>
          <ComfortButton />
        </div>
      </PageOpening>

      <section className={learningStyles.band} data-surface="paper" aria-label="The article">
        <div className={learningStyles.wrap}>
          <WordsOnPage words={wordsIn(text, words)} />
          <div className={styles.page}>
            {contents.length > 2 ? (
              <nav className={styles.aside} aria-label="Contents">
                <details className={styles.narrow}>
                  <summary>In this article</summary>
                  <Contents entries={contents} />
                </details>
                <div className={styles.beside}>
                  <p>In this article</p>
                  <Contents entries={contents} />
                </div>
              </nav>
            ) : null}
            <div className={styles.text}>
              {note.body ? <Prose data={note.body} linked /> : null}
              <ExhibitBlocks blocks={note.blocks} ground="paper" beside />
              {note.tags.length > 0 ? (
                <ul className={learningStyles.skillLinks} aria-label="Topics">
                  {note.tags.map((tag) => (
                    <li key={tag}>
                      <Link href={`/search?q=${encodeURIComponent(tag)}`} rel="nofollow">
                        {tag}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {author && note.publishedOn ? <CitePage kind="Article" author={author} year={yearOf(note.publishedOn)} title={note.title} path={`/writing/${note.slug}`} /> : null}
      <PreviousNext label="Articles" previous={step(at + 1)} next={at > 0 ? step(at - 1) : { title: 'All articles', href: '/writing' }} />
    </article>
  )
}
