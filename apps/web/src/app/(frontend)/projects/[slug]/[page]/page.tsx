import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries } from '@/components/blocks/ExhibitBlocks'
import { PartState } from '@/components/blocks/RoomBlocks'
import { ProjectShell, projectStyles as styles } from '@/components/projects/ProjectShell'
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

  const [before, after] = [step(at - 1), step(at + 1)]
  return (
    <ProjectShell
      project={project}
      rooms={pages}
      current={room.slug}
      trail={[{ label: 'Projects', href: '/projects' }, { label: project.title, href: home }]}
      title={room.title}
      lede={room.lede}
      facts={room.state ? [{ label: 'How far this part is', value: <PartState state={room.state} /> }] : []}
      parts={tocEntries(room.blocks)}
    >
      <div>
        <ExhibitBlocks blocks={room.blocks} citeAs={citeAs} />
        <WordsOnPage words={wordsIn(blocksText(room.blocks), words)} />
      </div>
      {citeAs && project.nature === 'research' && !room.blocks.some((block) => block.type === 'material') ? <CitePage author={citeAs.author} year={room.textYear} title={`${project.title}: ${room.title}`} path={citeAs.path} /> : null}
      <nav className={styles.step} aria-label="The page before and the page after">
        {before ? (
          <p>
            <span>Before this</span>
            <Link href={before.href}>{before.title}</Link>
          </p>
        ) : null}
        {after ? (
          <p>
            <span>Next</span>
            <Link href={after.href}>{after.title}</Link>
          </p>
        ) : null}
      </nav>
    </ProjectShell>
  )
}
