import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { type PastEntry, readPast } from '@/admin/chronicle-store'
import { formatMoment } from '@/admin/content'
import { plural } from '@/content/format'

import { Changes } from './Changes'
import { PastWays, SeenPast } from './PastWays'
import { ownerOf, Shell } from './Shell'

// What visitors could read, day by day (ADR-0048), and what each change was in
// words. Only here: nothing of the past is ever served to a visitor.

const PATH = '/admin/history'
const ZONE = 'Africa/Kigali'
const DAY = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: ZONE })
const TIME = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: ZONE })
const WHAT = { shown: 'went on the site', changed: 'changed', withdrawn: 'was taken off the site' } as const
/** So many records that changed in one sitting are one piece of work, and are told as one. */
const TOGETHER = 5
const SITTING = 600_000

/** The entries of one day, those of one sitting together. */
function sittings(entries: PastEntry[]): PastEntry[][] {
  const by = new Map<string, PastEntry[]>()
  let [sitting, last] = [0, Number.POSITIVE_INFINITY]
  for (const entry of entries) {
    const moment = new Date(entry.at).getTime()
    if (last - moment > SITTING) sitting += 1
    last = moment
    const key = `${sitting} ${entry.what}`
    by.set(key, [...(by.get(key) ?? []), entry])
  }
  return [...by.values()].flatMap((own) => (own.length >= TOGETHER ? [own] : own.map((entry) => [entry]))).sort((a, b) => b[0].at.localeCompare(a[0].at))
}

function Entry({ entry, whole }: { entry: PastEntry; whole: boolean }) {
  return (
    <li>
      <time dateTime={entry.at}>{TIME.format(new Date(entry.at))}</time>
      <div>
        <p>
          {entry.gone ? <strong>{entry.title}</strong> : <Link href={entry.edit} prefetch={false}>{entry.title}</Link>} {WHAT[entry.what]}
          {entry.gone ? ', and is deleted now' : ''}. <small>{entry.noun}</small>
          {entry.fresh ? <b>New</b> : null}
        </p>
        {entry.changes.length > 0 ? (
          <details open={whole || undefined}>
            <summary>What changed: {entry.changes.slice(0, 4).map(({ label }) => label.toLowerCase()).join(', ')}{entry.changes.length > 4 ? ` and ${entry.changes.length - 4} more` : ''}</summary>
            <Changes caption={`What changed in ${entry.title}`} heads={['Before', 'From then on']} changes={entry.changes} />
          </details>
        ) : null}
      </div>
      <span className="phq-past__ways">
        <PastWays id={entry.id} label={`${entry.title}, ${formatMoment(entry.at)}`} past={entry.past} gone={entry.gone} />
        {whole ? null : (
          <Link className="phq-link" href={`${PATH}?record=${encodeURIComponent(entry.record)}`} prefetch={false}>
            All its changes<span className="phq-visually-hidden">: {entry.title}</span>
          </Link>
        )}
      </span>
    </li>
  )
}

export async function PastView(view: AdminViewServerProps) {
  const user = ownerOf(view, PATH)
  const text = (value: unknown): string | null => (typeof value === 'string' && value !== '' ? value : null)
  const [record, before] = [text(view.searchParams?.record), text(view.searchParams?.before)]
  const { entries, more, since, total, title, fresh } = await readPast(view.payload, user, { record, before })
  const days = new Map<string, PastEntry[]>()
  for (const entry of entries) {
    const day = DAY.format(new Date(entry.at))
    days.set(day, [...(days.get(day) ?? []), entry])
  }
  const earlier = new URLSearchParams({ ...(record ? { record } : {}), ...(more ? { before: more } : {}) })
  const one = record !== null
  return (
    <Shell
      view={view}
      steps={[{ label: 'What was public', ...(one ? { url: PATH } : {}) }, ...(one && title ? [{ label: title }] : [])]}
      title={one && title ? `${title}, over time` : 'What was public'}
      lede={one ? 'Every version of it that visitors could read.' : 'Every change of what visitors can read, and what it said before. Only you see this page: something you took off the site stays off it.'}
      actions={one || (since && fresh === 0) ? null : <SeenPast />}
    >
      {since && !one && !before ? <p className="phq-message">{fresh === 0 ? `Nothing on the site has changed since you last looked, on ${formatMoment(since)}.` : `${plural(fresh, 'change')} since you last looked, on ${formatMoment(since)}.`}</p> : null}
      {entries.length === 0 ? <p className="phq-quiet phq-section">Nothing is written down yet. It begins with the next thing you publish.</p> : null}
      {[...days].map(([day, own]) => (
        <section key={day} className="phq-section" aria-label={day}>
          <h2>{day}</h2>
          <ul className="phq-past">
            {sittings(own).map((sitting) =>
              sitting.length === 1 ? (
                <Entry key={sitting[0].id} entry={sitting[0]} whole={one} />
              ) : (
                <li key={sitting[0].id} data-together>
                  <time dateTime={sitting[0].at}>{TIME.format(new Date(sitting[0].at))}</time>
                  <details>
                    <summary>
                      {plural(sitting.length, 'record')} {WHAT[sitting[0].what].replace(/^was /, 'were ')} together: {sitting.slice(0, 3).map(({ title: name }) => name).join(', ')} and {sitting.length - 3} more
                    </summary>
                    <ul className="phq-past">
                      {sitting.map((entry) => (
                        <Entry key={entry.id} entry={entry} whole={false} />
                      ))}
                    </ul>
                  </details>
                </li>
              ),
            )}
          </ul>
        </section>
      ))}
      {more ? (
        <p className="phq-section">
          <Link className="phq-button phq-button--quiet" href={`${PATH}?${earlier}`} prefetch={false}>
            Earlier: {total - entries.length} more
          </Link>
        </p>
      ) : null}
    </Shell>
  )
}
