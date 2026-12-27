import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries, type SpecimenFact } from '@/components/blocks/ExhibitBlocks'
import { Prose } from '@/components/blocks/Prose'
import { Band, ConnectionMap, Facts, learningStyles, PageOpening, PreviousNext, Row } from '@/components/learning'
import { projectOpening } from '@/components/openings'
import { FigureExplorer } from '@/components/projects/FigureExplorer'
import styles from '@/components/projects/projects.module.css'
import { RoomTabs } from '@/components/projects/RoomTabs'
import { SectionTabs } from '@/components/studio'
import { WordsOnPage } from '@/components/words/WordsOnPage'
import { compareHref } from '@/content/compare'
import { numberInWords, plainList } from '@/content/format'
import { neighbourhood } from '@/content/learning-map'
import { labelFor, PROJECT_CATEGORIES_SHORT, PROJECT_NATURES } from '@/content/options'
import { wordsIn } from '@/content/words'
import { readNext, standing, stateOf } from '@/content/projects'
import { blocksText, getAuthor, getLearning, getProjectBySlug, listProjects, listProjectSlugs, listRooms, listWords, type PublicProject } from '@/server/public-data'

import { CitePage } from '../../_components/CitePage'
import { missing } from '../../_components/missing'
import { shared } from '../../_components/shared'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadProject = cache(getProjectBySlug)

