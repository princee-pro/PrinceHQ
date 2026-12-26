'use client'

import { useActionState, useEffect, useRef, useState } from 'react'

import { publishSelection, type ReviewActionState } from '@/admin/review-actions'
import type { Waiting } from '@/admin/waiting'

// What waits, each with what it would change (ADR-0025). A client component
// for the pending state, the result and the second question before something
// leaves or joins the site; the work is the server action.

export type WaitingCard = Waiting & { when: string; /** What publishing it would bring that is not there now. */ checks: string[] }

const SHOWN = 5

function Outcome({ state }: { state: ReviewActionState }) {
  if (!state) return null
  if (!state.ok) return <p className="phq-message" data-failed>{state.message}</p>
  return (
    <>
      {state.succeeded.length > 0 ? <p className="phq-message">Published: {state.succeeded.map(({ title }) => title).join(', ')}.</p> : null}
      {state.failed.map((item) => (
        <p key={item.key} className="phq-message" data-failed>
          {item.title ?? 'A record'} was not published. {item.reason}
        </p>
      ))}
    </>
  )
}

/** A button that asks once more where the result is hard to miss for a visitor. */
function WayButton({ value, label, confirm, quiet, pending, name = 'one' }: { value: string; label: string; confirm: boolean; quiet: boolean; pending: boolean; name?: string }) {
  const [asked, setAsked] = useState(false)
  useEffect(() => {
    if (!asked) return
    const forget = window.setTimeout(() => setAsked(false), 6000)
    return () => window.clearTimeout(forget)
  }, [asked])
  const waits = confirm && !asked
  return (
    <button
      type={waits ? 'button' : 'submit'}
      name={waits ? undefined : name}
      value={waits ? undefined : value}
      className={`phq-button${quiet && !asked ? ' phq-button--quiet' : ''}`}
      data-asked={asked || undefined}
      disabled={pending}
      // After the click, never before it: the same click must not submit as well.
      onClick={waits ? (event) => { event.preventDefault(); window.setTimeout(() => setAsked(true), 0) } : undefined}
    >
      {asked ? `Yes: ${label.charAt(0).toLowerCase()}${label.slice(1)}` : label}
    </button>
  )
}

export function PublishForm({ cards, empty }: { cards: WaitingCard[]; empty: string | null }) {
  const [state, action, pending] = useActionState(publishSelection, null)
  const [chosen, setChosen] = useState<string[]>([])
  const form = useRef<HTMLFormElement>(null)
  const present = chosen.filter((key) => cards.some((card) => card.key === key))
  return (
    <form ref={form} action={action} aria-busy={pending}>
      <div aria-live="polite">
        <Outcome state={state} />
      </div>
      {cards.length === 0 && empty ? <p className="phq-quiet">{empty}</p> : null}
      {cards.length > 1 ? (
        <div className="phq-bulk">
          <label>
            <input type="checkbox" checked={present.length === cards.length} onChange={(event) => setChosen(event.target.checked ? cards.map(({ key }) => key) : [])} />
            {present.length === 0 ? 'Choose all' : `${present.length} of ${cards.length} chosen`}
          </label>
          {present.length > 0 ? (
            <>
              <WayButton key={`p${present.length}`} name="mode" value="publish" label={`Publish ${present.length}`} confirm quiet={false} pending={pending} />
              <span className="phq-quiet">Each keeps the visibility it has now.</span>
            </>
          ) : null}
        </div>
      ) : null}
      {cards.map((card) => {
        const [first, second] = card.ways
        return (
          <article key={card.key} id={card.anchor} className="phq-card">
            <header>
              {cards.length > 1 ? (
                <input
                  type="checkbox"
                  name="item"
                  value={card.key}
                  aria-label={`Choose ${card.title}`}
                  checked={present.includes(card.key)}
                  onChange={(event) => setChosen(event.target.checked ? [...present, card.key] : present.filter((key) => key !== card.key))}
                />
              ) : null}
              <h3>
                <a href={card.editUrl}>{card.title}</a>
              </h3>
              <span className="phq-state" data-state={card.state}>
                {card.state === 'draft' ? 'Draft' : 'Changes wait'}
              </span>
              <p>
                {card.type}
                {card.under ? ` of ${card.under}` : ''}, edited {card.when}
              </p>
            </header>
            {card.checks.length > 0 ? (
              <div className="phq-first">
                <h4>Look at this first</h4>
                <ul>
                  {card.checks.map((says) => (
                    <li key={says}>{says}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {card.changes.length > 0 ? (
              <table className="phq-changes">
                <caption className="phq-visually-hidden">What would change in {card.title}</caption>
                <thead>
                  <tr>
                    <th scope="col">Changes</th>
                    <th scope="col">On the site now</th>
                    <th scope="col">After publishing</th>
                  </tr>
                </thead>
                <tbody>
                  {card.changes.slice(0, SHOWN).map((change) => (
                    <tr key={change.field}>
                      <th scope="row">{change.label}</th>
                      <td>{change.before ?? <i>{change.after === 'Changed inside' ? 'The parts as they are' : 'Empty'}</i>}</td>
                      <td>{change.after ?? <i>Empty</i>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="phq-quiet">{card.state === 'changed' ? 'The draft says the same as the site. Publishing only settles it.' : null}</p>
            )}
            {card.changes.length > SHOWN ? <p className="phq-quiet">And {card.changes.length - SHOWN} more fields.</p> : null}
            <footer>
              <p>
                {card.now}
              </p>
              <a className="phq-link" href={card.versionsUrl}>
                Earlier versions
              </a>
              <a className="phq-button phq-button--quiet" href={card.previewUrl} target="_blank" rel="noopener">
                Preview
              </a>
              {second ? <WayButton value={`${second.mode}|${card.key}`} label={second.label} confirm={second.confirm} quiet pending={pending} /> : null}
              <WayButton value={`${first.mode}|${card.key}`} label={first.label} confirm={first.confirm} quiet={false} pending={pending} />
            </footer>
          </article>
        )
      })}
    </form>
  )
}
