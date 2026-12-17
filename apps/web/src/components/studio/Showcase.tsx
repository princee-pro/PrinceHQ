import { createElement } from 'react'

import type { Identity } from '@/content/home'
import { DISCIPLINES, labelFor, PROJECT_STATUSES } from '@/content/options'
import { resolveExhibit } from '@/server/exhibit-registry'
import type { PublicShowcaseProject } from '@/server/public-data'

import { ArrowLink } from './ArrowLink'
import { Button } from './Button'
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

/**
 * A flagship showcase (S1 section 7): a large panel in the project's own
 * palette, copy on one side and the project's exhibit on the other. The
 * panel carries the spotlight; only the decorative plate behind the exhibit
 * tilts, never a text layer.
 */
export function Showcase({
  project,
  exhibitKey,
  identity,
  index,
  mirrored = false,
}: {
  project: PublicShowcaseProject
  exhibitKey: string | null
  identity: Identity
  index: number
  mirrored?: boolean
}) {
  const titleId = `showcase-${project.slug}`
  const classes = [styles.panel, IDENTITY_CLASS[identity] ?? '', mirrored ? styles.mirrored : '', exhibitKey ? '' : styles.textOnly]
    .filter(Boolean)
    .join(' ')
  return (
    <article className={classes} data-spotlight="" data-reveal="" aria-labelledby={titleId}>
      <div className={styles.copy}>
        <p className={styles.index} aria-hidden="true">
          {String(index).padStart(2, '0')}
        </p>
        <p className={styles.meta}>{meta(project)}</p>
        <h3 id={titleId} className={styles.title}>
          {project.title}
        </h3>
        {project.summary ? <p className={styles.summary}>{project.summary}</p> : null}
        <p className={styles.action}>
          <Button href={`/work/${project.slug}`} variant="secondary" magnetic arrow>
            Open the project<VisuallyHidden>: {project.title}</VisuallyHidden>
          </Button>
        </p>
      </div>
      {exhibitKey ? (
        <div className={styles.art}>
          <div className={styles.plate} data-tilt="" aria-hidden="true" />
          <ExhibitArt exhibitKey={exhibitKey} />
        </div>
      ) : null}
    </article>
  )
}

/**
 * The featured entry (PrinceHQ, S1 section 7): a wide band in the site's
 * own palette, the copy narrow and the exhibit wide.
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
      <ExhibitArt exhibitKey={exhibitKey} />
    </div>
  )
}
