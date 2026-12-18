import { createElement, type ReactNode } from 'react'

import type { Identity } from '@/content/home'
import { DISCIPLINES, labelFor, PROJECT_STATUSES } from '@/content/options'
import { resolveExhibit } from '@/server/exhibit-registry'
import type { PublicShowcaseProject } from '@/server/public-data'

import { ArrowLink } from './ArrowLink'
import { Button } from './Button'
import { AxiisPreview } from './previews/AxiisPreview'
import { FxilPreview } from './previews/FxilPreview'
import { VisuallyHidden } from './Section'
import styles from './showcase.module.css'

const IDENTITY_CLASS: Record<Identity, string | undefined> = {
  axiis: styles.axiis,
  fxil: styles.fxil,
  princehq: undefined,
  site: undefined,
}

/** Status and disciplines, as one line of metadata. */
function meta(project: PublicShowcaseProject): string {
  const status = labelFor(PROJECT_STATUSES, project.status)
  const disciplines = project.discipline.map((value) => labelFor(DISCIPLINES, value))
  return [status, ...disciplines].filter(Boolean).join(' · ')
}

/** The project's exhibit, rendered as itself: its own title and its "reconstruction" label stay. */
function ExhibitArt({ exhibitKey }: { exhibitKey: string | null }) {
  const Exhibit = exhibitKey ? resolveExhibit(exhibitKey) : null
  if (!Exhibit) return null
  return <div className={styles.exhibit}>{createElement(Exhibit, { headingLevel: 3 })}</div>
}

/** The compact homepage preview of each identity (DESIGN.md §3.1); the full exhibits stay on /work/[slug]. */
const PREVIEWS: Partial<Record<Identity, () => ReactNode>> = {
  axiis: AxiisPreview,
  fxil: FxilPreview,
}

const MAIN_STACK = 3

type Fact = { term: string; value: string }

/** Two or three facts from the record (DESIGN.md §3.1): role, status, main stack. */
function facts(project: PublicShowcaseProject): Fact[] {
  const stack = (project.stack.length > 0 ? project.stack : project.skills).slice(0, MAIN_STACK).map((skill) => skill.name)
  const status = labelFor(PROJECT_STATUSES, project.status)
  return [
    project.role ? { term: 'Role', value: project.role } : null,
    status ? { term: 'Status', value: status } : null,
    stack.length > 0 ? { term: 'Main stack', value: stack.join(', ') } : null,
  ].filter((fact): fact is Fact => fact !== null)
}

/**
 * A flagship showcase (S1 section 7, DESIGN.md §3.1): a large panel in the
 * project's own palette. The copy comes first, at the top of its column:
 * number and disciplines, title, summary, facts and the action. Beside it
 * (below it on mobile) a compact preview made for the homepage. The panel
 * carries the spotlight; only the decorative plate behind the preview
 * tilts, never a text layer.
 */
export function Showcase({
  project,
  identity,
  index,
  mirrored = false,
}: {
  project: PublicShowcaseProject
  identity: Identity
  index: number
  mirrored?: boolean
}) {
  const titleId = `showcase-${project.slug}`
  const Preview = PREVIEWS[identity]
  const disciplines = project.discipline.map((value) => labelFor(DISCIPLINES, value)).filter(Boolean)
  const classes = [styles.panel, IDENTITY_CLASS[identity] ?? '', mirrored ? styles.mirrored : '', Preview ? '' : styles.textOnly]
    .filter(Boolean)
    .join(' ')
  return (
    <article className={classes} data-spotlight="" data-reveal="" aria-labelledby={titleId}>
      <div className={styles.copy}>
        <p className={styles.meta}>
          <span className={styles.index} aria-hidden="true">
            {String(index).padStart(2, '0')}
          </span>
          {disciplines.join(' · ')}
        </p>
        <h3 id={titleId} className={styles.title}>
          {project.title}
        </h3>
        {project.summary ? <p className={styles.summary}>{project.summary}</p> : null}
        <dl className={styles.facts}>
          {facts(project).map((fact) => (
            <div key={fact.term} className={styles.fact}>
              <dt>{fact.term}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.action}>
          <Button href={`/work/${project.slug}`} variant="secondary" magnetic arrow>
            Open the project<VisuallyHidden>: {project.title}</VisuallyHidden>
          </Button>
        </p>
      </div>
      {Preview ? (
        <div className={styles.art}>
          <div className={styles.plate} data-tilt="" aria-hidden="true" />
          <Preview />
        </div>
      ) : null}
    </article>
  )
}

/**
 * The featured entry (PrinceHQ, S1 section 7): a wide band on paper
 * (DESIGN.md §3.2), the copy narrow and the exhibit wide. The exhibit keeps
 * its own dark plate: its styles are made for the dark surface.
 */
export function FeatureEntry({
  project,
  exhibitKey,
  titleId,
}: {
  project: PublicShowcaseProject
  exhibitKey: string | null
  /** The band's heading: the project's title is the section's h2. */
  titleId: string
}) {
  return (
    <div className={styles.feature} data-reveal="">
      <div className={styles.featureCopy}>
        <p className={styles.meta}>Featured · {meta(project)}</p>
        <h2 id={titleId} className={styles.title}>
          {project.title}
        </h2>
        {project.summary ? <p className={styles.summary}>{project.summary}</p> : null}
        <p className={styles.action}>
          <ArrowLink href={`/work/${project.slug}`}>
            Open the project<VisuallyHidden>: {project.title}</VisuallyHidden>
          </ArrowLink>
        </p>
      </div>
      {exhibitKey ? (
        <div className={styles.featureArt} data-surface="dark">
          <ExhibitArt exhibitKey={exhibitKey} />
        </div>
      ) : null}
    </div>
  )
}
