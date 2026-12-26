import Link from 'next/link'

import type { FirstMet, Step } from '@/content/first-met'
import { formatPeriod, plainList, plural } from '@/content/format'

import styles from './first-met.module.css'

const W = 1000
const H = 300
const KIND: Record<Step['kind'], string> = { study: 'School', course: 'Course', work: 'Role' }

/** The staircase: months to the right, skills upwards. It repeats the list below, so it is a drawing only. */
function Stairs({ met, firstYear, firstMonth }: { met: FirstMet; firstYear: number; firstMonth: number }) {
  // A little room after the last step, so it can be seen.
  const months = Math.max(1, met.months) * 1.04
  const x = (at: number) => (at / months) * W
  const y = (total: number) => H - (total / met.total) * (H - 24)
  const line = met.steps.map((step, index) => `${index === 0 ? `M${x(step.at).toFixed(1)} ${H}` : `H${x(step.at).toFixed(1)}`}V${y(step.total).toFixed(1)}`).join('')
  const years = Array.from({ length: Math.ceil((firstMonth + met.months) / 12) + 1 }, (_, index) => ({ year: firstYear + index, at: index * 12 - firstMonth })).filter(({ at }) => at >= 0 && at <= months)
  return (
    <svg className={styles.stairs} viewBox={`0 0 ${W} ${H + 34}`} aria-hidden="true" focusable="false">
      {years.map(({ year, at }) => (
        <g key={year}>
          <path className={styles.year} d={`M${x(at).toFixed(1)} 0V${H}`} />
          <text x={x(at).toFixed(1)} y={H + 24}>
            {year}
          </text>
        </g>
      ))}
      <path className={styles.area} d={`${line}H${W}V${H}Z`} />
      <path className={styles.line} d={`${line}H${W}`} />
      {met.steps.map((step) => (
        <circle key={step.id} className={styles.dot} data-kind={step.kind} cx={x(step.at).toFixed(1)} cy={y(step.total).toFixed(1)} r={3 + Math.min(6, Math.sqrt(step.skills.length) * 1.6)} />
      ))}
      {/* What comes later, covered while the months are being moved (map.js). */}
      <rect className={styles.later} x="0" y="0" width={W} height={H} data-met-cover="" />
    </svg>
  )
}

/**
 * Every skill in the order the record met it (ADR-0036). The list says it
 * all; the drawing shows its shape; with scripts, the months can be moved and
 * what came later steps back.
 */
export function FirstMetStairs({ met }: { met: FirstMet }) {
  const [year, month] = met.steps[0].period.start.split('-').map(Number)
  const firstMonth = month ? month - 1 : 0
  return (
    <div className={styles.met} data-met="">
      <div className={styles.scrub} data-met-scrub="" hidden>
        <label className={styles.scrubLabel}>
          What had I met by…
          <input type="range" min={0} max={met.months} step={1} defaultValue={met.months} data-met-range="" data-first-year={year} data-first-month={firstMonth} data-room={1.04} />
        </label>
        <p className={styles.scrubOutput} data-met-output="" aria-hidden="true">
          Drag along the months.
        </p>
      </div>
      <Stairs met={met} firstYear={year} firstMonth={firstMonth} />
      <ol className={styles.steps}>
        {met.steps.map((step) => (
          <li key={step.id} data-met-at={step.at} data-met-total={step.total}>
            <p className={styles.when}>
              {formatPeriod(step.period)}
              <span>{KIND[step.kind]}</span>
            </p>
            <div className={styles.where}>
              <h3>{step.href ? <Link href={step.href}>{step.title}</Link> : step.title}</h3>
              {step.from ? <p>{step.from}</p> : null}
            </div>
            <div className={styles.fresh}>
              <p>
                {plural(step.skills.length, 'new skill')}, {step.total} by then
              </p>
              <ul aria-label={`New with ${step.title}`}>
                {step.skills.map((skill) => (
                  <li key={skill.slug}>
                    <Link href={`/skills/${skill.slug}`}>{skill.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      {met.undated.length > 0 ? (
        <p className={styles.undated}>
          Not placed, because no dated course, subject or role of mine lists {met.undated.length === 1 ? 'it' : 'them'}: {plainList(met.undated.map(({ name }) => name))}.
        </p>
      ) : null}
    </div>
  )
}
