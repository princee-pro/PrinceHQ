import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { ago, formatMoment, keyed, loadRecords, parentOf } from '@/admin/content'
import { counted, publications } from '@/admin/overview'
import { readChecks } from '@/admin/site-health'
import { readWaiting } from '@/admin/waiting'
import { nounOf } from '@/admin/workspaces'
import { siteUrl } from '@/content/site-url'
import { liveNews, speaksToLive } from '@/live/tell'

import { LiveSite } from './LiveSite'
import { PublishForm } from './PublishForm'
import { ownerOf, Shell } from './Shell'

const PATH = '/admin/publishing'

/** The address this page had until ADR-0025. */
export function ReviewMoved(): never {
  redirect(PATH)
}

export async function PublishingView(view: AdminViewServerProps) {
  const user = ownerOf(view, PATH)
  const [waiting, entries, checks] = await Promise.all([readWaiting(view.payload, user), loadRecords(view.payload, user), readChecks(view.payload, user)])
  const byKey = keyed(entries)
  const [address, news] = [speaksToLive() ? siteUrl() : null, liveNews()]
  const cards = waiting.map((item) => ({ ...item, when: ago(item.updatedAt), checks: checks.get(item.anchor) ?? [] }))
  const [ready, kept] = [cards.filter((card) => !card.kept), cards.filter((card) => card.kept)]
  return (
    <Shell
      view={view}
      steps={[{ label: 'Publishing' }]}
      title="Publishing"
      lede={ready.length === 0 ? 'What waits to go live, and what went live lately.' : `${counted(ready.length, 'change').replace(/^./, (letter) => letter.toUpperCase())} ${ready.length === 1 ? 'waits' : 'wait'}. See what ${ready.length === 1 ? 'it' : 'each one'} does, then publish it.`}
    >
      <PublishForm cards={ready} empty="Nothing waits. What visitors see is the latest version of everything." />
      {kept.length > 0 ? (
        <section className="phq-section" aria-labelledby="phq-kept">
          <h2 id="phq-kept">Drafts you keep private</h2>
          <p className="phq-quiet">They wait for nobody. Nothing here is counted on the overview.</p>
          <PublishForm cards={kept} empty={null} />
        </section>
      ) : null}
      {address ? <LiveSite address={address} news={news} when={news ? ago(news.at) : null} /> : null}
      <section className="phq-section" aria-labelledby="phq-lately">
        <h2 id="phq-lately">Went live lately</h2>
        <p className="phq-quiet">Every record keeps its earlier versions. Open them to compare two versions, or to go back to one.</p>
        {publications(entries, 8).map(({ at, entries: own }) => (
          <details key={at} className="phq-batch">
            <summary>
              <time dateTime={at}>{formatMoment(at)}</time>
              <span>
                {own.slice(0, 3).map(({ title }) => title).join(', ')}
                {own.length > 3 ? `, and ${own.length - 3} more records` : ''}
              </span>
            </summary>
            <ul className="phq-rows">
              {own.slice(0, 60).map((entry) => (
                <li key={`${entry.collection}:${entry.id}`}>
                  <a className="phq-rows__main" href={`/admin/collections/${entry.collection}/${entry.id}`}>
                    {entry.title}
                  </a>
                  <span className="phq-rows__type">{[nounOf(entry.collection), parentOf(entry, byKey)].filter(Boolean).join(' of ')}</span>
                  <a className="phq-link" href={`/admin/collections/${entry.collection}/${entry.id}/versions`}>
                    Earlier versions
                  </a>
                </li>
              ))}
            </ul>
            {own.length > 60 ? <p className="phq-quiet">And {own.length - 60} more.</p> : null}
          </details>
        ))}
      </section>
    </Shell>
  )
}
