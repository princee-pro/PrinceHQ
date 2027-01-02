import { KIND_NAMES, type SkillTour, wayInWords } from '@/content/skill-tour'
import { minutesOf, shortWay } from '@/content/tours'

import styles from './skill-way.module.css'
import tourStyles from './tours.module.css'

const stopsInWords = (count: number) => `${count} ${count === 1 ? 'stop' : 'stops'}`

/** The two starts. They are links to the first stop: tour.js takes them along to the next pages. */
export function SkillTourStart({ tour }: { tour: SkillTour }) {
  const short = shortWay(tour.stops)
  return (
    <p className={tourStyles.start}>
      <a href={tour.stops[0].href} data-tour-start="all">
        Follow it through my work <small>{stopsInWords(tour.stops.length)}, about {minutesOf(tour.stops)} minutes</small>
      </a>
      {short ? (
        <a href={short[0].href} data-tour-start="short">
          Only the best of each <small>{stopsInWords(short.length)}, about {minutesOf(short)} minutes</small>
        </a>
      ) : null}
    </p>
  )
}

/** The way of a skill through the site (ADR-0042): one line, with a stop for each record. Nothing here is typed by hand. */
export function SkillWay({ tour, name }: { tour: SkillTour; name: string }) {
  const short = shortWay(tour.stops) !== null
  const data = { slug: tour.slug, title: tour.title, href: tour.href, stops: tour.stops.map(({ href, path, title, say, minutes, short: inShort }) => ({ href, path, title, say, minutes, short: inShort })) }
  return (
    <>
      <ol className={styles.way} id="end">
        {tour.stops.map((stop, index) => (
          <li key={`${stop.href}-${index}`} data-kind={stop.kind} data-short={stop.short && short ? '' : undefined} data-first={tour.stops[index - 1]?.kind === stop.kind ? undefined : ''} data-tour-stop={index}>
            <span className={styles.kind}>{KIND_NAMES[stop.kind]}</span>
            <h3>
              <a href={stop.href} data-tour-enter={index}>
                {stop.title}
              </a>
            </h3>
            {stop.quote ? <blockquote>{stop.quote}</blockquote> : <p>{stop.say}</p>}
          </li>
        ))}
      </ol>
      <p className={styles.note}>
        {`The way of ${name}: ${wayInWords(tour.stops)}. It is made from the records of this site, so it changes when they do.`}
        {tour.left > 0 ? ` ${tour.left} more ${tour.left === 1 ? 'record is' : 'records are'} listed below.` : ''} A filled stop is one you have seen.
      </p>
      <script type="application/json" data-tour-data="" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
    </>
  )
}
