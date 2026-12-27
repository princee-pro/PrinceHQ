import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { ago, keyed, loadAssets, loadContent, loadGlobals, loadRecords } from '@/admin/content'
import { listViews } from '@/admin/many-store'
import { loadReferences } from '@/admin/site-health'
import { labelsOf, recordRows, type Shown, shelves, type StudioRow } from '@/admin/studio'
import { isWorkspace, workspaceOf } from '@/admin/workspaces'
import { INQUIRY_TYPES } from '@/content/options'

import { Icon } from './Icon'
import { ownerOf, Shell, StateChip } from './Shell'
import { Shelves } from './Shelves'
import { StudioList } from './StudioList'

// The front page of a workspace (ADR-0025): its settings pages as cards, then
// every record in it in one list that can be searched. A kind's own table,
// with columns and bulk actions, is one step further.

export async function StudioView(view: AdminViewServerProps) {
  const segments = (view.params?.segments ?? []) as string[]
  const key = segments[1]
  const user = ownerOf(view, `/admin/studio/${key ?? 'work'}`)
  if (!isWorkspace(key) || key === 'overview') notFound()
  const { payload, searchParams } = view
  const workspace = workspaceOf(key)
  const kind = typeof searchParams?.kind === 'string' ? searchParams.kind : null

  const [entries, globals] = await Promise.all([loadRecords(payload, user), loadGlobals(payload, user)])
  let rows: StudioRow[] = recordRows(workspace, entries)
  let shown: Shown[] = []
  if (key === 'library') {
    const [assets, references] = await Promise.all([loadAssets(payload, user), loadReferences(payload, user)])
    const byKey = keyed(entries)
    rows = []
    // Whether a certificate has a picture is not in the light reading of a list.
    shown = shelves(assets, references, (from) => byKey.get(from)?.title ?? globals.find(({ global }) => `global:${global}` === from)?.title ?? from, await loadContent(payload, user))
  }
  if (key === 'people') {
    const { docs } = await payload.find({ collection: 'inquiries', user, overrideAccess: false, depth: 0, limit: 200, sort: '-createdAt' })
    rows = docs.map((doc) => ({
      key: `inquiries:${doc.id}`,
      href: `/admin/collections/inquiries/${doc.id}`,
      title: doc.name,
      type: INQUIRY_TYPES.find(({ value }) => value === doc.inquiryType)?.label ?? 'Message',
      collection: 'inquiries',
      under: doc.organisation ?? null,
      child: false,
      state: null,
      visible: false,
      updatedAt: doc.createdAt,
      page: null,
      preview: null,
      note: doc.handled ? null : 'Not answered yet',
    }))
  }

  const cards = workspace.places.filter((place) => place.global || (!place.collection && place.href !== workspace.href) || place.collection === 'users')
  const create = workspace.places.filter((place) => place.create)
  return (
    <Shell
      view={view}
      steps={[{ label: workspace.title }]}
      title={workspace.title}
      lede={workspace.hint}
      actions={
        create.length > 0 ? (
          <nav aria-label="Make something new" className="phq-new">
            <span>New</span>
            {create.map((place) => (
              <Link key={place.href} href={`${place.href}/create`} prefetch={false} className="phq-button phq-button--quiet">
                <Icon name="plus" size={14} />
                {(place.create as string).replace(/^./, (letter) => letter.toUpperCase())}
              </Link>
            ))}
          </nav>
        ) : null
      }
    >
      {cards.length > 0 ? (
        <ul className="phq-cards">
          {cards.map((place) => {
            const saved = globals.find(({ global }) => global === place.global)
            return (
              <li key={place.href}>
                <h2>
                  <Link href={place.href} prefetch={false}>
                    {place.label}
                  </Link>
                </h2>
                <p>{place.hint}</p>
                {saved ? (
                  <footer>
                    <StateChip state={saved.state} visible />
                    <span>{saved.updatedAt ? `edited ${ago(saved.updatedAt)}` : 'never edited'}</span>
                    <a className="phq-link" href={`/api/preview?global=${saved.global}`} target="_blank" rel="noopener">
                      Preview
                    </a>
                  </footer>
                ) : null}
              </li>
            )
          })}
        </ul>
      ) : null}
      {key === 'library' ? (
        <Shelves items={shown.map((item) => ({ ...item, edited: ago(item.updatedAt) }))} />
      ) : rows.length > 0 || create.length > 0 || key === 'people' ? (
        <StudioList
          key={key}
          workspace={key === 'people' ? null : key}
          views={(await listViews(payload, user)).filter((saved) => saved.workspace === key)}
          rows={rows.map((row) => ({ ...row, edited: ago(row.updatedAt) }))}
          kinds={labelsOf(rows)}
          kind={kind}
          tables={workspace.places.flatMap((place) => (place.collection && place.collection !== 'users' ? [{ collection: place.collection, label: place.label, href: place.href }] : []))}
          empty={key === 'people' ? 'Nobody has written yet. Messages from the contact page arrive here.' : 'Nothing here yet.'}
        />
      ) : null}
    </Shell>
  )
}
