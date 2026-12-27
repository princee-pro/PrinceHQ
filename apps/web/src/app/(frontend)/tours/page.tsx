import Link from 'next/link'

import { PageOpening } from '@/components/learning'
import styles from '@/components/tours/tours.module.css'
import { plural } from '@/content/format'
import { minutesOf, shortWay } from '@/content/tours'
import { getLearning, listSkillTours, listTours } from '@/server/public-data'

import { missing } from '../_components/missing'
import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/tours', { title: 'Guided tours', description: 'Short ways through this site for a recruiter, an engineer, a researcher, a teacher or somebody to work with.' })

/** Every tour with its line of stops (ADR-0038). */
export default async function ToursPage() {
  const [tours, skills] = await Promise.all([listTours(), getLearning().then((learning) => listSkillTours(learning, 12))])
  if (tours.length + skills.length === 0) missing()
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
          {skills.length > 0 ? (
            <div className={styles.skills} data-skill-tours="">
              <h2>Or follow one skill</h2>
              <p>From the course that taught it to the project that needs it. These tours are made from the records of this site, and change when they do.</p>
              <ul>
                {skills.map((skill) => (
                  <li key={skill.slug}>
                    <Link href={`/skills/${skill.slug}#way-title`}>{skill.name}</Link> <span>{plural(skill.stops, 'stop')}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>
    </>
  )
}
