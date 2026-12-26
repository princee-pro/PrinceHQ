import Link from 'next/link'

import { minutesOf, TOURS_HREF } from '@/content/tours'
import type { Tour } from '@/server/public-data'

import styles from './tours.module.css'

/**
 * "What brings you here?" on the homepage (ADR-0038): the visitors' own
 * sentences, one after the other like a paragraph. The one under the pointer
 * or the focus shows its question; that is the stylesheet's work.
 */
export function TourDoors({ tours }: { tours: Tour[] }) {
  return (
    <section className={styles.doors} data-surface="dark" id="tours" aria-labelledby="tours-title">
      <div className={styles.wrap}>
        <h2 id="tours-title">What brings you here?</h2>
        <ul className={styles.sentences}>
          {tours.map((tour) => (
            <li key={tour.slug}>
              <Link href={tour.href} aria-describedby={`door-${tour.slug}`}>
                {tour.title}.
              </Link>
              <span className={styles.question} id={`door-${tour.slug}`}>
                {tour.question} <span>{tour.stops.length === 1 ? '1 stop' : `${tour.stops.length} stops`}, about {minutesOf(tour.stops)} minutes.</span>
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.free}>
          Each is a short way through this site. Leave it when you like, and it waits for you. <Link href={TOURS_HREF}>See all the stops</Link>
        </p>
      </div>
    </section>
  )
}
