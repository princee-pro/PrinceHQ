'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { acceptPreparedAction, askAgainAction, settlePreparedAction, takeWayAction } from '@/admin/confirm-actions'
import type { Item, Level } from '@/admin/prepared'
import { plural } from '@/content/format'

// Prepared for him (ADR-0043): what the evidence supports, what it only
// suggests, where two sources disagree, and where there is nothing to go on.
// What a document says is ticked, a guess is not, and nothing is saved until
// he presses. Then it is a draft.

type Answer = Awaited<ReturnType<typeof acceptPreparedAction>>

const SECTIONS: Record<Level, { title: string; about: string; none: string }> = {
  conflict: { title: 'Two sources disagree', about: 'A visitor could find the same contradiction. Your record stays as it is until you decide which of the two is right.', none: 'No contradiction is known.' },
  documented: { title: 'A document says so', about: 'Each line rests on something that can be opened. They are ticked: untick what is not true, then save the others as drafts.', none: 'Nothing waits here.' },
  likely: { title: 'Likely, and only you know', about: 'Your own words or the name of a subject point to it. That is a sign and not a proof, so nothing is ticked.', none: 'Nothing waits here.' },
  unknown: { title: 'Nothing to go on', about: 'No record, document or repository says anything about these. Add what you know, or leave them as they are. Not knowing is a fine answer.', none: 'Nothing waits here.' },
}

const grouped = (items: readonly Item[]): { record: Item['record']; items: Item[] }[] => {
  const groups = new Map<string, { record: Item['record']; items: Item[] }>()
  for (const item of items) {
    const name = `${item.record.edit} ${item.record.title}`
    const group = groups.get(name) ?? { record: item.record, items: [] }
    group.items.push(item)
    groups.set(name, group)
  }
  return [...groups.values()]
}

function Lines({ level, items, busy, onSave, onSettle }: { level: Level; items: Item[]; busy: boolean; onSave: (ids: string[]) => void; onSettle: (ids: string[]) => void }) {
  // What was unticked of the documented, or ticked of the likely: new lines get the state of their kind.
  const [turned, setTurned] = useState<ReadonlySet<string>>(new Set())
  const on = (id: string) => (level === 'documented') !== turned.has(id)
  const chosen = items.filter(({ id }) => on(id)).map(({ id }) => id)
  const turn = (id: string) => setTurned(new Set(turned.has(id) ? [...turned].filter((one) => one !== id) : [...turned, id]))
  return (
    <div>
      <div className="phq-prepared">
        {grouped(items).map(({ record, items: own }) => (
          <section key={`${record.edit} ${record.title}`} aria-label={record.title}>
            <h3>
              <a href={record.edit}>{record.title}</a> <small>{record.kind}</small>
            </h3>
            <ul>
              {own.map((item) => (
                <li key={item.id}>
                  <label className="phq-prepared__line">
                    <input type="checkbox" checked={on(item.id)} disabled={busy} onChange={() => turn(item.id)} />
                    <span>
                      <b>{item.skill?.name}</b>
                      <span>
                        {item.evidence}
                        {item.where ? <small>{item.where}</small> : null}
                      </span>
                    </span>
                  </label>
                  <button type="button" className="phq-text-button" disabled={busy} onClick={() => onSettle([item.id])}>
                    Not true<span className="phq-visually-hidden">: {item.skill?.name} for {record.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="phq-prepared__save">
        <button type="button" className="phq-button" disabled={busy || chosen.length === 0} onClick={() => onSave(chosen)}>
          {busy ? 'Saving…' : chosen.length === 0 ? 'Tick what is true' : `Save ${plural(chosen.length, 'line')} as drafts`}
        </button>
      </p>
    </div>
  )
}

export function Prepared({ items, settled, asOf }: { items: Item[]; settled: number; asOf: string | null }) {
  const router = useRouter()
  const [busy, begin] = useTransition()
  const [message, setMessage] = useState<Answer | null>(null)
  const act = (work: () => Promise<Answer>) =>
    begin(async () => {
      const answer = await work()
      setMessage(answer)
      if (answer.ok) router.refresh()
    })
  const save = (ids: string[]) => act(() => acceptPreparedAction(ids))
  const settle = (ids: string[]) => act(() => settlePreparedAction(ids))
  const of = (level: Level) => items.filter((item) => item.level === level)

  return (
    <div className="phq-prepared-all">
      <p className="phq-message" role="status" data-failed={message && !message.ok ? '' : undefined}>
        {message?.says}
      </p>
      {(['conflict', 'documented', 'likely', 'unknown'] as const).map((level) => {
        const own = of(level)
        const { title, about, none } = SECTIONS[level]
        return (
          <section key={level} className="phq-section" aria-labelledby={`phq-${level}`}>
            <h2 id={`phq-${level}`}>
              {title} <span className="phq-count">{own.length}</span>
            </h2>
            <p className="phq-quiet">{own.length === 0 ? none : about}</p>
            {own.length === 0 ? null : level === 'conflict' ? (
              <ul className="phq-disagree">
                {own.map((item) => (
                  <li key={item.id}>
                    <h3>
                      <a href={item.record.edit}>{item.record.title}</a>
                    </h3>
                    <dl>
                      {item.says ? (
                        <div>
                          <dt>Your record says</dt>
                          <dd>{item.says}</dd>
                        </div>
                      ) : null}
                      <div>
                        <dt>{item.where ?? 'The check says'}</dt>
                        <dd>{item.evidence}</dd>
                      </div>
                    </dl>
                    <p className="phq-disagree__ways">
                      {item.ways.map((label, index) => (
                        <button key={label} type="button" className="phq-button phq-button--quiet" disabled={busy} onClick={() => act(() => takeWayAction(item.id, index))}>
                          {label}
                        </button>
                      ))}
                      <button type="button" className="phq-button phq-button--quiet" disabled={busy} onClick={() => settle([item.id])}>
                        My record is right
                      </button>
                      <a className="phq-link" href={item.record.edit}>
                        Open the record
                      </a>
                    </p>
                  </li>
                ))}
              </ul>
            ) : level === 'unknown' ? (
              <ul className="phq-rows">
                {own.map((item) => (
                  <li key={item.id}>
                    <p className="phq-rows__main">
                      <a href={item.key?.startsWith('education') ? `/admin/confirm?part=skills&record=${encodeURIComponent(item.key)}` : item.record.edit}>{item.record.title}</a> <small>{item.record.kind}</small>
                      <span className="phq-prepared__why">
                        {item.evidence}
                        {item.where ? ` (${item.where}.)` : null}
                      </span>
                    </p>
                    <button type="button" className="phq-text-button" disabled={busy} onClick={() => settle([item.id])}>
                      Leave it as it is<span className="phq-visually-hidden">: {item.record.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Lines level={level} items={own} busy={busy} onSave={save} onSettle={settle} />
            )}
          </section>
        )
      })}
      <p className="phq-quiet">
        {asOf ? `Repositories, certificates and messages were read on ${asOf}. What your own records say is read at every visit. ` : 'What your own records say is read at every visit. '}
        {settled > 0 ? (
          <button type="button" className="phq-text-button" disabled={busy} onClick={() => act(() => askAgainAction())}>
            Ask me again about the {settled} I settled
          </button>
        ) : null}
      </p>
    </div>
  )
}
