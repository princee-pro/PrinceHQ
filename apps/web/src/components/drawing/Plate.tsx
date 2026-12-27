import Link from 'next/link'

import { STANDING_WORDS } from '@/content/projects'
import type { ProjectFigureKey } from '@/content/project-figures'
import { objectName, type Standing } from '@/drawing'

import styles from './drawing.module.css'
import { Drawing } from './index'

export type PlateGround = 'oxblood' | 'slate' | 'olive' | 'stone' | 'navy' | 'ink' | 'none'
const PLATES: Partial<Record<ProjectFigureKey, PlateGround>> = {
  storefront: 'oxblood',
  'brick-course': 'slate',
  'survey-weights': 'olive',
  ledger: 'stone',
  strata: 'stone',
  gate: 'navy',
}

/** The ground each object lies on. What is only a design lies on none. */
export const groundOf = (figure: ProjectFigureKey | null, standing: Standing): PlateGround => (standing === 'design' ? 'none' : ((figure && PLATES[figure]) ?? 'ink'))

/** In words, beside a mark that is full, half full or ruled: the state of a project or of a part. */
export function State({ standing, children }: { standing: Standing; children?: string | null }) {
  return (
    <span className={styles.state} data-standing={standing}>
      <i aria-hidden="true" />
      {children ?? STANDING_WORDS[standing]}
    </span>
  )
}

export type PlateProject = { slug: string; title: string; figure: ProjectFigureKey | null; standing: Standing; question: string | null; summary: string | null; stateNote: string | null }

/**
 * A project as an object on its own ground (ADR-0049): the drawing says what
 * it turns on and how far it is, the words say the same. The whole plate is
 * one link, and its name is the project's.
 */
export function Plate({ project, size = 'plain', level = 3 }: { project: PlateProject; size?: 'plain' | 'large' | 'small'; level?: 2 | 3 }) {
  const design = project.standing === 'design'
  const plate = groundOf(project.figure, project.standing)
  const Title = `h${level}` as const
  return (
    <article className={styles.plate} data-plate={plate} data-size={size}>
      {project.figure === 'gate' && !design ? (
        <Drawing name="core" className={styles.core} bleed />
      ) : project.figure ? (
        <Drawing name={objectName(project.figure, project.standing, plate === 'stone' ? 'light' : 'dark')} className={styles.object} />
      ) : null}
      <div className={styles.words}>
        <Title className={styles.title}>
          <Link href={`/projects/${project.slug}`}>{project.title}</Link>
        </Title>
        {size !== 'small' && (project.question ?? project.summary) ? <p>{project.question ?? project.summary}</p> : null}
        {design ? <span className={styles.quiet}>{STANDING_WORDS.design}</span> : <State standing={project.standing}>{project.stateNote}</State>}
      </div>
    </article>
  )
}
