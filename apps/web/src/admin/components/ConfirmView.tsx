import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { skillCards, skillRows } from '@/admin/confirm'
import { ago, loadContent, loadGlobals, waits } from '@/admin/content'
import { counted } from '@/admin/overview'
import { CONFIRMED, readPreference } from '@/admin/preferences'
import { readPrepared } from '@/admin/prepared-store'
import { readHealth } from '@/admin/site-health'
import { nounOf } from '@/admin/workspaces'
import { formatDay, formatPeriod } from '@/content/format'
import { SKILL_GROUPS } from '@/content/options'
import type { Dated } from '@/content/skill-dates'

import { Prepared } from './Prepared'
import { ownerOf, Shell } from './Shell'
import { SkillReview } from './SkillReview'
import { SkillTimes, type TimeRow } from './SkillTimes'

// "To confirm" (ADR-0039): everything only he can say, in one place. Which
// skills each school, course, role and project taught or used; when he first
// met them, beside what the records say; and the texts written in his name
// that wait until he has read them.

const PATH = '/admin/confirm'
const PARTS = [
  { key: 'prepared', label: 'Prepared for you' },
  { key: 'skills', label: 'Skills by record' },
  { key: 'dates', label: 'When you met them' },
  { key: 'texts', label: 'Texts, proof and dates' },
] as const
type Part = (typeof PARTS)[number]['key']

const say = (record: Dated | null) => (record ? { title: record.title, when: formatPeriod(record.period), href: record.href } : null)

