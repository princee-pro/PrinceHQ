import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'

import { Band, PageOpening } from '@/components/learning'
import styles from '@/components/tours/tours.module.css'
import { plural } from '@/content/format'
import { minutesOf, shortWay, TOURS_HREF } from '@/content/tours'
import { listTourCards, listTours } from '@/server/public-data'

import { missing } from '../../_components/missing'
import { shared } from '../../_components/shared'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const load = cache(async (slug: string) => {
  const tours = await listTours()
  return { tours, tour: tours.find((tour) => tour.slug === slug) }
})

export const generateStaticParams = async () => (await listTourCards()).map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tour } = await load((await params).slug)
  return tour ? shared(tour.href, { title: `${tour.title}: a guided tour`, description: tour.lede ?? tour.question }) : {}
}

/**
 * One tour (ADR-0038): the question, the way with its stops, and where it
 * ends. The two starts are links to the first stop; tour.js takes them along
 * to the next pages, and marks here what was seen.
 */
export default async function TourPage({ params }: Props) {
  const { tour, tours } = await load((await params).slug)
  if (!tour) missing()
  const short = shortWay(tour.stops)
  const others = tours.filter((other) => other.slug !== tour.slug)
  // What the companion needs on the other pages. It is on this page anyway.
  const data = { slug: tour.slug, title: tour.title, href: tour.href, stops: tour.stops }

  return (
    <article data-tour={tour.slug}>
      <PageOpening trail={[{ label: 'Guided tours', href: TOURS_HREF }]} title={`${tour.title}.`} lede={[tour.question, tour.lede].filter(Boolean).join(' ')}>
        <p className={styles.start}>
          <a href={tour.stops[0].href} data-tour-start="all">
            Start the tour <small>{plural(tour.stops.length, 'stop')}, about {minutesOf(tour.stops)} minutes</small>
          </a>
          {short ? (
            <a href={short[0].href} data-tour-start="short">
              Take the short way <small>{plural(short.length, 'stop')}, about {minutesOf(short)} minutes</small>
            </a>
          ) : null}
        </p>
      </PageOpening>

      <Band id="way" title="The way" tone="raised" lede="Take it from the beginning, or enter where you like. The rest of the site stays open all the time.">
        {short ? <p className={styles.legend}>Filled stops belong to the short way. A stop you have seen says so.</p> : null}
        <ol className={styles.way}>
          {tour.stops.map((stop, index) => (
            <li key={`${stop.href}-${index}`} className={styles.stop} data-short={stop.short && short ? '' : undefined} data-tour-stop={index}>
              <div>
                <h3>
                  <a href={stop.href} data-tour-enter={index}>
                    {stop.title}
                  </a>
                </h3>
                <p className={styles.minutes}>{plural(stop.minutes, 'minute')}</p>
              </div>
              <p>{stop.say}</p>
            </li>
          ))}
        </ol>
      </Band>

      <section className={styles.ending} data-surface="paper" id="end" aria-label="Where the tour ends">
        <div className={styles.wrap}>
          <div className={styles.end}>
            {tour.ending || tour.next ? (
              <div>
                <h2>Where it ends</h2>
                {tour.ending ? <p>{tour.ending}</p> : null}
                {tour.next ? (
                  <div className={styles.start}>
                    <Link href={tour.next.href}>{tour.next.label}</Link>
                  </div>
                ) : null}
              </div>
            ) : null}
            {tour.limits ? (
              <div>
                <h2>What this tour does not show</h2>
                <p>{tour.limits}</p>
              </div>
            ) : null}
          </div>
          {others.length > 0 ? (
            <p className={styles.others}>
              Something else brings you?
              {others.map((other) => (
                <Link key={other.slug} href={other.href}>
                  {other.title}
                </Link>
              ))}
            </p>
          ) : null}
        </div>
      </section>
      <script type="application/json" data-tour-data="" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
    </article>
  )
}
