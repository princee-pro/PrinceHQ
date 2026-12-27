import Link from 'next/link'
import type { ReactNode } from 'react'

import { Drawing } from '@/components/drawing'
import { Plate, State } from '@/components/drawing/Plate'
import { REQUESTS } from '@/content/axiis-request'
import { formatPeriod } from '@/content/format'
import { ROOMS_OF_THE_LAB } from '@/content/lab-rooms'
import { CONTACT_HREF } from '@/content/navigation'
import { placeOnLine, type RecordBar, yearsOf } from '@/content/record-line'
import { minutesOf, TOURS_HREF } from '@/content/tours'
import { labName, objectName, type Standing } from '@/drawing'
import type { PublicHome, PublicHomeProject, PublicProfileLink, Tour } from '@/server/public-data'
import ui from '@/styles/studio.module.css'

import styles from './home.module.css'

// The homepage's sections (ADR-0049). Every fact comes from the content
// model; the words fixed here belong to the interface and to the drawings.

const projectPath = (project: PublicHomeProject) => `/projects/${project.slug}`

/** The first sentence opens; the rest explains. */
function parted(summary: string): [first: string, rest: string | null] {
  const end = summary.search(/[.?!]\s/)
  return end < 0 ? [summary, null] : [summary.slice(0, end + 1), summary.slice(end + 2).trim() || null]
}

const HOW_TO_READ: { standing: Standing; name: string; text: string }[] = [
  { standing: 'runs', name: 'Drawn solid', text: 'It is built, and it runs.' },
  { standing: 'building', name: 'Half drawn', text: 'I am building it now.' },
  { standing: 'design', name: 'Only an outline', text: 'A design on paper, not built.' },
]

