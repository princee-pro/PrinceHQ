import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, SetStepNav } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps, TypedUser } from 'payload'
import type { ReactNode } from 'react'

// The frame of the Control Room's own pages. Payload does not send an
// anonymous visitor of a custom view to the login page, so every view asks
// for its user here, before anything is read.

export function ownerOf({ initPageResult, user }: AdminViewServerProps, path: string): TypedUser {
  if (!user || !initPageResult.permissions.canAccessAdmin) redirect(`/admin/login?redirect=${encodeURIComponent(path)}`)
  return user
}

export type Step = { label: string; url?: string }

export function Shell({ view, steps, title, lede, actions, children }: { view: AdminViewServerProps; steps: Step[]; title: string; lede?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  const { initPageResult, params, searchParams, payload, user, i18n } = view
  return (
    <DefaultTemplate
      i18n={i18n}
      locale={initPageResult.locale}
      params={params}
      payload={payload}
      permissions={initPageResult.permissions}
      req={initPageResult.req}
      searchParams={searchParams}
      user={user ?? undefined}
      viewActions={payload.config.admin.components.actions}
      visibleEntities={{ collections: [...initPageResult.visibleEntities.collections], globals: [...initPageResult.visibleEntities.globals] }}
    >
      <SetStepNav nav={steps} />
      <Gutter className="phq-view">
        <PageHead title={title} lede={lede} actions={actions} />
        {children}
      </Gutter>
    </DefaultTemplate>
  )
}

export function PageHead({ title, lede, actions }: { title: string; lede?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="phq-head">
      <div>
        <h1>{title}</h1>
        {lede ? <p className="phq-lede">{lede}</p> : null}
      </div>
      {actions ? <div className="phq-head__actions">{actions}</div> : null}
    </header>
  )
}

const STATE_WORD = { published: 'Live', private: 'Private', changed: 'Changes wait', draft: 'Draft' } as const

/** One word for where a record stands, in the same words everywhere. */
export function StateChip({ state, visible }: { state: 'published' | 'changed' | 'draft'; visible: boolean }) {
  const shown = state === 'published' && !visible ? 'private' : state
  return (
    <span className="phq-state" data-state={shown}>
      {STATE_WORD[shown]}
    </span>
  )
}
