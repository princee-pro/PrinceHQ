'use client'

import { useActionState } from 'react'

import { publishSelection, type ReviewActionState } from '@/admin/review-actions'

// The review queue's form (P2-03 section 1.4). A client component only for
// the pending state and the result; the work is the server action.

export type ReviewRow = {
  key: string
  kind: 'collection' | 'global'
  title: string
  label: string
  visibility: 'public' | 'private' | null
  updated: string
  editUrl: string
}

function Outcome({ state }: { state: ReviewActionState }) {
  if (!state) return null
  if (!state.ok) return <p className="phq-review__message phq-review__message--failed">{state.message}</p>
  return (
    <div className="phq-review__outcome">
      {state.succeeded.length > 0 && (
        <div>
          <p className="phq-review__message">Published ({state.succeeded.length})</p>
          <ul>
            {state.succeeded.map((item) => (
              <li key={item.key}>{item.title}</li>
            ))}
          </ul>
        </div>
      )}
      {state.failed.length > 0 && (
        <div>
          <p className="phq-review__message phq-review__message--failed">Not published ({state.failed.length})</p>
          <ul>
            {state.failed.map((item) => (
              <li key={item.key}>
                {item.title ?? item.key}: {item.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export function ReviewForm({ rows }: { rows: ReviewRow[] }) {
  const [state, action, pending] = useActionState(publishSelection, null)
  return (
    <form action={action} className="phq-review" aria-busy={pending}>
      <div aria-live="polite">
        <Outcome state={state} />
      </div>
      {rows.length === 0 ? (
        <p className="phq-review__empty">Nothing is waiting: every document&apos;s latest version is published.</p>
      ) : (
        <>
          <div className="phq-review__bulk">
            <span className="phq-label">With the selection</span>
            <button type="submit" name="mode" value="publish" className="phq-button" disabled={pending}>
              Publish
            </button>
            <button type="submit" name="mode" value="publish-public" className="phq-button phq-button--quiet" disabled={pending}>
              Publish as public
            </button>
          </div>
          <table className="phq-table">
            <thead>
              <tr>
                <th scope="col">
                  <span className="phq-visually-hidden">Select</span>
                </th>
                <th scope="col">Title</th>
                <th scope="col">Collection</th>
                <th scope="col">Visibility</th>
                <th scope="col">Last update</th>
                <th scope="col">
                  <span className="phq-visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <td>
                    <input type="checkbox" name="item" value={row.key} aria-label={`Select ${row.title}`} />
                  </td>
                  <td>
                    <a href={row.editUrl}>{row.title}</a>
                  </td>
                  <td>{row.label}</td>
                  <td>{row.visibility === null ? '—' : row.visibility === 'public' ? 'Public' : 'Private'}</td>
                  <td>{row.updated}</td>
                  <td className="phq-table__actions">
                    <button type="submit" name="one" value={`publish|${row.key}`} className="phq-button" disabled={pending}>
                      Publish
                    </button>
                    {row.kind === 'collection' && (
                      <button
                        type="submit"
                        name="one"
                        value={`publish-public|${row.key}`}
                        className="phq-button phq-button--quiet"
                        disabled={pending}
                      >
                        Publish as public
                      </button>
                    )}
                    <a href={row.editUrl} className="phq-link">
                      Edit
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </form>
  )
}
