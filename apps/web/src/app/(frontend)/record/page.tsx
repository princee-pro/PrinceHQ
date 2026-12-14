import type { Metadata } from 'next'
import Link from 'next/link'

import { EmptyState } from '@/components/museum'
import { formatDate, formatPeriod, machineDate, plural, yearOf } from '@/content/format'
import { getWings, listTimeline, type TimelineItem, type TimelineLane } from '@/server/public-data'

import pages from '../_components/pages.module.css'
import { queryValue, type SearchParams } from '../_components/query'
import { WingHeader } from '../_components/wing-header'
import styles from './page.module.css'

export const metadata: Metadata = { title: 'The Record' }

const LANES: { key: TimelineLane; label: string }[] = [
  { key: 'education', label: 'Education' },
  { key: 'work', label: 'Work' },
  { key: 'credentials', label: 'Credentials' },
  { key: 'projects', label: 'Projects' },
]

const LANE_COUNT_CLASS = [styles.lanes1, styles.lanes1, styles.lanes2, styles.lanes3, styles.lanes4]

type Placed = { item: TimelineItem; continued: boolean }

function selectedLanes(params: Record<string, string | string[] | undefined>): TimelineLane[] {
  const raw = params.lane
  const values = Array.isArray(raw) ? raw : raw ? [raw] : []
  const lanes = LANES.map((lane) => lane.key).filter((key) => values.includes(key))
  return lanes.length > 0 ? lanes : LANES.map((lane) => lane.key)
}

function yearParam(params: Record<string, string | string[] | undefined>, key: string): number | null {
  const value = queryValue(params, key)
  return value && /^\d{4}$/.test(value) ? Number(value) : null
}

/** The /record URL for a lane selection and a span of years. `toggle` switches one lane on or off. */
function recordHref(lanes: TimelineLane[], from: number | null, to: number | null, toggle?: TimelineLane): string {
  const next = toggle ? (lanes.includes(toggle) ? lanes.filter((lane) => lane !== toggle) : [...lanes, toggle]) : lanes
  const query = new URLSearchParams()
  if (next.length > 0 && next.length < LANES.length) for (const lane of next) query.append('lane', lane)
  if (from !== null) query.set('from', String(from))
  if (to !== null) query.set('to', String(to))
  const text = query.toString()
  return text ? `/record?${text}` : '/record'
}

function ItemEntry({ placed }: { placed: Placed }) {
  const { item, continued } = placed
  const title = item.href ? <Link href={item.href}>{item.title}</Link> : item.title
  if (continued) {
    return (
      <li className={styles.continued}>
        <span aria-hidden="true">↳ </span>
        {title} <span className={pages.muted}>(continued)</span>
      </li>
    )
  }
  const when =
    item.lane === 'credentials'
      ? `Completed ${formatDate(item.start, item.precision)}`
      : formatPeriod({ start: item.start, end: item.end, precision: item.precision })
  return (
    <li className={item.ongoing ? `${styles.item} ${styles.ongoing}` : styles.item}>
      <p className={styles.itemTitle}>{title}</p>
      {item.detail ? <p className={styles.itemDetail}>{item.detail}</p> : null}
      <p className={pages.meta}>
        <time dateTime={machineDate(item.start, item.precision)}>{when}</time>
      </p>
    </li>
  )
}

