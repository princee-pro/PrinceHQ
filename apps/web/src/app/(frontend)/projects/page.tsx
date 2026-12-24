import type { Metadata } from 'next'
import Link from 'next/link'

import { Band, PageOpening } from '@/components/learning'
import { projectsOpening } from '@/components/openings'
import { ProjectFigure } from '@/components/projects/ProjectFigure'
import styles from '@/components/projects/projects.module.css'
import { RoomLinks } from '@/components/projects/RoomLinks'
import { SectionTabs } from '@/components/studio'
import { labelFor, PROJECT_CATEGORIES, PROJECT_CATEGORIES_SHORT, PROJECT_NATURES } from '@/content/options'
import { standing } from '@/content/projects'
import { getWings, listHomeProjects, listProjects, listRooms, type PublicProjectCard, type PublicRoomCard } from '@/server/public-data'

import { optionValue, type SearchParams } from '../_components/query'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Two systems in active development, and a library of data, software and AI projects, each with the question it asks.',
}

const ABOUT: Record<string, string> = {
  'data-science': 'Surveys, prices, programmes and sales: what the numbers can support, and where they stop.',
  'software-engineering': 'Systems people use every day, and the parts of them nobody sees when they work.',
  'ai-ml': 'Models that have to show their evidence, and know when to hand the decision to a person.',
}

function Flagship({ project, rooms }: { project: PublicProjectCard; rooms: PublicRoomCard[] }) {
  return (
    <li className={styles.flagship}>
      <div>{project.figure ? <ProjectFigure figure={project.figure} /> : null}</div>
      <div className={styles.flagshipBody}>
        <h3 className={styles.flagshipTitle}>
          <Link href={`/projects/${project.slug}`}>{project.title}</Link>
        </h3>
        {project.summary ? <p>{project.summary}</p> : null}
        {standing(project) ? <span className={styles.state}>{standing(project)}</span> : null}
        <RoomLinks rooms={rooms} project={project} />
      </div>
    </li>
  )
}

function Entry({ project }: { project: PublicProjectCard }) {
  return (
    <li className={styles.entry}>
      {project.figure ? (
        <div className={styles.entryFigure}>
          <ProjectFigure figure={project.figure} />
        </div>
      ) : null}
      <h3 className={styles.entryTitle}>
        <Link href={`/projects/${project.slug}`}>{project.title}</Link>
      </h3>
      {project.question ?? project.summary ? <p className={styles.entryQuestion}>{project.question ?? project.summary}</p> : null}
      {standing(project) ? <p className={styles.state}>{standing(project)}</p> : null}
    </li>
  )
}

/**
 * Every project (ADR-0019): the flagships, then the library by category. The
 * kind filter is a query string, so it works without JavaScript.
 */
export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const nature = optionValue(await searchParams, 'kind', PROJECT_NATURES)
  const [wings, all, detailed, rooms] = await Promise.all([getWings(), listProjects(), listHomeProjects(), listRooms()])
  const flagships = all.filter((project) => project.gallery === 'flagship')
  const library = all.filter((project) => project.gallery !== 'flagship')
  const kinds = PROJECT_NATURES.filter((option) => library.some((project) => project.nature === option.value))
  const shown = nature ? library.filter((project) => project.nature === nature) : library
  const shelves = [
    ...PROJECT_CATEGORIES.map((category) => ({
      id: category.value,
      title: category.label,
      lede: ABOUT[category.value],
      projects: shown.filter((project) => project.category === category.value),
    })),
    { id: 'more', title: 'Also in progress', lede: undefined, projects: shown.filter((project) => !project.category) },
  ].filter((shelf) => shelf.projects.length > 0)

  return (
    <>
      <PageOpening
        trail={[]}
        title="Projects"
        lede={wings.work.intro ?? 'What I am building, what I am researching, and what I have designed and not built yet. Each page says which of the three it is.'}
        art={
          wings.work.drawing
            ? projectsOpening(detailed.map((project) => ({ slug: project.slug, figure: project.figure, skills: [...project.skills, ...project.stack].map((skill) => skill.slug) })))
            : null
        }
      />

      <SectionTabs
        label="On this page"
        here={{ title: 'Projects', href: '#main' }}
        tabs={[
          ...(flagships.length > 0 && !nature ? [{ label: 'Flagships', href: '#flagships-title' }] : []),
          ...(kinds.length > 1 ? [{ label: 'Library', href: '#kinds-title' }] : []),
          ...shelves.map((shelf) => ({ label: labelFor(PROJECT_CATEGORIES_SHORT, shelf.id) || shelf.title, href: `#${shelf.id}` })),
        ]}
      />

      {flagships.length > 0 && !nature ? (
        <Band id="flagships-title" title="Flagships" tone="raised" lede="The larger systems, both still being built. Everything else on this page is smaller on purpose.">
          <ul className={styles.flagships}>
            {flagships.map((project) => (
              <Flagship key={project.slug} project={project} rooms={rooms} />
            ))}
          </ul>
        </Band>
      ) : null}

      {kinds.length > 1 ? (
        <Band id="kinds-title" title="The library" surface="paper" lede="A design study is a system I have worked out on paper: the problem, the architecture, the limits. It is not running software, and its page says so.">
          <nav className={styles.kinds} aria-label="Show one kind of project">
            <Link href="/projects#kinds-title" aria-current={nature ? undefined : 'true'}>
              Everything ({library.length})
            </Link>
            {kinds.map((option) => (
              <Link key={option.value} href={`/projects?kind=${option.value}#kinds-title`} aria-current={nature === option.value ? 'true' : undefined}>
                {option.label} ({library.filter((project) => project.nature === option.value).length})
              </Link>
            ))}
          </nav>
        </Band>
      ) : null}

      {shelves.map((shelf, index) => (
        <Band key={shelf.id} id={shelf.id} title={shelf.title} surface="paper" tone={index % 2 === 0 ? 'linen' : undefined} lede={shelf.lede}>
          <ul className={styles.shelf}>
            {shelf.projects.map((project) => (
              <Entry key={project.slug} project={project} />
            ))}
          </ul>
        </Band>
      ))}
    </>
  )
}
