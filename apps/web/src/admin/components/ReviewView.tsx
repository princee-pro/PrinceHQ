import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { listReviewQueue } from '@/admin/review'

import { ReviewForm, type ReviewRow } from './ReviewForm'

// The review queue at /admin/review (P2-03 section 1.4). Payload does not
// send an anonymous visitor of a custom view to the login page, so this view
// does it itself, before anything is read.

const updated = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })

export async function ReviewView({ initPageResult, params, searchParams, payload, user, i18n }: AdminViewServerProps) {
  if (!user || !initPageResult.permissions.canAccessAdmin) redirect('/admin/login?redirect=%2Fadmin%2Freview')

  const rows: ReviewRow[] = (await listReviewQueue(payload, user)).map((item) => ({
    key: item.key,
    kind: item.kind,
    title: item.title,
    label: item.label,
    visibility: item.visibility,
    updated: item.updatedAt ? `${updated.format(new Date(item.updatedAt))} UTC` : '—',
    editUrl: item.editUrl,
  }))

  return (
    <DefaultTemplate
      i18n={i18n}
      locale={initPageResult.locale}
      params={params}
      payload={payload}
      permissions={initPageResult.permissions}
      req={initPageResult.req}
      searchParams={searchParams}
      user={user}
      visibleEntities={{
        collections: [...initPageResult.visibleEntities.collections],
        globals: [...initPageResult.visibleEntities.globals],
      }}
    >
      <Gutter className="phq-review-view">
        <header className="phq-dashboard__header">
          <p className="phq-label">Control Room</p>
          <h1>Review queue</h1>
          <p className="phq-lede">
            Every document whose latest version is a draft. Publish keeps its visibility; Publish as public makes it public,
            then publishes it.
          </p>
        </header>
        <ReviewForm rows={rows} />
      </Gutter>
    </DefaultTemplate>
  )
}
