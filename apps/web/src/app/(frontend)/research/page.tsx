import Link from 'next/link'

import { Drawing } from '@/components/drawing'
import { Band, ConnectionMap, PageOpening, Row, learningStyles as styles } from '@/components/learning'
import { researchOpening } from '@/components/openings'
import { RoomLinks } from '@/components/projects/RoomLinks'
import projects from '@/components/projects/projects.module.css'
import { SectionTabs } from '@/components/studio'
import { neighbourhood } from '@/content/learning-map'
import { standing } from '@/content/projects'
import { objectName } from '@/drawing'
import { getLearning, getWings, listHomeProjects, listRooms, type PublicHomeProject } from '@/server/public-data'

import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/research', {
  title: 'Research',
  description: 'The questions I am working on, the methods behind them, and what I may not claim yet.',
})

const isResearch = (project: PublicHomeProject): boolean => project.nature === 'research' || project.discipline.includes('research')

/**
 * Research (ADR-0020): the questions first, then the designs that have not
 * been run, the rules, and the methods with where they were learned. Every
 * entry is a project the owner filed under research.
 */
export default async function ResearchPage() {
  const [wings, all, learning, rooms] = await Promise.all([getWings(), listHomeProjects(), getLearning(), listRooms()])
  const research = all.filter(isResearch)
  const open = research.filter((project) => project.nature !== 'design-study')
  const designs = research.filter((project) => project.nature === 'design-study')
  // The methods: the data and AI skills the open questions call on.
  const methods = [...new Map(open.flatMap((project) => [...project.skills, ...project.stack]).map((skill) => [skill.slug, skill])).values()].filter((skill) =>
    skill.groups.some((group) => group === 'data-science' || group === 'ai-ml'),
  )
  const near = neighbourhood(methods, learning.sources, learning.uses, { limit: 12 })

  return (
    <>
      <PageOpening
        trail={[]}
        title="Research"
        lede={wings.research.intro ?? 'The questions I am working on, how I work on them, and what I may not claim yet.'}
        art={wings.research.drawing ? researchOpening() : null}
      />
      <SectionTabs
        label="On this page"
        here={{ title: 'Research', href: '#main' }}
        tabs={[
          ...(open.length > 0 ? [{ label: 'Open questions', href: '#questions-title' }] : []),
          ...(wings.researchRules.length > 0 ? [{ label: 'Rules', href: '#rules-title' }] : []),
          ...(methods.length > 0 ? [{ label: 'Methods', href: '#methods-title' }] : []),
          ...(designs.length > 0 ? [{ label: 'Designed, not run', href: '#designs-title' }] : []),
        ]}
      />

      {open.length > 0 ? (
        <Band id="questions-title" title="Open questions" surface="paper" lede="Neither has an answer yet. Each page says what exists, what has been checked, and what has not.">
          <ul className={projects.flagships}>
            {open.map((project) => (
              <li key={project.slug} className={projects.flagship}>
                <div>{project.figure ? <Drawing name={objectName(project.figure, project.standing, 'light')} /> : null}</div>
                <div className={projects.flagshipBody}>
                  <h3 className={projects.entryTitle}>
                    <Link href={`/projects/${project.slug}`}>{project.question ?? project.title}</Link>
                  </h3>
                  <p>{project.summary}</p>
                  <span className={projects.state}>{[project.title, standing(project)].filter(Boolean).join('. ')}</span>
                  <RoomLinks rooms={rooms} project={project} />
                </div>
              </li>
            ))}
          </ul>
        </Band>
      ) : null}

      {wings.researchRules.length > 0 ? (
        <Band id="rules-title" title="How I try not to fool myself" tone="raised">
          <ul className={styles.rows}>
            {wings.researchRules.map(({ rule, why }) => (
              <Row key={rule} title={rule} href={null}>
                {why ? <p>{why}</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}

      {methods.length > 0 ? (
        <Band id="methods-title" title="The methods" surface="paper" tone="linen" lede="Where I learned each one, and everything else that uses it.">
          <ConnectionMap map={near} titles={{ left: 'Learned in', middle: 'Method', right: 'Used in' }} />
        </Band>
      ) : null}

      {designs.length > 0 ? (
        <Band id="designs-title" title="Designed, not run" surface="paper" lede="Studies and tools worked out on paper. They are here for the question, not for a result.">
          <ul className={styles.rows}>
            {designs.map((project) => (
              <Row key={project.slug} title={project.title} href={`/projects/${project.slug}`} meta={standing(project)}>
                {project.question ?? project.summary ? <p>{project.question ?? project.summary}</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}
    </>
  )
}
