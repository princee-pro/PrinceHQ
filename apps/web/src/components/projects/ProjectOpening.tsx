import type { ReactNode } from 'react'

import { Drawing } from '@/components/drawing'
import { groundOf, State } from '@/components/drawing/Plate'
import { Breadcrumb } from '@/components/learning'
import type { ProjectFigureKey } from '@/content/project-figures'
import { LAB_ROOMS, labName, objectName, type Standing } from '@/drawing'
import ui from '@/styles/studio.module.css'

import styles from './project-opening.module.css'

type Props = {
  project: { title: string; summary: string | null; figure: ProjectFigureKey | null; standing: Standing; stateNote: string | null; parts: { standing: Standing }[] }
  trail: { label: string; href?: string }[]
  facts: { label: string; value: ReactNode }[]
}

/**
 * How a project opens (ADR-0049): on the ground of its own plate, with its
 * object large. AXIIS opens under its core and the lab with its rooms across
 * the page; the others have the object beside the words, and a design has it
 * on the other side, because it is another kind of thing.
 */
export function ProjectOpening({ project, trail, facts }: Props) {
  const { figure, standing } = project
  const plate = groundOf(figure, standing)
  const light = plate === 'stone'
  const form = !figure ? 'plain' : figure === 'gate' && standing !== 'design' ? 'core' : figure === 'strata' && standing !== 'design' ? 'across' : standing === 'design' ? 'design' : 'beside'
  const drawing =
    form === 'plain' || !figure ? null : form === 'core' ? (
      <Drawing name="core" className={styles.core} soon bleed />
    ) : form === 'across' ? (
      <Drawing name={labName(Object.fromEntries(LAB_ROOMS.flatMap((room, index) => (project.parts[index] ? [[room, project.parts[index].standing]] : []))))} className={styles.across} soon bleed />
    ) : (
      <Drawing name={objectName(figure, standing, light ? 'light' : 'dark')} className={styles.object} soon />
    )
  return (
    <header className={styles.opening} data-plate={plate} data-form={form} data-surface={light ? 'stone' : plate === 'navy' ? 'navy' : 'dark'}>
      <div className={`${ui.wrap} ${styles.sheet}`}>
        <div className={styles.words}>
          <Breadcrumb trail={trail} />
          <h1 className={project.title.length > 20 ? ui.page : styles.name}>{project.title}</h1>
          {project.summary ? <p className={ui.lead}>{project.summary}</p> : null}
          <State standing={standing}>{project.stateNote}</State>
        </div>
        {drawing}
        {facts.length > 0 ? (
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </header>
  )
}
