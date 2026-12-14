import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import type { CollectionSlug, Payload, TypedUser, Where } from 'payload'

import {
  COLLECTION_LABEL,
  GLOBAL_LABEL,
  listReviewQueue,
  REVIEW_COLLECTIONS,
  REVIEW_GLOBALS,
  type ReviewItem,
} from '@/admin/review'
import { INQUIRY_TYPES } from '@/content/options'
import { WINGS, type WingKey } from '@/content/wings'

// The Control Room's dashboard (P2-03 section 1.3), in place of Payload's
// default. A server component: every read runs as the logged-in user, with
// overrideAccess: false.

type Props = { payload: Payload; user?: TypedUser | null }

const PUBLISHED_PUBLIC: Where = { and: [{ _status: { equals: 'published' } }, { visibility: { equals: 'public' } }] }

/** What each wing shows on the site, as counts of published public documents. */
const WING_COUNTS: Partial<Record<WingKey, Array<{ collection: CollectionSlug; where?: Where }>>> = {
  work: [{ collection: 'projects', where: { gallery: { equals: 'flagship' } } }],
  collections: [{ collection: 'projects', where: { gallery: { equals: 'collection' } } }],
  laboratory: [{ collection: 'projects', where: { gallery: { equals: 'laboratory' } } }],
  archive: [{ collection: 'credentials' }],
  record: [{ collection: 'education' }, { collection: 'experience' }, { collection: 'credentials' }, { collection: 'projects' }],
  writing: [{ collection: 'notes' }],
  colophon: [{ collection: 'decision-records' }],
}

const UNHANDLED: Where = { or: [{ handled: { equals: false } }, { handled: { exists: false } }] }

const received = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })
const typeLabel = (value: unknown) => INQUIRY_TYPES.find((option) => option.value === value)?.label ?? 'Something else'

function Panel({ title, id, children, action }: { title: string; id: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="phq-panel" aria-labelledby={id}>
      <header className="phq-panel__header">
        <h2 id={id} className="phq-label">
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  )
}

export async function Dashboard({ payload, user }: Props) {
  if (!user) return null
  const asUser = { user, overrideAccess: false } as const

  const queue = await listReviewQueue(payload, user)
  const draftsOf = (slug: string) => queue.filter((item: ReviewItem) => item.slug === slug).length
  const privateCounts = await Promise.all(
    REVIEW_COLLECTIONS.map(
      async (collection) => (await payload.count({ ...asUser, collection, where: { visibility: { equals: 'private' } } })).totalDocs,
    ),
  )

  const [unhandled, latest] = await Promise.all([
    payload.count({ ...asUser, collection: 'inquiries', where: UNHANDLED }),
    payload.find({ ...asUser, collection: 'inquiries', where: UNHANDLED, sort: '-createdAt', limit: 5, depth: 0 }),
  ])

  const wings = await Promise.all(
    WINGS.map(async (wing) => {
      const sources = WING_COUNTS[wing.key]
      if (!sources) return { wing, count: null }
      const counts = await Promise.all(
        sources.map(
          async ({ collection, where }) =>
            (await payload.count({ ...asUser, collection, where: where ? { and: [PUBLISHED_PUBLIC, where] } : PUBLISHED_PUBLIC }))
              .totalDocs,
        ),
      )
      return { wing, count: counts.reduce((sum, value) => sum + value, 0) }
    }),
  )

  return (
    <Gutter className="phq-dashboard">
      <header className="phq-dashboard__header">
        <p className="phq-label">PrinceHQ · Control Room</p>
        <h1>The museum, behind the scenes</h1>
      </header>

      <div className="phq-dashboard__grid">
        <Panel
          title="Waiting for you"
          id="phq-waiting"
          action={
            <Link className="phq-link" href="/admin/review">
              Open the review queue ({queue.length})
            </Link>
          }
        >
          <table className="phq-table">
            <thead>
              <tr>
                <th scope="col">Collection or global</th>
                <th scope="col">Unpublished drafts</th>
                <th scope="col">Private records</th>
              </tr>
            </thead>
            <tbody>
              {REVIEW_COLLECTIONS.map((collection, index) => (
                <tr key={collection}>
                  <td>
                    <Link href={`/admin/collections/${collection}`}>{COLLECTION_LABEL[collection]}</Link>
                  </td>
                  <td>{draftsOf(collection)}</td>
                  <td>{privateCounts[index]}</td>
                </tr>
              ))}
              {REVIEW_GLOBALS.map((global) => (
                <tr key={global}>
                  <td>
                    <Link href={`/admin/globals/${global}`}>{GLOBAL_LABEL[global]}</Link>
                  </td>
                  <td>{draftsOf(global)}</td>
                  <td>—</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel
          title="New correspondence"
          id="phq-correspondence"
          action={
            <Link className="phq-link" href="/admin/collections/inquiries">
              All inquiries
            </Link>
          }
        >
          <p className="phq-figure">
            {unhandled.totalDocs} <span>not yet handled</span>
          </p>
          {latest.docs.length > 0 && (
            <ul className="phq-list">
              {latest.docs.map((inquiry) => (
                <li key={inquiry.id}>
                  <Link href={`/admin/collections/inquiries/${inquiry.id}`}>{inquiry.name}</Link>
                  <span>{typeLabel(inquiry.inquiryType)}</span>
                  <time dateTime={inquiry.createdAt}>{received.format(new Date(inquiry.createdAt))} UTC</time>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="The wings" id="phq-wings">
          <ul className="phq-list">
            {wings.map(({ wing, count }) => (
              <li key={wing.key}>
                <span>{wing.name}</span>
                <span>{count === null ? '—' : `${count} published, public`}</span>
                <a href={wing.path} className="phq-link">
                  View on site
                </a>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Quick actions" id="phq-actions">
          <ul className="phq-actions">
            <li>
              <Link className="phq-button" href="/admin/collections/projects/create">
                New project
              </Link>
            </li>
            <li>
              <Link className="phq-button" href="/admin/collections/notes/create">
                New note
              </Link>
            </li>
            <li>
              <Link className="phq-button phq-button--quiet" href="/admin/globals/about">
                Edit About
              </Link>
            </li>
            <li>
              <Link className="phq-button phq-button--quiet" href="/admin/globals/contact">
                Edit Contact
              </Link>
            </li>
          </ul>
        </Panel>
      </div>
    </Gutter>
  )
}