export async function ConfirmView(view: AdminViewServerProps) {
  const user = ownerOf(view, PATH)
  const { part: asked, record } = view.searchParams ?? {}
  const part: Part = PARTS.find(({ key }) => key === asked)?.key ?? (record ? 'skills' : 'prepared')
  const [entries, globals, confirmed, { findings }, prepared] = await Promise.all([loadContent(view.payload, user), loadGlobals(view.payload, user), readPreference(view.payload, user, CONFIRMED), readHealth(view.payload, user), readPrepared(view.payload, user)])

  const { cards, schools } = skillCards(entries)
  const done = new Set(confirmed)
  const rows = skillRows(entries)
  const undated = rows.filter(({ met, unknown }) => met === null && !unknown).length
  // New texts, and changed ones: what a visitor would read in his name.
  const TEXTS = new Set(['pages', 'notes', 'publications', 'rooms', 'projects', 'experience', 'education', 'tours'])
  const texts = [
    // A page or an article he has not published is a private draft until he has read it.
    ...entries.filter((entry) => TEXTS.has(entry.collection) && (waits(entry) || (entry.state === 'draft' && (entry.collection === 'pages' || entry.collection === 'notes')))).map((entry) => ({ key: `${entry.collection}:${entry.id}`, title: entry.title, state: entry.state, type: nounOf(entry.collection), updatedAt: entry.updatedAt, edit: `/admin/collections/${entry.collection}/${entry.id}`, preview: `/api/preview?collection=${entry.collection}&id=${entry.id}` })),
    ...globals.filter(({ state }) => state !== 'published').map((entry) => ({ key: `global:${entry.global}`, title: entry.title, state: entry.state, type: 'page', updatedAt: entry.updatedAt ?? '', edit: `/admin/globals/${entry.global}`, preview: `/api/preview?global=${entry.global}` })),
  ].sort((a, b) => Number(b.state === 'draft') - Number(a.state === 'draft') || b.updatedAt.localeCompare(a.updatedAt))
  const proof = findings.filter(({ check }) => check === 'proof')
  const conflicts = findings.filter(({ check }) => check === 'dates' || check === 'unsettled')
  const open = cards.filter(({ key }) => !done.has(key)).length
  const count: Record<Part, number> = { prepared: prepared.items.length, skills: open, dates: undated, texts: texts.length + proof.length + conflicts.length }

  return (
    <Shell
      view={view}
      steps={[{ label: 'To confirm' }]}
      title="To confirm"
      lede="What only you can say, prepared so that you can go through it quickly. Every line names what it rests on, and what you save here is a draft until you publish it."
    >
      <nav className="phq-tabs phq-tabs--links" aria-label="Parts">
        {PARTS.map(({ key, label }) => (
          <Link key={key} href={key === 'prepared' ? PATH : `${PATH}?part=${key}`} prefetch={false} aria-current={key === part ? 'page' : undefined}>
            {label} <span className="phq-count">{count[key]}</span>
          </Link>
        ))}
      </nav>
      {part === 'prepared' ? <Prepared items={prepared.items} settled={prepared.settled} asOf={prepared.asOf} /> : null}
      {part === 'skills' ? (
        <SkillReview
          cards={cards}
          schools={schools}
          confirmed={confirmed}
          skills={rows.map(({ id, name }) => {
            const latest = entries.find((entry) => entry.collection === 'skills' && entry.id === id)?.latest
            return { id, name, groups: Array.isArray(latest?.groups) ? latest.groups.map(String) : [] }
          })}
          groups={SKILL_GROUPS}
          first={typeof record === 'string' ? record : null}
        />
      ) : null}
      {part === 'dates' ? (
        <SkillTimes
          rows={rows.map(
            ({ id, name, met, unknown, dates, edit }): TimeRow => ({
              id,
              name,
              edit,
              met,
              unknown,
              studied: say(dates.studied),
              atWork: say(dates.atWork),
              documented: dates.documented ? { title: dates.documented.title, when: formatDay(dates.documented.provenOn), href: dates.documented.href } : null,
              contradicts: dates.contradicts ? `${dates.contradicts.title}, ${formatPeriod(dates.contradicts.period)}, already lists it.` : null,
            }),
          )}
        />
      ) : null}
      {part === 'texts' ? (
        <>
          <section className="phq-section" aria-labelledby="phq-texts">
            <h2 id="phq-texts">Texts that wait until you have read them</h2>
            <p className="phq-quiet">They speak in your name, so nobody publishes them but you. Read each one as a page, change what is not you, then publish it.</p>
            {texts.length === 0 ? <p className="phq-quiet">Nothing waits.</p> : null}
            <ul className="phq-rows">
              {texts.map((item) => (
                <li key={item.key}>
                  <p className="phq-rows__main">
                    <a href={item.edit}>{item.title}</a> <small>{`${item.state === 'draft' ? 'new' : 'changed'} ${item.type}, ${ago(item.updatedAt)}`}</small>
                  </p>
                  <span className="phq-rows__ways">
                    <a className="phq-link" href={item.preview} target="_blank" rel="noopener">
                      Read it as a page
                    </a>
                    <a className="phq-link" href={`/admin/publishing#${item.key}`}>
                      Publish
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className="phq-section" aria-labelledby="phq-proof">
            <h2 id="phq-proof">Certificates without proof</h2>
            <p className="phq-quiet">The library shows these as hollow sheets. A link to the issuer’s own page, or a picture of the certificate, fills them. Leave them as they are if you have neither.</p>
            {proof.length === 0 ? <p className="phq-quiet">Every completed certificate has its proof.</p> : null}
            <ul className="phq-rows">
              {proof.map((finding) => (
                <li key={finding.id}>
                  <p className="phq-rows__main">
                    <a href={finding.href}>{finding.record}</a> {finding.says}
                  </p>
                  <a className="phq-link" href={finding.href}>
                    Add a link or a picture
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section className="phq-section" aria-labelledby="phq-conflicts">
            <h2 id="phq-conflicts">Dates that contradict each other, or are missing</h2>
            {conflicts.length === 0 ? <p className="phq-quiet">None. {counted(rows.length, 'skill').replace(/^./, (letter) => letter.toUpperCase())}, every school and every role were compared.</p> : null}
            <ul className="phq-rows">
              {conflicts.map((finding) => (
                <li key={finding.id}>
                  <p className="phq-rows__main">
                    <a href={finding.href}>{finding.record}</a> {finding.says}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}
    </Shell>
  )
}
