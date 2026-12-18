import { layers, nodes } from '@/exhibits/axiis-architecture/data'

import { VisuallyHidden } from '../Section'
import styles from './previews.module.css'

const GATE = 'approval'
const MODULES_PER_BAND = 3

/**
 * The AXIIS preview for the homepage (DESIGN.md §3.1): the system's real
 * layers as stacked bands, up to three named modules in each, and the
 * approval gate marked where it sits. A simplified drawing made from the
 * exhibit's own data, labelled as an illustration; the full exhibit stays
 * on the project page.
 */
export function AxiisPreview() {
  return (
    <figure className={styles.preview}>
      <figcaption className={styles.label}>
        Illustration<VisuallyHidden>: the AXIIS layers, from interfaces to substrate, and the approval gate</VisuallyHidden>
      </figcaption>
      <ol className={styles.bands}>
        {layers.map((layer) => (
          <li key={layer.name} className={styles.band}>
            <span className={styles.bandName}>{layer.name}</span>
            <ul className={`${styles.modules} ${styles.compactHidden}`}>
              {layer.members
                .filter((member) => member !== GATE)
                .slice(0, MODULES_PER_BAND)
                .map((member) => (
                  <li key={member} className={styles.module}>
                    {nodes[member].label}
                  </li>
                ))}
            </ul>
            {layer.members.includes(GATE) ? <p className={styles.gate}>{nodes[GATE].label}</p> : null}
          </li>
        ))}
      </ol>
    </figure>
  )
}
