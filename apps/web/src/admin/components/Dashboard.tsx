import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import type { Payload, TypedUser } from 'payload'
import { Suspense } from 'react'

import { ago, formatMoment, loadGlobals, loadRecords, loadUnread, waits } from '@/admin/content'
import { CHECKS, type Finding } from '@/admin/health'
import { onTheSite, publications, statusSentence } from '@/admin/overview'
import type { Level } from '@/admin/prepared'
import { readPrepared } from '@/admin/prepared-store'
import { readHealth } from '@/admin/site-health'
import { nounOf, placeOf } from '@/admin/workspaces'
import { plainList, plural } from '@/content/format'
import { INQUIRY_TYPES } from '@/content/options'

import { Icon } from './Icon'
import { PickUp, type PickUpItem } from './PickUp'
import { PageHead } from './Shell'

// The overview (ADR-0025): what needs him, what he was doing, what is on the
// site. Every line leads to the place where it is dealt with. Every read runs
// as the logged-in user, with overrideAccess: false.

type Props = { payload: Payload; user?: TypedUser | null }

const MOST_WAITING = 5
const typeLabel = (value: unknown) => INQUIRY_TYPES.find((option) => option.value === value)?.label ?? 'A message'

const NEW: { label: string; href: string }[] = [
  { label: 'Project', href: '/admin/collections/projects/create' },
  { label: 'Project page', href: '/admin/collections/rooms/create' },
  { label: 'Article', href: '/admin/collections/notes/create' },
  { label: 'Page of your own', href: '/admin/collections/pages/create' },
  { label: 'Guided tour', href: '/admin/collections/tours/create' },
  { label: 'Certificate', href: '/admin/collections/credentials/create' },
  { label: 'Picture', href: '/admin/collections/media/create' },
]

export function FindingRow({ finding }: { finding: Finding }) {
  return (
    <li>
      <p className="phq-rows__main">
        <Link href={finding.href} prefetch={false}>
          {finding.record}
        </Link>{' '}
        {finding.says}
      </p>
      <Link className="phq-button phq-button--quiet" href={finding.href} prefetch={false}>
        {finding.level === 'broken' ? 'Fix it' : 'Open'}
      </Link>
    </li>
  )
}

/** Read after the page: the checks go through every text. */
async function Broken({ payload, user, nothingElse }: { payload: Payload; user: TypedUser; nothingElse: boolean }) {
  const { findings } = await readHealth(payload, user)
  const broken = findings.filter(({ level }) => level === 'broken')
  if (broken.length === 0) return nothingElse ? <li className="phq-rows__calm">Nothing. Every change is published, every message is answered, and every check of the site passes.</li> : null
  return (
    <>
      {broken.slice(0, 4).map((finding) => (
        <FindingRow key={finding.id} finding={finding} />
      ))}
      {broken.length > 4 ? (
        <li>
          <Link className="phq-link" href="/admin/health" prefetch={false}>
            {broken.length - 4} more under Website health
          </Link>
        </li>
      ) : null}
    </>
  )
}

async function WorthDoing({ payload, user }: { payload: Payload; user: TypedUser }) {
  const [{ findings }, { items }] = await Promise.all([readHealth(payload, user), readPrepared(payload, user)])
  const of = (level: Level) => items.filter((item) => item.level === level).length
  const prepared = [
    of('conflict') > 0 ? `${plural(of('conflict'), 'contradiction')} to settle` : null,
    of('documented') > 0 ? `${plural(of('documented'), 'line')} that a document supports, ready to save` : null,
    of('likely') > 0 ? `${of('likely')} to say yes or no to` : null,
  ].filter((part): part is string => part !== null)
  const open = findings.filter(({ level }) => level !== 'broken')
  // One of each kind, so that four lines show four different things to do.
  const shown = [...new Map(open.map((finding) => [finding.check, finding])).values()].slice(0, 4)
  if (shown.length === 0 && prepared.length === 0) return <p className="phq-quiet">Nothing is missing.</p>
  return (
    <>
      <ul className="phq-notes">
        {prepared.length > 0 ? (
          <li>
            <Link href="/admin/confirm" prefetch={false}>
              Confirm what is prepared
            </Link>
            <span>{plainList(prepared)}. You can stop whenever you like.</span>
          </li>
        ) : null}
        {shown.map((finding) => {
          const others = open.filter(({ check }) => check === finding.check).length - 1
          return (
            <li key={finding.id}>
              <Link href={others > 0 ? `/admin/health#${finding.check}` : finding.href} prefetch={false}>
                {CHECKS[finding.check].title}
              </Link>
              <span>
                {finding.record} {finding.says}
                {others > 0 ? ` ${others} more like it.` : ''}
              </span>
            </li>
          )
        })}
      </ul>
      <Link className="phq-link" href="/admin/health" prefetch={false}>
        All {open.length} under Website health
      </Link>
    </>
  )
}

