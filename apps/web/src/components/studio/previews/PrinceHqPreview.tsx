import { ledger } from '@/exhibits/princehq-ledger/data'

import { VisuallyHidden } from '../Section'
import styles from './previews.module.css'

/** The owner's own steps: directing the work, and merging it. */
const OWNER_STEPS = new Set(['Owner', 'Owner merges'])

/**
 * The PrinceHQ preview for the homepage (DESIGN.md §3.1): the review and
 * merge workflow from the build ledger's own data, as one rail, with the
 * owner's two steps filled, and from 640 px the workflow's rule beside it.
 * Labelled as an illustration; the full ledger stays on the project page.
 */
export function PrinceHqPreview() {
  const steps = ledger.workflow.steps
  return (
    <figure className={styles.preview}>
      <figcaption className={styles.label}>
        Illustration<VisuallyHidden>: the PrinceHQ review and merge workflow, in {steps.length} steps</VisuallyHidden>
      </figcaption>
      <div className={styles.workflow}>
        <ol className={styles.rail}>
          {steps.map((step, index) => (
            <li key={step} className={styles.stage} data-filled={OWNER_STEPS.has(step) ? '' : undefined}>
              <span className={styles.code}>
                <VisuallyHidden>Step </VisuallyHidden>
                {index + 1}
              </span>
              <span className={styles.stageName}>
                <VisuallyHidden>: </VisuallyHidden>
                {step}
              </span>
            </li>
          ))}
        </ol>
        <p className={`${styles.rule} ${styles.compactHidden}`}>{ledger.workflow.rule}</p>
      </div>
    </figure>
  )
}
