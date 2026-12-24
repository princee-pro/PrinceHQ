import Link from 'next/link'

import { formatPeriod } from '@/content/format'
import { JOURNEY_KINDS, type Journey, type JourneyBar } from '@/content/journey'

import styles from './journey.module.css'

function Bar({ bar, months, years }: { bar: JourneyBar; months: number; years: number }) {
  return (
    <svg className={styles.track} viewBox={`0 0 ${months} 20`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {Array.from({ length: years + 1 }, (_, index) => (
        <path key={index} className={styles.tick} d={`M${index * 12} 0V20`} vectorEffect="non-scaling-stroke" />
      ))}
      {/* A stroke, so its thickness stays the same whatever the height of the row. */}
      <path className={styles.bar} data-kind={bar.kind} d={`M${bar.start} 10H${bar.start + bar.length}`} vectorEffect="non-scaling-stroke" />
      {bar.soft > 0 ? <path className={`${styles.bar} ${styles.soft}`} data-kind={bar.kind} d={`M${bar.start + bar.length} 10H${bar.start + bar.length + bar.soft}`} vectorEffect="non-scaling-stroke" /> : null}
    </svg>
  )
}

/**
 * Study, work and training on one axis (S4-B). Every row is a line of text
 * with its dates, so it reads as a list without the drawing. With scripts,
 * pointing at a row keeps lit whatever ran at the same time (the controller
 * of the learning map).
 */
export function JourneyMap({ journey }: { journey: Journey }) {
  // The last month on record: the control stops there, not in the future.
  const last = Math.max(...journey.bars.map((bar) => bar.start + bar.length - 1))
  return (
    <div className={styles.journey} data-map="">
      {/* Shown by the enhancement layer (map.js), which makes it work. */}
      <div className={styles.scrub} data-journey-scrub="" hidden>
        <label className={styles.scrubLabel}>
          What was I doing in…
          <input type="range" min={0} max={last} step={1} defaultValue={last} data-journey-range="" data-first-year={journey.years[0]} />
        </label>
        <p className={styles.scrubOutput} data-journey-output="" aria-hidden="true">
          Drag along the months.
        </p>
      </div>
      <div className={styles.axis} aria-hidden="true">
        <span />
        <div className={styles.years}>
          {journey.years.map((year) => (
            <span key={year}>{year}</span>
          ))}
        </div>
      </div>
      {JOURNEY_KINDS.map((kind) => {
        const bars = journey.bars.filter((bar) => bar.kind === kind.value)
        if (bars.length === 0) return null
        return (
          <section key={kind.value} className={styles.group} aria-labelledby={`journey-${kind.value}`}>
            <h3 id={`journey-${kind.value}`} className={styles.kind}>
              {kind.label}
            </h3>
            <ul>
              {bars.map((bar) => (
                <li key={bar.id} className={styles.row} data-map-node={bar.id} data-map-links={bar.overlaps.join(' ')} data-from={bar.start} data-to={bar.start + bar.length - 1}>
                  <div className={styles.name}>
                    {bar.href ? <Link href={bar.href}>{bar.title}</Link> : <b>{bar.title}</b>}
                    <span>{[bar.detail, formatPeriod(bar.period)].filter(Boolean).join('. ')}</span>
                  </div>
                  <Bar bar={bar} months={journey.months} years={journey.years.length} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {journey.bars.some((bar) => bar.soft > 0) ? <p className={styles.key}>A dashed line: it ended within that stretch, and my record does not give the month.</p> : null}
    </div>
  )
}