// Filter (?lane=) and zoom (?from=&to=) are query strings; #y2024 jumps to a
// year. Everything works without JavaScript.
export default async function RecordPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const lanes = selectedLanes(params)
  const shownLanes = LANES.filter((lane) => lanes.includes(lane.key))
  const [wings, timeline] = await Promise.all([getWings(), listTimeline()])
  const currentYear = new Date().getUTCFullYear()

  // Each item sits in the band of the year it started, and is listed as
  // "continued" in every later year it spans.
  const bands = new Map<number, Placed[]>()
  for (const item of timeline) {
    if (!lanes.includes(item.lane)) continue
    const start = yearOf(item.start)
    if (start === null) continue
    const end = item.ongoing ? currentYear : (yearOf(item.end ?? item.start) ?? start)
    for (let year = start; year <= Math.max(start, end); year += 1) {
      bands.set(year, [...(bands.get(year) ?? []), { item, continued: year !== start }])
    }
  }
  const allYears = [...bands.keys()].sort((a, b) => b - a)
  const from = yearParam(params, 'from')
  const to = yearParam(params, 'to')
  const years = allYears.filter((year) => (from === null || year >= from) && (to === null || year <= to))
  const zoomed = from !== null || to !== null
  const columns = LANE_COUNT_CLASS[shownLanes.length]

  return (
    <>
      <WingHeader wingKey="record" wings={wings}>
        <p>
          <Link className={pages.quietLink} href="/cv">
            The record as a printable CV
          </Link>
        </p>
      </WingHeader>

      <div className={styles.controls}>
        <nav aria-label="Lanes">
          <p className={pages.fieldLabel}>Lanes</p>
          <ul className={pages.chips}>
            {LANES.map((lane) => (
              <li key={lane.key}>
                <Link
                  href={recordHref(lanes, from, to, lane.key)}
                  aria-current={lanes.includes(lane.key) ? 'true' : undefined}
                >
                  <span aria-hidden="true">{lanes.includes(lane.key) ? '■ ' : '□ '}</span>
                  {lane.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <form className={pages.filters} method="get" action="/record" aria-label="Zoom to a span of years">
          {lanes.length < LANES.length
            ? lanes.map((lane) => <input key={lane} type="hidden" name="lane" value={lane} />)
            : null}
          <label className={pages.field}>
            <span className={pages.fieldLabel}>From</span>
            <select className={pages.select} name="from" defaultValue={from ?? ''}>
              <option value="">Earliest</option>
              {[...allYears].reverse().map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
          <label className={pages.field}>
            <span className={pages.fieldLabel}>To</span>
            <select className={pages.select} name="to" defaultValue={to ?? ''}>
              <option value="">Latest</option>
              {allYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
          <button className={pages.button} type="submit">
            Zoom
          </button>
          {zoomed ? (
            <Link className={pages.quietLink} href={recordHref(lanes, null, null)}>
              All years
            </Link>
          ) : null}
        </form>

        {years.length > 0 ? (
          <nav aria-label="Jump to a year">
            <ul className={styles.yearIndex}>
              {years.map((year) => (
                <li key={year}>
                  <a href={`#y${year}`}>{year}</a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>

      {years.length === 0 ? (
        <EmptyState>Nothing on the record for this selection.</EmptyState>
      ) : (
        <div className={styles.timeline}>
          <div className={`${styles.laneHeads} ${columns}`} aria-hidden="true">
            <span />
            {shownLanes.map((lane) => (
              <span key={lane.key}>{lane.label}</span>
            ))}
          </div>
          {years.map((year) => {
            const placed = bands.get(year) ?? []
            const started = placed.filter((entry) => !entry.continued).length
            return (
              <section
                key={year}
                id={`y${year}`}
                className={`${styles.band} ${columns}`}
                aria-labelledby={`y${year}-title`}
                data-reveal=""
              >
                <h2 id={`y${year}-title`} className={styles.year}>
                  {year}
                  <span className={styles.yearCount}> · {plural(started, 'new entry', 'new entries')}</span>
                </h2>
                {shownLanes.map((lane) => {
                  const entries = placed.filter((entry) => entry.item.lane === lane.key)
                  return (
                    <div key={lane.key} className={styles.lane}>
                      <h3 className={styles.laneLabel}>{lane.label}</h3>
                      {entries.length > 0 ? (
                        <ul className={styles.entries}>
                          {entries.map((entry) => (
                            <ItemEntry key={`${entry.item.lane}-${entry.item.title}-${entry.item.start}`} placed={entry} />
                          ))}
                        </ul>
                      ) : (
                        <p className={styles.none}>
                          <span aria-hidden="true">—</span>
                          <span className={styles.srOnly}>Nothing in this lane</span>
                        </p>
                      )}
                    </div>
                  )
                })}
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}
