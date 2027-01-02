import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries } from '@/components/blocks/ExhibitBlocks'
import { Prose } from '@/components/blocks/Prose'
import { kit } from '@/components/kit'
import { projectFacts, ProjectShell, projectStyles as styles } from '@/components/projects/ProjectShell'
import { WordsOnPage } from '@/components/words/WordsOnPage'
import { labelFor, PROJECT_CATEGORIES_SHORT } from '@/content/options'
import { readNext } from '@/content/projects'
import { RESEARCH_KINDS } from '@/content/research'
import { wordsIn } from '@/content/words'
import { ChartPlot } from '@/figures/ChartFigure'
import { blocksText, getAuthor, getProjectBySlug, listProjects, listProjectSlugs, listPublications, listRooms, listWords } from '@/server/public-data'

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

/** A project's overview (ADR-0019, ADR-0050). Every part comes from its record; an empty one is left out. */
export default async function ProjectPage({ params }: Props) {
  const project = await loadProject((await params).slug)
  if (!project) missing()

  const [all, rooms, author, words, publications] = await Promise.all([listProjects(), listRooms(project.slug), getAuthor(), listWords(), listPublications()])
  const citeAs = author ? { author, path: `/projects/${project.slug}` } : null
  const skills = [...new Map([...project.skills, ...project.stack].map((skill) => [skill.slug, skill])).values()]
  const next = readNext({ ...project, skills }, all, project.related.map((related) => related.slug))
  const research = publications.filter((item) => item.projects.some((related) => related.slug === project.slug))
  const category = project.category ? { label: labelFor(PROJECT_CATEGORIES_SHORT, project.category), href: `/projects?field=${project.category}#kinds-title` } : null

  return (
    <ProjectShell
      project={project}
      rooms={rooms}
      current={null}
      trail={[{ label: 'Projects', href: '/projects' }, ...(category ? [category] : [])]}
      title={project.title}
      lede={project.summary}
      facts={projectFacts(project)}
      parts={[
        ...tocEntries(project.blocks),
        ...(research.length > 0 ? [{ id: 'research-title', label: 'Related research' }] : []),
        ...(rooms.length > 0 ? [{ id: 'pages-title', label: 'More about it' }] : []),
      ]}
    >
      {project.blocks.length > 0 || project.body ? (
        <div className={styles.text}>
          {project.body ? <Prose data={project.body} /> : null}
          <ExhibitBlocks blocks={project.blocks} facts={[]} citeAs={citeAs} />
          <WordsOnPage words={wordsIn(blocksText(project.blocks), words)} />
        </div>
      ) : null}

      {research.length > 0 ? (
        <section className={styles.part} aria-labelledby="research-title">
          <h2 className={kit.h2} id="research-title">
            Related research
          </h2>
          {research.slice(0, 2).map((item) => (
            <article key={item.slug} className={styles.research}>
              <div>
                <p className={kit.label}>{labelFor(RESEARCH_KINDS, item.kind)}</p>
                <h3 className={`${kit.h4} ${kit.name}`}>
                  <Link href={`/research/${item.slug}`}>{item.title}</Link>
                </h3>
                <p className={kit.small}>{item.finding ?? item.abstract}</p>
              </div>
              {item.chart ? <ChartPlot chart={item.chart} bare /> : null}
            </article>
          ))}
        </section>
      ) : null}

      {rooms.length > 0 ? (
        <section className={styles.part} aria-labelledby="pages-title">
          <h2 className={kit.h2} id="pages-title">
            More about {project.title}
          </h2>
          <ul className={styles.links}>
            {rooms.map((room) => (
              <li key={room.slug}>
                <Link href={`/projects/${project.slug}/${room.slug}`}>{room.label}</Link>
                {room.lede ? <p>{room.lede}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {skills.length > 0 ? (
        <section className={styles.part} aria-labelledby="skills-title">
          <h2 className={kit.h4} id="skills-title">
            Skills it uses
          </h2>
          <p className={styles.skills}>
            {skills.map((skill, index) => (
              <span key={skill.slug}>
                {index > 0 ? ', ' : ''}
                <Link href={`/skills/${skill.slug}`}>{skill.name}</Link>
              </span>
            ))}
          </p>
        </section>
      ) : null}

      {citeAs && project.nature === 'research' && !project.blocks.some((block) => block.type === 'material') ? <CitePage author={citeAs.author} year={project.textYear} title={project.title} path={citeAs.path} /> : null}

      {next.length > 0 ? (
        <nav className={styles.step} aria-label="Related projects">
          {next.slice(0, 2).map(({ project: other, shared: both }) => (
            <p key={other.slug}>
              <span>{both.length > 0 ? `Also uses ${both.slice(0, 2).join(' and ')}` : 'Related project'}</span>
              <Link href={`/projects/${other.slug}`}>{other.title}</Link>
            </p>
          ))}
        </nav>
      ) : null}
    </ProjectShell>
  )
}
