import Link from 'next/link'
import type { Payload, TypedUser } from 'payload'

import { readLately } from '@/admin/chronicle-store'
import { formatMoment } from '@/admin/content'
import { publications } from '@/admin/overview'
import { plural } from '@/content/format'

/** What changed for visitors lately, in short, and the way to all of it (ADR-0048). */
export async function Lately({ payload, user, most }: { payload: Payload; user: TypedUser; most: number }) {
  const { entries, count, since } = await readLately(payload, user)
  return (
    <section aria-labelledby="phq-lately">
      <h2 id="phq-lately">Changed on the site lately</h2>
      <ul className="phq-notes">
        {publications(entries, most).map(({ at, titles }) => (
          <li key={at}>
            <time dateTime={at}>{formatMoment(at)}</time>
            <span>
              {titles.slice(0, 3).join(', ')}
              {titles.length > 3 ? `, and ${titles.length - 3} more` : ''}
            </span>
          </li>
        ))}
      </ul>
      <p>
        <Link className="phq-link" href="/admin/history" prefetch={false}>
          {since && count > 0 ? `What was public, with ${plural(count, 'change')} since you last looked` : 'What was public, day by day'}
        </Link>
      </p>
    </section>
  )
}
