import Link from 'next/link'

import { formatDay, formatPeriod } from '@/content/format'
import { type Dated, isSpan, sayMet, type SkillDates } from '@/content/skill-dates'

import styles from './skill-years.module.css'

const ROW = 46
const TOP = 20
const MOST = 8
const month = (value: string): number => Number(value.slice(0, 4)) * 12 + (Number(value.slice(5, 7) || 1) - 1)

/** The dated records that list the skill, on one line of years. The words beside it say the same. */
function Years({ dates, today }: { dates: SkillDates; today: string }) {
  const rows = dates.all.slice(0, MOST)
  const from = Math.min(...rows.map(({ period }) => month(period.start)), ...(dates.met ? [dates.met.year * 12] : []))
  const first = Math.floor(from / 12)
  const last = Math.floor(month(today) / 12) + 1
  const months = (last - first) * 12
  const x = (value: number) => `${Math.max(0, Math.min(100, ((value - first * 12) / months) * 100)).toFixed(2)}%`
  const step = last - first > 9 ? 2 : 1
  const floor = TOP + rows.length * ROW + 8
  return (
    <svg className={styles.years} width="100%" height={floor + 30} aria-hidden="true" focusable="false">
      {Array.from({ length: last - first + 1 }, (_, index) => first + index).map((year, index) => (
        <g key={year}>
          <line className={styles.year} x1={x(year * 12)} x2={x(year * 12)} y1="0" y2={floor} />
          {index % step === 0 && year < last ? (
            <text className={styles.yearName} x={x(year * 12)} dx="6" y={floor + 20}>
              {year}
            </text>
          ) : null}
        </g>
      ))}
      {dates.met ? (
        <g className={styles.met} data-about={dates.met.about || Boolean(dates.met.until) || undefined}>
          <line x1={x(dates.met.year * 12)} x2={x((dates.met.until ?? dates.met.year) * 12 + 12)} y1="6" y2="6" />
          <text x={x((dates.met.until ?? dates.met.year) * 12 + 12)} dx="8" y="11">
            first met, as I remember it
          </text>
        </g>
      ) : null}
      {rows.map((record, index) => {
        const start = month(record.period.start)
        const end = record.period.end ? month(record.period.end) + 1 : record.period.endUnknown ? start + 1 : month(today)
        const y = TOP + index * ROW + 30
        const late = start - first * 12 > months * 0.45
        return (
          <g key={record.id} className={styles.record} data-kind={record.kind} data-proven={record.provenOn ? '' : undefined}>
            <text x={x(late ? end : start)} y={y - 9} textAnchor={late ? 'end' : 'start'}>
              {record.title.length > 52 ? `${record.title.slice(0, 50).trimEnd()}…` : record.title}
            </text>
            <line x1={x(start)} x2={x(Math.max(end, start + 1))} y1={y} y2={y} />
          </g>
        )
      })}
    </svg>
  )
}

function Said({ record }: { record: Dated }) {
  return (
    <>
      {record.href ? <Link href={record.href}>{record.title}</Link> : record.title}
      <span>{formatPeriod(record.period)}</span>
    </>
  )
}

/**
 * When he met it, studied it, used it at work and first has a document for
 * it (ADR-0039). Four different things: each says what it rests on, and one
 * that is not known is not there.
 */
export function SkillYears({ dates, today }: { dates: SkillDates; today: string }) {
  const { met, studied, atWork, documented } = dates
  return (
    <>
      <dl className={styles.four}>
        {met ? (
          <div data-mine="">
            <dt>First met</dt>
            <dd>
              {sayMet(met).replace(/^./, (letter) => letter.toUpperCase())}
              <span>{met.how ? `${met.how.replace(/[.\s]+$/, '')}. ` : ''}From memory, not from a record.</span>
            </dd>
          </div>
        ) : null}
        {studied ? (
          <div>
            <dt>Studied, first on record</dt>
            <dd>
              <Said record={studied} />
            </dd>
          </div>
        ) : null}
        {atWork ? (
          <div>
            <dt>Used at work, first on record</dt>
            <dd>
              <Said record={atWork} />
            </dd>
          </div>
        ) : null}
        {documented ? (
          <div>
            <dt>First certificate you can check</dt>
            <dd>
              {documented.href ? <Link href={documented.href}>{documented.title}</Link> : documented.title}
              <span>{formatDay(documented.provenOn)}</span>
            </dd>
          </div>
        ) : null}
      </dl>
      {dates.all.length > 1 || (met && dates.all.length > 0) ? <Years dates={dates} today={today} /> : null}
      {dates.all.length > MOST ? <p className={styles.note}>The first {MOST} of {dates.all.length} dated records that list it.</p> : null}
      {[studied, atWork].some((record) => record && isSpan(record)) ? <p className={styles.note}>A school or a role lasts longer than a day. There I know the period, not the day.</p> : null}
    </>
  )
}
