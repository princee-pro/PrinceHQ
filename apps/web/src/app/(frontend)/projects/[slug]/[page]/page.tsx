import type { Metadata } from 'next'
import { cache } from 'react'

import { ExhibitBlocks } from '@/components/blocks/ExhibitBlocks'
import { PartState } from '@/components/blocks/RoomBlocks'
import { learningStyles, PageOpening, PreviousNext } from '@/components/learning'
import { roomOpening } from '@/components/openings'
import styles from '@/components/projects/projects.module.css'
import { RoomTabs } from '@/components/projects/RoomTabs'
import { WordsOnPage } from '@/components/words/WordsOnPage'
import { wordsIn } from '@/content/words'
import { blocksText, getAuthor, getProjectBySlug, listRooms, listRoomsInFull, listWords } from '@/server/public-data'

import { CitePage } from '../../../_components/CitePage'
import { missing } from '../../../_components/missing'
import { shared } from '../../../_components/shared'

export const revalidate = 60

type Props = { params: Promise<{ slug: string; page: string }> }

const load = cache(async (slug: string, page: string) => {
  const [project, rooms] = await Promise.all([getProjectBySlug(slug), listRoomsInFull()])
  const pages = rooms.filter((room) => room.project === slug)
  return { project, pages, at: pages.findIndex((room) => room.slug === page) }
})

export async function generateStaticParams() {
  return (await listRooms()).map((room) => ({ slug: room.project, page: room.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params
  const { pages, at } = await load(slug, page)
  const room = pages[at]
  return room ? shared(`/projects/${slug}/${page}`, { title: `${room.title}, ${room.projectTitle}`, description: room.lede ?? undefined }) : {}
}

/** One page of a project's room (ADR-0021). Its tabs are the pages of the room, its parts are blocks. */
export default async function RoomPage({ params }: Props) {
  const { slug, page } = await params
  const [{ project, pages, at }, author, words] = await Promise.all([load(slug, page), getAuthor(), listWords()])
  const room = pages[at]
  if (!project || !room) missing()

  const home = `/projects/${project.slug}`
  const citeAs = author ? { author, path: `${home}/${room.slug}` } : null
  const step = (index: number) => {
    if (index === -1) return { title: 'Overview', href: home }
    const other = pages[index]
    return other ? { title: other.title, href: `${home}/${other.slug}` } : null
  }

  return (
    <article className={styles.room} data-identity={project.identity ?? undefined}>
      <PageOpening trail={[{ label: 'Projects', href: '/projects' }, { label: project.title, href: home }]} title={room.title} lede={room.lede} art={roomOpening(room.drawing, project.figure)}>
        {room.state ? (
          <p className={styles.roomState}>
            <PartState state={room.state} />
          </p>
        ) : null}
      </PageOpening>
      <RoomTabs project={project} rooms={pages} current={room.slug} />
      <section className={`${learningStyles.band} ${learningStyles.raised}`} data-surface="dark" aria-label={room.title}>
        <div className={learningStyles.wrap}>
          <WordsOnPage words={wordsIn(blocksText(room.blocks), words)} />
          <ExhibitBlocks blocks={room.blocks} citeAs={citeAs} />
        </div>
      </section>
      {citeAs && project.nature === 'research' && !room.blocks.some((block) => block.type === 'material') ? (
        <CitePage author={citeAs.author} year={room.textYear} title={`${project.title}: ${room.title}`} path={citeAs.path} />
      ) : null}
      <PreviousNext label={`Pages of ${project.title}`} previous={step(at - 1)} next={step(at + 1) ?? { title: 'All projects', href: '/projects' }} />
    </article>
  )
}