/** Everything has two sides, and what solid, half and outline mean on every page after this one. */
export function Sides({ sides }: { sides: NonNullable<PublicHome['sides']> }) {
  return (
    <section className={ui.band} aria-labelledby="sides-title" data-surface="paper">
      <div className={ui.wrap}>
        <div className={ui.pair}>
          <h2 className={ui.page} id="sides-title">
            {sides.heading}
          </h2>
          {sides.lede ? <p className={ui.read}>{sides.lede}</p> : null}
        </div>
        <ul className={styles.keys}>
          {HOW_TO_READ.map(({ standing, name, text }) => (
            <li key={standing}>
              <Drawing name={objectName('block', standing, 'light')} />
              <div>
                <b className={ui.name}>{name}</b>
                <span className={`${ui.small} ${ui.quiet}`}>{text}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** AXIIS: the core as its own window shows it, and three requests with how far each one gets. */
export function AxiisBand({ project }: { project: PublicHomeProject }) {
  const [first, rest] = parted(project.summary ?? '')
  return (
    <section className={styles.axiis} id="axiis" aria-labelledby="axiis-title" data-surface="navy">
      <div className={styles.sky}>
        <Drawing name="core" className={styles.core} bleed />
        <div className={`${ui.wrap} ${styles.skyWords}`}>
          <h2 className={ui.large} id="axiis-title">
            {project.title}
          </h2>
          {first ? <p className={ui.lead}>{first}</p> : null}
          {rest ? <p className={`${ui.small} ${ui.quiet}`}>{rest}</p> : null}
          <p className={ui.row}>
            <Link className={ui.button} href={projectPath(project)}>
              Walk through {project.title}
            </Link>
            <State standing={project.standing}>{project.stateNote}</State>
          </p>
        </div>
      </div>
      <div className={styles.horizon}>
        <div className={ui.wrap}>
          <h3 className={`${ui.small} ${ui.quiet} ${styles.horizonTitle}`}>Three things you could ask it, and how far each one gets</h3>
          <ol className={styles.asks}>
            {REQUESTS.map((request) => {
              const stop = request.steps.findIndex((step) => step.at)
              const at = request.steps[stop]?.at
              return (
                <li key={request.ask} data-long={stop < 0 ? 100 : at === 'gate' ? 66 : 24} data-at={at ?? 'done'}>
                  <q className={ui.name}>{request.ask}</q>
                  <span className={`${ui.small} ${ui.quiet}`}>{request.brief}</span>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}

/** FX Intelligence Lab: six rooms a number has to walk through, and a last door that is bricked up. */
export function FxilBand({ project }: { project: PublicHomeProject }) {
  const parts = ROOMS_OF_THE_LAB.map((room, index) => ({ ...room, ...(project.parts[index] ? { name: project.parts[index].name, standing: project.parts[index].standing } : {}) }))
  return (
    <section className={styles.lab} id="fxil" aria-labelledby="fxil-title" data-surface="stone">
      <div className={ui.wrap}>
        <div className={ui.pair}>
          <h2 className={ui.large} id="fxil-title">
            {(project.headline ?? project.title).replace(/\.$/, '')}
          </h2>
          <div>
            {project.summary ? <p className={ui.read}>{project.summary}</p> : null}
            <p className={`${ui.row} ${styles.labLinks}`}>
              <Link className={ui.link} href={projectPath(project)}>
                Enter the lab
              </Link>
              <State standing={project.standing}>{project.stateNote}</State>
            </p>
          </div>
        </div>
      </div>
      {/* On a phone it is wider than the window: a region that scrolls takes the focus. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className={styles.rooms} tabIndex={0} role="group" aria-label="The rooms of the lab, drawn">
        <Drawing name={labName(Object.fromEntries(parts.map((part) => [part.room, part.standing])))} alt="Six rooms in a row, seen from above with the front wall taken away. The doorway in the last wall is bricked up." />
      </div>
      <div className={ui.wrap}>
        <ol className={styles.roomList}>
          {parts.map((part) => (
            <li key={part.room}>
              <b className={ui.name}>{part.name}</b>
              <State standing={part.standing} />
            </li>
          ))}
          <li>
            <b className={ui.name}>The market</b>
            <span className={`${ui.smallest} ${ui.quiet}`}>No door</span>
          </li>
        </ol>
      </div>
    </section>
  )
}

/** The other projects: what exists on plates of its own ground, what is only designed as a row of outlines. */
export function Bench({ bench, projects }: { bench: PublicHome['bench']; projects: PublicHomeProject[] }) {
  const real = projects.filter((project) => project.standing !== 'design')
  const designs = projects.filter((project) => project.standing === 'design' && project.figure)
  return (
    <section className={ui.band} id="bench" aria-labelledby="bench-title" data-surface="dark">
      <div className={ui.wrap}>
        <div className={styles.benchHead}>
          <h2 className={ui.head} id="bench-title">
            {(bench.heading ?? 'More projects').replace(/\.$/, '')}
          </h2>
          <Link className={ui.link} href="/projects">
            The whole library
          </Link>
        </div>
        {bench.lede ? <p className={`${ui.read} ${ui.quiet} ${styles.benchLede}`}>{bench.lede}</p> : null}
        {real.length > 0 ? (
          <div className={styles.plates} data-count={Math.min(real.length, 5)}>
            {real.map((project) => (
              <Plate key={project.slug} project={project} />
            ))}
          </div>
        ) : null}
        {designs.length > 0 ? (
          <>
            <div className={styles.outlines} data-shelf="">
              {designs.map((project) => (
                <Plate key={project.slug} project={project} size="small" />
              ))}
            </div>
            <p className={`${ui.small} ${ui.quiet} ${styles.outlineNote}`}>Drawn in outline: designs I have worked out on paper and not built.</p>
          </>
        ) : null}
      </div>
    </section>
  )
}

/** "How I work": from a sketch to a thing that stands. The blocks are the ones that explain the drawings. */
export function Method({ method }: { method: NonNullable<PublicHome['method']> }) {
  const last = Math.max(1, method.steps.length - 1)
  const block = (index: number): Standing => (index / last < 0.5 ? 'design' : index / last === 0.5 ? 'building' : 'runs')
  return (
    <section className={ui.band} aria-labelledby="method-title" data-surface="stone">
      <div className={ui.wrap}>
        <div className={ui.pair}>
          <h2 className={ui.page} id="method-title">
            {method.heading}
          </h2>
          {method.lede ? <p className={ui.read}>{method.lede}</p> : null}
        </div>
        {method.steps.length > 0 ? (
          <ol className={styles.steps}>
            {method.steps.map((step, index) => (
              <li key={step.title}>
                <Drawing name={objectName('block', block(index), 'light')} />
                <b className={ui.name}>{step.title}</b>
                {step.detail ? <span className={`${ui.small} ${ui.quiet}`}>{step.detail}</span> : null}
              </li>
            ))}
          </ol>
        ) : null}
        <p>
          <Link className={ui.link} href="/colophon">
            Read the decisions behind this site
          </Link>
        </p>
      </div>
    </section>
  )
}

/** The record as bars on one line of years: what overlapped is seen to overlap. */
export function RecordBand({ bars, heading, note }: { bars: RecordBar[]; heading: string | null; note: string | null }) {
  const years = yearsOf(bars)
  const kinds = [
    { kind: 'work', name: 'Work' },
    { kind: 'school', name: 'School' },
    { kind: 'training', name: 'Training' },
  ].filter(({ kind }) => bars.some((bar) => bar.kind === kind))
  return (
    <section className={ui.band} id="record" aria-labelledby="record-title" data-surface="paper">
      <div className={`${ui.wrap} ${styles.record}`}>
        <div className={styles.recordWords}>
          <h2 className={ui.page} id="record-title">
            {(heading ?? 'My record').replace(/\.$/, '')}
          </h2>
          {note ? <p className={ui.read}>{note}</p> : null}
          <p className={ui.row}>
            <Link className={ui.link} href="/experience">
              The whole record
            </Link>
            <Link className={ui.link} href="/cv">
              The CV
            </Link>
          </p>
        </div>
        <div className={styles.line}>
          <ol className={styles.years} aria-hidden="true">
            {years.map((year, index) => (
              <li key={year} data-from={Math.round((index / years.length) * 100)}>
                {year}
              </li>
            ))}
          </ol>
          <ol className={styles.bars}>
            {bars.map((bar) => {
              const { from, long } = placeOnLine(bar.period, years)
              const side = long > 24 ? 'in' : from > 34 ? 'before' : 'after'
              const words = (
                <>
                  <b>{bar.name}</b> <span>{bar.detail}</span>
                </>
              )
              return (
                <li key={bar.key} data-kind={bar.kind} data-from={from} data-long={long} data-side={side}>
                  <i aria-hidden="true" />
                  {bar.href ? <Link href={bar.href}>{words}</Link> : <span className={styles.barName}>{words}</span>}
                  <small className={styles.when}>{formatPeriod(bar.period)}</small>
                </li>
              )
            })}
          </ol>
        </div>
        <ul className={`${ui.smallest} ${styles.kinds}`} aria-label="What the colours mean">
          {kinds.map(({ kind, name }) => (
            <li key={kind} data-kind={kind}>
              <i aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** "What brings you here?": the visitors' own sentences, each a short way through the site (ADR-0038). */
export function Doors({ tours }: { tours: Tour[] }) {
  return (
    <section className={ui.band} data-surface="dark" id="tours" aria-labelledby="tours-title">
      <div className={ui.wrap}>
        <div className={ui.pair}>
          <h2 className={ui.page} id="tours-title">
            What brings you here?
          </h2>
          <p className={`${ui.read} ${ui.quiet}`}>
            Short ways through this site. Leave one when you like, and it waits for you. <Link href={TOURS_HREF}>See all the stops</Link>
          </p>
        </div>
        <ul className={styles.doors}>
          {tours.map((tour) => (
            <li key={tour.slug}>
              <Link className={ui.head} href={tour.href} aria-describedby={`door-${tour.slug}`}>
                {tour.title}
              </Link>
              <span className={ui.read} id={`door-${tour.slug}`}>
                {tour.question}
              </span>
              <span className={`${ui.small} ${ui.quiet}`}>
                {tour.stops.length === 1 ? '1 stop' : `${tour.stops.length} stops`}, {minutesOf(tour.stops)} min
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/**
 * Contact, on brass: a site marked out with pegs, and nothing built on it
 * yet. The email address and the WhatsApp number stay behind the existing
 * POST forms, so no GET response carries them (P2-01 section 10).
 */
export function ContactBand({
  heading,
  channels,
  bookingUrl,
  bookingLabel,
  profiles,
}: {
  heading: string | null
  channels: { email: boolean; whatsapp: boolean }
  bookingUrl: string | null
  bookingLabel: string | null
  profiles: PublicProfileLink[]
}) {
  const actions: { key: string; node: (className: string) => ReactNode }[] = []
  if (channels.email)
    actions.push({
      key: 'email',
      node: (className) => (
        <form method="post" action="/contact/email">
          <button className={className} type="submit">
            Email me
          </button>
        </form>
      ),
    })
  if (channels.whatsapp)
    actions.push({
      key: 'whatsapp',
      node: (className) => (
        <form method="post" action="/contact/whatsapp">
          <button className={className} type="submit">
            Message me on WhatsApp
          </button>
        </form>
      ),
    })
  if (bookingUrl)
    actions.push({
      key: 'booking',
      node: (className) => (
        <a className={className} href={bookingUrl} rel="noopener noreferrer">
          {bookingLabel ?? 'Book a call'}
        </a>
      ),
    })
  if (actions.length === 0)
    actions.push({
      key: 'write',
      node: (className) => (
        <Link className={className} href={CONTACT_HREF}>
          Write to me
        </Link>
      ),
    })
  return (
    <section className={`${ui.band} ${styles.contact}`} id="contact" aria-labelledby="contact-title" data-surface="brass">
      <Drawing name={objectName('site', 'runs', 'brass')} className={styles.site} bleed />
      <div className={ui.wrap}>
        <h2 className={styles.contactTitle} id="contact-title">
          {(heading ?? 'Contact').replace(/\.$/, '')}
        </h2>
        <div className={ui.row}>
          {actions.map((action, index) => (
            <div key={action.key}>{action.node(index === 0 ? ui.button : `${ui.button} ${ui.outline}`)}</div>
          ))}
        </div>
        {profiles.length > 0 ? (
          <nav className={`${ui.row} ${styles.elsewhere}`} aria-label="Elsewhere">
            {profiles.map((profile) => (
              <a key={`${profile.network}-${profile.url}`} className={ui.link} href={profile.url} rel="me noopener noreferrer">
                {profile.network}
              </a>
            ))}
          </nav>
        ) : null}
      </div>
    </section>
  )
}
