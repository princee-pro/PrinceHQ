import Link from 'next/link'

import styles from './bar.module.css'

/**
 * The companion of a guided tour (ADR-0038). It is in every page and hidden;
 * tour.js fills and shows it only for a visitor who started a tour. Without
 * scripts a tour is its own page with links.
 */
export function TourBar() {
  return (
    <aside className={styles.bar} aria-label="Guided tour" data-surface="ink" data-tour-bar="" hidden>
      <div className={styles.inner}>
        <p className={styles.where}>
          <Link data-tour-home="" href="/tours">
            Tour
          </Link>
          <span data-tour-count="" />
        </p>
        <p className={styles.say} data-tour-say="" role="status" />
        <div className={styles.moves}>
          <Link data-tour-back="" href="/tours">
            Back
          </Link>
          <Link data-tour-next="" className={styles.next} href="/tours">
            Next
          </Link>
          <button type="button" data-tour-leave="">
            Leave
          </button>
        </div>
      </div>
      <progress className={styles.progress} data-tour-progress="" max={1} value={0} aria-hidden="true" tabIndex={-1} />
    </aside>
  )
}