export async function generateStaticParams() {
  return (await listProjectSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await loadProject((await params).slug)
  return project ? shared(`/projects/${project.slug}`, { title: project.title, description: project.summary ?? undefined }) : {}
}

function projectFacts(project: PublicProject): SpecimenFact[] {
  const state = stateOf(project)
  return [
    ...(project.nature ? [{ label: 'Kind', value: labelFor(PROJECT_NATURES, project.nature) }] : []),
    ...(state ? [{ label: 'Where it stands', value: state }] : []),
    ...(project.role ? [{ label: 'Role', value: project.role }] : []),
    ...(project.stack.length > 0 ? [{ label: project.nature === 'design-study' ? 'Planned with' : 'Built with', value: project.stack.map((skill) => skill.name).join(', ') }] : []),
    ...(project.organizations.length > 0 ? [{ label: 'For', value: project.organizations.map((organization) => organization.name).join(', ') }] : []),
  ]
}

/** A project's page (ADR-0019). Every section comes from its record; an empty one is left out. */
export default async function ProjectPage({ params }: Props) {
  const project = await loadProject((await params).slug)
  if (!project) missing()

  const [learning, all, rooms, author, words] = await Promise.all([getLearning(), listProjects(), listRooms(project.slug), getAuthor(), listWords()])
  const citeAs = author ? { author, path: `/projects/${project.slug}` } : null
  const facts = projectFacts(project)
  const toc = tocEntries(project.blocks)
  const skills = [...new Map([...project.skills, ...project.stack].map((skill) => [skill.slug, skill])).values()]
  const near = neighbourhood(skills, learning.sources, learning.uses, { leave: [project.slug] })
  const next = readNext({ ...project, skills }, all, project.related.map((related) => related.slug))

  const siblings = all.filter((item) => (project.gallery === 'flagship' ? item.gallery === 'flagship' : item.gallery !== 'flagship' && item.category === project.category))
  const position = siblings.findIndex((item) => item.slug === project.slug)
  const neighbour = (at: number) => (siblings[at] ? { title: siblings[at].title, href: `/projects/${siblings[at].slug}` } : null)
  const shelf = project.gallery === 'flagship' ? { label: 'Flagships', href: '/projects#wall' } : null
  const category = project.category ? { label: labelFor(PROJECT_CATEGORIES_SHORT, project.category), href: `/projects?field=${project.category}#kinds-title` } : null

  return (
    <article className={styles.room} data-identity={project.identity ?? undefined}>
      <PageOpening
        trail={[{ label: 'Projects', href: '/projects' }, ...(shelf ? [shelf] : category ? [category] : [])]}
        title={project.title}
        lede={project.summary}
        art={project.figure ? projectOpening(project.figure) : null}
      >
        {facts.length > 0 ? <Facts facts={facts} /> : null}
      </PageOpening>

      {rooms.length > 0 ? (
        <RoomTabs project={project} rooms={rooms} current={null} />
      ) : (
        <SectionTabs
          label="On this page"
          here={{ title: project.title, href: '#main' }}
          tabs={[
            ...(project.question || project.figure ? [{ label: 'The question', href: '#question-title' }] : []),
            ...toc.map((entry) => ({ label: entry.label, href: `#${entry.id}` })),
            ...(project.links.length > 0 ? [{ label: 'Links', href: '#links-title' }] : []),
            ...(skills.length > 0 ? [{ label: 'Connections', href: '#connections-title' }] : []),
            ...(next.length > 0 ? [{ label: 'Read next', href: '#next-title' }] : []),
          ]}
        />
      )}

      {project.question || project.figure ? (
        <section className={`${learningStyles.band} ${learningStyles.raised}`} data-surface="dark" aria-labelledby="question-title">
          <div className={learningStyles.wrap} data-reveal="">
            <h2 id="question-title" className={styles.question}>
              {project.question ?? 'The idea, drawn'}
            </h2>
            {project.figure ? <FigureExplorer figure={project.figure} parts={project.figureParts} /> : null}
          </div>
        </section>
      ) : null}

      {project.blocks.length > 0 || project.body ? (
        <section className={learningStyles.band} data-surface="dark" aria-label="The project in detail">
          <div className={learningStyles.wrap}>
            <WordsOnPage words={wordsIn(blocksText(project.blocks), words)} />
            {project.body ? <Prose data={project.body} /> : null}
            <ExhibitBlocks blocks={project.blocks} facts={facts} citeAs={citeAs} />
          </div>
        </section>
      ) : null}

      {rooms.length > 0 ? (
        <Band id="rooms-title" title="Go further in" tone="raised" lede={`${project.title} has ${rooms.length === 1 ? 'one more page' : `${numberInWords(rooms.length)} more pages`}. Start anywhere.`}>
          <ol className={styles.doors}>
            {rooms.map((room) => (
              <li key={room.slug}>
                <Link href={`/projects/${project.slug}/${room.slug}`}>
                  <b>{room.title}</b>
                  {room.lede ? <span>{room.lede}</span> : null}
                </Link>
              </li>
            ))}
          </ol>
        </Band>
      ) : null}

      {project.links.length > 0 ? (
        <Band id="links-title" title="See it for yourself" surface="paper" tone="linen">
          <ul className={styles.links}>
            {project.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </Band>
      ) : null}

      {skills.length > 0 ? (
        <Band
          id="connections-title"
          title="What it is connected to"
          surface="paper"
          lede="The skills it calls on, the courses that taught them, and where else I use them. Point at anything to follow its line."
        >
          <ConnectionMap map={near} titles={{ left: 'Where I learned them', middle: 'Skills it calls on', right: 'Also used in' }} />
        </Band>
      ) : null}

      {next.length > 0 ? (
        <Band id="next-title" title="Read next" surface="paper" tone="linen">
          <ul className={learningStyles.rows}>
            {next.map(({ project: other, shared }) => (
              <Row key={other.slug} title={other.title} href={`/projects/${other.slug}`} meta={standing(other)}>
                {other.question ?? other.summary ? <p>{other.question ?? other.summary}</p> : null}
                {shared.length > 0 ? <p className={learningStyles.rowMeta}>Both need {plainList(shared.slice(0, 4))}.</p> : null}
              </Row>
            ))}
          </ul>
          <p className={learningStyles.after}>
            <Link href={compareHref([project.slug, ...next.slice(0, 2).map(({ project: other }) => other.slug)])} rel="nofollow">
              See {plainList([project.title, ...next.slice(0, 2).map(({ project: other }) => other.title)])} side by side
            </Link>
          </p>
        </Band>
      ) : null}

      {citeAs && project.nature === 'research' && !project.blocks.some((block) => block.type === 'material') ? (
        <CitePage author={citeAs.author} year={project.textYear} title={project.title} path={citeAs.path} />
      ) : null}

      <PreviousNext label="Neighbouring projects" previous={neighbour(position - 1)} next={neighbour(position + 1)} />
    </article>
  )
}
