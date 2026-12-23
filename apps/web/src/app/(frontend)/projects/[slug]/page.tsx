import type { Metadata } from 'next'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries, type SpecimenFact } from '@/components/blocks/ExhibitBlocks'
import { Prose } from '@/components/blocks/Prose'
import { Band, Facts, learningStyles, PageOpening, PreviousNext, Row, SkillLinks } from '@/components/learning'
import { TableOfContents } from '@/components/museum'
import { ProjectFigure } from '@/components/projects/ProjectFigure'
import styles from '@/components/projects/projects.module.css'
import { labelFor, PROJECT_CATEGORIES, PROJECT_NATURES } from '@/content/options'
import { stateOf } from '@/content/projects'
import { getLearning, getProjectBySlug, listProjects, listProjectSlugs, type PublicProject } from '@/server/public-data'

import { missing } from '../../_components/missing'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadProject = cache(getProjectBySlug)

/** Courses shown under "Where the skills came from". The skill pages list them all. */
const SOURCE_LIMIT = 6

export async function generateStaticParams() {
  return (await listProjectSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await loadProject((await params).slug)
  return project ? { title: project.title, description: project.summary ?? undefined } : {}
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

  const [learning, all] = await Promise.all([getLearning(), listProjects()])
  const facts = projectFacts(project)
  const toc = tocEntries(project.blocks)
  const skills = [...new Map([...project.skills, ...project.stack].map((skill) => [skill.slug, skill])).values()]
  const needed = new Set(skills.map((skill) => skill.slug))
  const shared = (source: { skills: string[] }) => source.skills.filter((slug) => needed.has(slug)).length
  const sources = learning.sources
    .filter((source) => source.href && shared(source) > 0)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, SOURCE_LIMIT)

  const siblings = all.filter((item) => (project.gallery === 'flagship' ? item.gallery === 'flagship' : item.gallery !== 'flagship' && item.category === project.category))
  const position = siblings.findIndex((item) => item.slug === project.slug)
  const neighbour = (at: number) => (siblings[at] ? { title: siblings[at].title, href: `/projects/${siblings[at].slug}` } : null)
  const shelf = project.gallery === 'flagship' ? { label: 'Flagships', href: '/projects#flagships-title' } : null
  const category = project.category ? { label: labelFor(PROJECT_CATEGORIES, project.category), href: `/projects#${project.category}` } : null

  return (
    <article>
      <PageOpening
        trail={[{ label: 'Projects', href: '/projects' }, ...(shelf ? [shelf] : category ? [category] : [])]}
        title={project.title}
        lede={project.summary}
      >
        {facts.length > 0 ? <Facts facts={facts} /> : null}
      </PageOpening>

      {project.question || project.figure ? (
        <section className={`${learningStyles.band} ${learningStyles.raised}`} data-surface="dark" aria-labelledby="question-title">
          <div className={`${learningStyles.wrap} ${styles.head}`} data-reveal="">
            <div>
              <h2 id="question-title" className={styles.question}>
                {project.question ?? 'The idea, drawn'}
              </h2>
            </div>
            {project.figure ? <ProjectFigure figure={project.figure} caption /> : null}
          </div>
        </section>
      ) : null}

      {project.blocks.length > 0 || project.body ? (
        <section className={learningStyles.band} data-surface="dark" aria-label="The project in detail">
          <div className={`${learningStyles.wrap} ${styles.body}`}>
            <aside className={styles.aside}>
              <TableOfContents entries={toc} />
            </aside>
            <div>
              {project.body ? <Prose data={project.body} /> : null}
              <ExhibitBlocks blocks={project.blocks} facts={facts} />
            </div>
          </div>
        </section>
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
        <Band id="skills-title" title="Skills it calls on" surface="paper" lede="Each one opens onto the courses that taught it and the other projects that use it.">
          <SkillLinks skills={skills} label="Skills it calls on" />
        </Band>
      ) : null}

      {sources.length > 0 ? (
        <Band id="learned-title" title="Where I learned them" surface="paper" tone="linen">
          <ul className={learningStyles.rows}>
            {sources.map((source) => (
              <Row key={source.id} title={source.title} href={source.href} meta={source.from}>
                {source.topics.length > 0 ? <p>{source.topics.slice(0, 2).join('. ')}.</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}

      <PreviousNext label="Neighbouring projects" previous={neighbour(position - 1)} next={neighbour(position + 1)} />
    </article>
  )
}
