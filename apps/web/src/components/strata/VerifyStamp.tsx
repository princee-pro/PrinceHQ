import { useId } from 'react'

import styles from './stamp.module.css'

/**
 * The round "Verify at source" stamp (P2-04, Atrium and Archive references).
 * Decorative: the link around it carries the words a screen reader needs.
 * `tone`: "lamp" in the Atrium, "stamp" (the archive's red) on index cards.
 */
export function VerifyStamp({ tone = 'lamp' }: { tone?: 'lamp' | 'stamp' }) {
  const ring = `${useId()}-ring`
  return (
    <svg className={styles.stamp} data-tone={tone} viewBox="0 0 260 260" fill="none" aria-hidden="true" focusable="false">
      <circle className={styles.ring} cx="130" cy="130" r="122" strokeWidth="2" />
      <circle className={styles.ring} cx="130" cy="130" r="112" />
      <circle className={styles.ring} cx="130" cy="130" r="74" />
      <defs>
        <path id={ring} d="M130 130 m-93 0 a93 93 0 1 1 186 0 a93 93 0 1 1 -186 0" />
      </defs>
      <text className={styles.circular}>
        <textPath href={`#${ring}`}>VERIFIED AT SOURCE · NOTHING ON CREDIT ·</textPath>
      </text>
      <text className={styles.word} x="130" y="122" textAnchor="middle">
        Verify
      </text>
      <text className={styles.small} x="130" y="152" textAnchor="middle">
        ↗ AT SOURCE
      </text>
    </svg>
  )
}
