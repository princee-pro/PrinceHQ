import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { ago } from '@/admin/content'
import { counted } from '@/admin/overview'
import { readChecks } from '@/admin/site-health'
import { readWaiting } from '@/admin/waiting'
import { siteUrl } from '@/content/site-url'
import { liveNews, speaksToLive } from '@/live/tell'

import { Lately } from './Lately'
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
  const [waiting, checks] = await Promise.all([readWaiting(view.payload, user), readChecks(view.payload, user)])
  const [address, news] = [speaksToLive() ? siteUrl() : null, liveNews()]
  const cards = waiting.map((item) => ({ ...item, when: ago(item.updatedAt), checks: checks.get(item.anchor) ?? [] }))
  const [ready, kept] = [cards.filter((card) => !card.kept), cards.filter((card) => card.kept)]
  return (
    <Shell
      view={view}
      steps={[{ label: 'Publishing' }]}
      title="Publishing"
      lede={ready.length === 0 ? 'What waits to go live, and what changed on the site lately.' : `${counted(ready.length, 'change').replace(/^./, (letter) => letter.toUpperCase())} ${ready.length === 1 ? 'waits' : 'wait'}. See what ${ready.length === 1 ? 'it' : 'each one'} does, then publish it.`}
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
      <div className="phq-section">
        <Lately payload={view.payload} user={user} most={8} />
      </div>
    </Shell>
  )
}