export async function Dashboard({ payload, user }: Props) {
  if (!user) return null
  const [entries, globals, unread] = await Promise.all([loadRecords(payload, user), loadGlobals(payload, user), loadUnread(payload, user)])

  const waiting = [
    ...entries.filter(waits).map((entry) => ({ key: `${entry.collection}:${entry.id}`, title: entry.title, state: entry.state, type: nounOf(entry.collection), updatedAt: entry.updatedAt, edit: `/admin/collections/${entry.collection}/${entry.id}`, preview: `collection=${entry.collection}&id=${entry.id}` })),
    ...globals.filter(({ state }) => state !== 'published').map((entry) => ({ key: `global:${entry.global}`, title: entry.title, state: entry.state, type: 'page', updatedAt: entry.updatedAt ?? '', edit: `/admin/globals/${entry.global}`, preview: `global=${entry.global}` })),
  ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const known: (PickUpItem & { at: string })[] = [
    ...entries.map((entry) => ({ href: `/admin/collections/${entry.collection}/${entry.id}`, title: entry.title, type: nounOf(entry.collection), state: entry.state, visible: entry.visible, edited: ago(entry.updatedAt), at: entry.updatedAt })),
    ...globals.filter(({ updatedAt }) => updatedAt).map((entry) => ({ href: `/admin/globals/${entry.global}`, title: placeOf(entry.global).label, type: 'page', state: entry.state, visible: true, edited: ago(entry.updatedAt), at: entry.updatedAt ?? '' })),
  ].sort((a, b) => b.at.localeCompare(a.at))
  const all: PickUpItem[] = known
  const lately = publications(entries, 4)

  return (
    <Gutter className="phq-view">
      <PageHead
        title={statusSentence(waiting.length, unread.count)}
        actions={
          <nav aria-label="Make something new" className="phq-new">
            <span>New</span>
            {NEW.map(({ label, href }) => (
              <Link key={href} href={href} prefetch={false} className="phq-button phq-button--quiet">
                <Icon name="plus" size={14} />
                {label}
              </Link>
            ))}
          </nav>
        }
      />

      <div className="phq-overview">
        <div className="phq-overview__main">
          <section aria-labelledby="phq-needs">
            <h2 id="phq-needs">Needs you</h2>
            <ul className="phq-rows phq-rows--needs">
              {waiting.slice(0, MOST_WAITING).map((item) => (
                <li key={item.key}>
                  <p className="phq-rows__main">
                    <Link href={item.edit} prefetch={false}>
                      {item.title}
                    </Link>{' '}
                    {item.state === 'draft' ? `is a ${item.type} that is not on the site.` : `has changes that visitors do not see yet.`} <span className="phq-rows__when">{ago(item.updatedAt)}</span>
                  </p>
                  <a className="phq-button phq-button--quiet" href={`/api/preview?${item.preview}`} target="_blank" rel="noopener">
                    Preview
                  </a>
                  <Link className="phq-button" href={`/admin/publishing#${item.key}`} prefetch={false}>
                    Review
                  </Link>
                </li>
              ))}
              {waiting.length > MOST_WAITING ? (
                <li>
                  <Link className="phq-link" href="/admin/publishing" prefetch={false}>
                    {waiting.length - MOST_WAITING} more under Publishing
                  </Link>
                </li>
              ) : null}
              {unread.latest.map((message) => (
                <li key={message.id}>
                  <p className="phq-rows__main">
                    <Link href={`/admin/collections/inquiries/${message.id}`} prefetch={false}>
                      {message.name}
                    </Link>{' '}
                    wrote to you: {typeLabel(message.type).toLowerCase()}. <span className="phq-rows__when">{ago(message.createdAt)}</span>
                  </p>
                  <Link className="phq-button" href={`/admin/collections/inquiries/${message.id}`} prefetch={false}>
                    Read
                  </Link>
                </li>
              ))}
              <Suspense fallback={<li className="phq-rows__calm">Checking the site…</li>}>
                <Broken payload={payload} user={user} nothingElse={waiting.length === 0 && unread.count === 0} />
              </Suspense>
            </ul>
          </section>

          <section aria-labelledby="phq-pick-up">
            <h2 id="phq-pick-up">Pick up where you left off</h2>
            <PickUp items={all} edited={all.slice(0, 6).map(({ href }) => href)} />
          </section>

          <section aria-labelledby="phq-lately">
            <h2 id="phq-lately">Went live lately</h2>
            <ul className="phq-notes">
              {lately.map(({ at, entries: own }) => (
                <li key={at}>
                  <time dateTime={at}>{formatMoment(at)}</time>
                  <span>
                    {own.slice(0, 3).map(({ title }) => title).join(', ')}
                    {own.length > 3 ? `, and ${own.length - 3} more records` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="phq-overview__side">
          <section aria-labelledby="phq-site">
            <h2 id="phq-site">What visitors can open</h2>
            <dl className="phq-counts">
              {onTheSite(entries).map(({ label, says, href }) => (
                <div key={label}>
                  <dt>
                    <Link href={href} prefetch={false}>
                      {label}
                    </Link>
                  </dt>
                  <dd>{says}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="phq-worth">
            <h2 id="phq-worth">Worth doing</h2>
            <Suspense fallback={<p className="phq-quiet">Reading every record…</p>}>
              <WorthDoing payload={payload} user={user} />
            </Suspense>
          </section>
        </div>
      </div>
    </Gutter>
  )
}
