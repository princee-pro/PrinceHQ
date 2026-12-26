import type { Metadata } from 'next'
import { cache } from 'react'

import { ExhibitBlocks } from '@/components/blocks/ExhibitBlocks'
import { Band, learningStyles, PageOpening, PreviousNext, Row } from '@/components/learning'
import { roomOpening } from '@/components/openings'
import { WordsOnPage } from '@/components/words/WordsOnPage'
import { formatDay } from '@/content/format'
import type { NavSection } from '@/content/navigation'
import { ownPath } from '@/content/own-pages'
import { wordsIn } from '@/content/words'
import { blocksText, getAuthor, listOwnPages, listOwnPagesInFull, listWords } from '@/server/public-data'

import { Frame } from '../../_components/frame'
import { missing } from '../../_components/missing'
import { shared } from '../../_components/shared'

export const revalidate = 60

type Props = { params: Promise<{ own: string[] }> }

/** /site-pages/now is where /now is made (ADR-0035, next.config.ts). */
const load = cache(async (own: string[]) => {
  const pages = await listOwnPagesInFull()
  const href = own.length > 2 ? null : ownPath(own[own.length - 1], own.length === 2 ? own[0] : null)
  return { pages, page: pages.find((page) => page.href === href) }
})

export async function generateStaticParams() {
  return (await listOwnPages()).map((page) => ({ own: page.parent ? [page.parent.slug, page.slug] : [page.slug] }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await load((await params).own)
  return page ? shared(page.href, { title: page.parent ? `${page.title}, ${page.parent.title}` : page.title, description: page.lede ?? undefined }) : {}
}

/** A page the owner made himself: its opening, its parts, and the pages below it. */
export default async function OwnPage({ params }: Props) {
  const [{ page, pages }, author, words] = await Promise.all([load((await params).own), getAuthor(), listWords()])
  if (!page) missing()

  const below = pages.filter((other) => other.parent?.slug === page.slug && !page.parent)
  const beside = page.parent ? pages.filter((other) => other.parent?.slug === page.parent?.slug) : []
  const at = beside.indexOf(page)
  const step = (index: number) => (beside[index] ? { title: beside[index].title, href: beside[index].href } : null)
  const top = page.parent ? pages.find((other) => other.slug === page.parent?.slug) : page
  const section: NavSection | null = top?.place === 'header' ? `own:${top.slug}` : top && top.place !== 'footer' && top.place !== 'nowhere' ? top.place : null

  return (
    <Frame section={section} bleed>
      <article>
        <PageOpening trail={page.parent ? [{ label: page.parent.title, href: page.parent.href }] : []} title={page.title} lede={page.lede} art={roomOpening(page.drawing, null)}>
          {page.updated ? (
            <p className={learningStyles.rowMeta}>
              As of <time dateTime={page.updated.slice(0, 10)}>{formatDay(page.updated)}</time>
            </p>
          ) : null}
        </PageOpening>
        {page.blocks.length > 0 ? (
          <section className={`${learningStyles.band} ${learningStyles.raised}`} data-surface="dark" aria-label={page.title}>
            <div className={learningStyles.wrap}>
              <WordsOnPage words={wordsIn(blocksText(page.blocks), words)} />
              <ExhibitBlocks blocks={page.blocks} citeAs={author ? { author, path: page.href } : null} />
            </div>
          </section>
        ) : null}
        {below.length > 0 ? (
          <Band id="below" title="More on this" surface="paper">
            <ul className={learningStyles.rows}>
              {below.map((other) => (
                <Row key={other.slug} title={other.title} href={other.href}>
                  {other.lede ? <p>{other.lede}</p> : null}
                </Row>
              ))}
            </ul>
          </Band>
        ) : null}
        {page.parent ? <PreviousNext label={`Pages of ${page.parent.title}`} previous={step(at - 1) ?? { title: page.parent.title, href: page.parent.href }} next={step(at + 1)} /> : null}
      </article>
    </Frame>
  )
}
