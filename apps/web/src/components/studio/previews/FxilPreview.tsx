import { stages } from '@/exhibits/fxil-pipeline/data'

import { VisuallyHidden } from '../Section'
import styles from './previews.module.css'

/** How far a stage has come, for its marker; the status itself is always in the text. */
const PROGRESS: Record<string, 'started' | 'open' | 'gated'> = {
  partial: 'started',
  'foundations exist': 'started',
  open: 'open',
  planned: 'open',
  gated: 'gated',
}

/**
 * The FXIL preview for the homepage (DESIGN.md §3.1): the research stages as
 * one rail, each with its letter, name and status, from the exhibit's own
 * data. No chart and no curve: nothing that reads as returns. Labelled as
 * an illustration; the full exhibit stays on the project page.
 */
export function FxilPreview() {
  return (
    <figure className={styles.preview}>
      <figcaption className={styles.label}>
        Illustration<VisuallyHidden>: the FXIL research stages, A to G, with the status of each</VisuallyHidden>
      </figcaption>
      <ol className={styles.rail}>
        {stages.map((stage) => (
          <li key={stage.code} className={styles.stage} data-progress={PROGRESS[stage.status] ?? 'open'}>
            <span className={styles.code}>
              <VisuallyHidden>Stage </VisuallyHidden>
              {stage.code}
            </span>
            <span className={styles.stageName}>
              <VisuallyHidden>: </VisuallyHidden>
              {stage.title}
            </span>
            <span className={`${styles.status} ${styles.compactHidden}`}>
              <VisuallyHidden>. Status: </VisuallyHidden>
              {stage.status}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  )
}
