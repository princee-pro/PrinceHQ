import Link from 'next/link'

import { PageOpening } from '@/components/learning'
import styles from '@/components/tours/tours.module.css'
import { minutesOf, shortWay } from '@/content/tours'
import { listTours } from '@/server/public-data'

import { missing } from '../_components/missing'
import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/tours', { title: 'Guided tours', description: 'Short ways through this site for a recruiter, an engineer, a researcher, a teacher or somebody to work with.' })

/** Every tour with its line of stops (ADR-0038). */
export default async function ToursPage() {
  const tours = await listTours()
  if (tours.length === 0) missing()
  return (
    <>
      <PageOpening trail={[]} title="What brings you here?" lede="Choose the sentence that fits. The tour shows you what matters for it, says what to look at on each page, and can be left at any point. Filled stops are the short way." />
      <section className={styles.list} data-surface="dark" aria-label="The tours">
        <div className={styles.wrap}>
          {tours.map((tour) => {
            const short = shortWay(tour.stops)
            return (
              <article key={tour.slug} className={styles.tour}>
                <div>
                  <h2>
                    <Link href={tour.href}>{tour.title}</Link>
                  </h2>
                  <p>
                    {tour.question} About {minutesOf(tour.stops)} minutes{short ? `, or ${minutesOf(short)} the short way` : ''}.
                  </p>
                </div>
                <ol className={styles.line} aria-label={`Stops of the tour: ${tour.title}`}>
                  {tour.stops.map((stop, index) => (
                    <li key={`${stop.href}-${index}`} data-short={stop.short && short ? '' : undefined}>
                      {stop.title}
                    </li>
                  ))}
                </ol>
              </article>
            )
          })}
        </div>
      </section>
    </>
  )
}
