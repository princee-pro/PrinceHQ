'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'

import type { Change } from '@/admin/changes'
import { MANY_FIELDS, type ManyChange, type ManyField } from '@/admin/many-fields'
import { applyManyAction, choicesAction, compareTwoAction, planManyAction, takeBackAction } from '@/admin/many-actions'
import type { Choices, Plan, Written } from '@/admin/many-store'
import { plural } from '@/content/format'

import { Icon } from './Icon'

// One change to the records he chose (ADR-0044), in three steps that he sees:
// what to change, what it would do to each record, and the drafts. Nothing is
// written before the second one is on his screen.

type Chosen = { key: string; title: string; collection: string }
type Draft = { values: string[]; value: string; words: string; from: string; step: string; find: string; put: string }
const EMPTY: Draft = { values: [], value: '', words: '', from: '10', step: '10', find: '', put: '' }
/** So many at a time go to the server: he sees how far it is, and no request takes long. */
const PART = 25

/** A table that scrolls is reached with the keyboard as well. */
const SCROLLS = { role: 'region', tabIndex: 0 } as const

const waysOf = (field: ManyField): { way: string; label: string }[] => {
  if (field.kind === 'refs' || field.kind === 'options' || field.kind === 'words') return [{ way: 'add', label: 'Add' }, { way: 'remove', label: 'Take away' }]
  return []
}

function toChange(field: ManyField, way: string, draft: Draft): ManyChange | null {
  const base = { field: field.key }
  if (field.kind === 'refs' || field.kind === 'options') return draft.values.length === 0 ? null : { ...base, way: way as 'add', values: field.kind === 'refs' ? draft.values.map(Number) : draft.values }
  if (field.kind === 'ref') return draft.value === '' ? null : { ...base, way: 'set', value: draft.value === 'none' ? null : Number(draft.value) }
  if (field.kind === 'option') return draft.value === '' ? null : { ...base, way: 'set', value: draft.value }
  if (field.kind === 'words') return draft.words.trim() === '' ? null : { ...base, way: way as 'add', words: draft.words }
  if (field.kind === 'order') return Number(draft.step) > 0 && Number(draft.from) >= 0 && draft.from !== '' ? { ...base, way: 'number', from: Number(draft.from), step: Number(draft.step) } : null
  if (field.kind === 'text') return draft.find.trim() === '' || draft.find === draft.put ? null : { ...base, way: 'replace', find: draft.find, put: draft.put }
  return { ...base, way: 'private' }
}

function Values({ options, values, onChange }: { options: { value: string; label: string }[]; values: string[]; onChange: (values: string[]) => void }) {
  const [find, setFind] = useState('')
  const looked = find.trim().toLowerCase()
  const shown = options.filter(({ value, label }) => values.includes(value) || (options.length <= 14 && looked === '') || (looked !== '' && label.toLowerCase().includes(looked)))
  return (
    <div>
      {options.length > 14 ? (
        <label className="phq-field phq-field--find">
          <Icon name="search" size={16} />
          <input type="search" value={find} placeholder="Find one" aria-label="Find one" onChange={(event) => setFind(event.target.value)} />
        </label>
      ) : null}
      <div className="phq-ticks">
        {shown.map(({ value, label }) => (
          <label key={value} className="phq-tick" data-on={values.includes(value) || undefined}>
            <input
              type="checkbox"
              checked={values.includes(value)}
              onChange={(event) => {
                onChange(event.target.checked ? [...values, value] : values.filter((one) => one !== value))
                setFind('')
              }}
            />
            {label}
          </label>
        ))}
      </div>
    </div>
  )
}

/** What a finished change says, with the way back. */
export function Done({ written, onClose }: { written: Written & { says: string }; onClose: () => void }) {
  const router = useRouter()
  const [busy, begin] = useTransition()
  const [back, setBack] = useState<string | null>(null)
  const undo = () =>
    begin(async () => {
      const answer = await takeBackAction(written.operation)
      setBack(answer.ok ? `Taken back in ${plural(answer.written.length, 'record')}.${answer.left.length > 0 ? ` ${plural(answer.left.length, 'record')} changed since and stay as they are.` : ''}` : answer.says)
      router.refresh()
    })
  return (
    <div className="phq-many__done">
      <p role="status">
        {back ?? (written.written.length === 0 ? 'Nothing was written.' : `${written.says}. Saved as ${written.written.length === 1 ? 'a draft' : 'drafts'} in ${plural(written.written.length, 'record')}. Visitors see no change until you publish.`)}
      </p>
      {written.left.length > 0 && !back ? (
        <ul>
          {written.left.slice(0, 8).map(({ title, why }) => (
            <li key={title}>
              {title}: {why}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="phq-many__ways">
        {written.operation !== null && !back ? (
          <button type="button" className="phq-button phq-button--quiet" disabled={busy} onClick={undo}>
            {busy ? 'Taking it back…' : 'Take it back'}
          </button>
        ) : null}
        {back ? null : (
          <Link className="phq-link" href="/admin/publishing" prefetch={false}>
            Read and publish them
          </Link>
        )}
        <button type="button" className="phq-text-button" disabled={busy} onClick={onClose}>
          Close
        </button>
      </p>
    </div>
  )
}

export function Many({ chosen, onClose }: { chosen: Chosen[]; onClose: () => void }) {
  const router = useRouter()
  const head = useRef<HTMLHeadingElement>(null)
  const [busy, begin] = useTransition()
  const kinds = [...new Set(chosen.map(({ collection }) => collection))]
  const fields = MANY_FIELDS.filter((field) => kinds.some((kind) => field.on[kind] !== undefined))
  const [fieldKey, setFieldKey] = useState('')
  const [way, setWay] = useState('add')
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [choices, setChoices] = useState<Choices | null>(null)
  const [plan, setPlan] = useState<(Plan & { change: ManyChange }) | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [written, setWritten] = useState<(Written & { says: string }) | null>(null)
  const [compared, setCompared] = useState<{ titles: [string, string]; changes: Change[] } | null>(null)

  useEffect(() => {
    head.current?.focus()
    void choicesAction().then(setChoices)
  }, [])

  const field = fields.find(({ key }) => key === fieldKey) ?? null
  const change = field ? toChange(field, way, draft) : null
  const put = (next: Partial<Draft>) => {
    setDraft({ ...draft, ...next })
    setPlan(null)
  }
  const look = () =>
    begin(async () => {
      if (!change) return
      const answer = await planManyAction(chosen.map(({ key }) => key), change)
      setFailed(answer.ok ? null : answer.says)
      setPlan(answer.ok ? { ...answer, change } : null)
    })
  const save = () =>
    begin(async () => {
      if (!plan) return
      const rows = plan.rows.map(({ key, stamp, skip }, index) => ({ key, stamp, index, skip })).filter(({ skip }) => skip === null)
      const all: Written = { ok: true, operation: null, written: [], left: [] }
      for (let at = 0; at < rows.length; at += PART) {
        setProgress(at)
        const answer = await applyManyAction(rows.slice(at, at + PART), plan.change, all.operation, at + PART >= rows.length)
        if (!answer.ok) {
          setFailed(answer.says)
          break
        }
        all.operation = answer.operation
        all.written.push(...answer.written)
        all.left.push(...answer.left)
      }
      setProgress(null)
      setWritten({ ...all, says: plan.says })
      router.refresh()
    })
  const compare = () =>
    begin(async () => {
      const answer = await compareTwoAction(chosen.map(({ key }) => key))
      setFailed(answer.ok ? null : answer.says)
      setCompared(answer.ok ? answer : null)
    })

  const options = (of: ManyField): { value: string; label: string }[] =>
    of.kind === 'options' || of.kind === 'option' ? of.options.map(({ value, label }) => ({ value, label })) : of.kind === 'refs' || of.kind === 'ref' ? (choices?.[of.to] ?? []).map(({ value, label }) => ({ value: String(value), label })) : []
  const does = plan?.rows.filter(({ skip }) => skip === null) ?? []
  const live = does.filter(({ visible }) => visible).length
  const waiting = does.filter(({ state }) => state === 'changed').length

  return (
    <section className="phq-many" aria-labelledby="phq-many-title" aria-busy={busy}>
      <header>
        <h2 id="phq-many-title" ref={head} tabIndex={-1}>
          {written ? 'Done' : `Change ${plural(chosen.length, 'record')}`}
        </h2>
        {written ? null : (
          <button type="button" className="phq-text-button" onClick={onClose}>
            Close
          </button>
        )}
      </header>
      {written ? (
        <Done written={written} onClose={onClose} />
      ) : (
        <>
          <div className="phq-many__what">
            <label className="phq-field">
              <span>What to change</span>
              <select
                value={fieldKey}
                onChange={(event) => {
                  setFieldKey(event.target.value)
                  setDraft(EMPTY)
                  setWay('add')
                  setPlan(null)
                  setFailed(null)
                }}
              >
                <option value="">Choose</option>
                {fields.map(({ key, label }) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            {field && waysOf(field).length > 0 ? (
              <div className="phq-tabs" role="group" aria-label="Add or take away">
                {waysOf(field).map((option) => (
                  <button key={option.way} type="button" aria-pressed={way === option.way} onClick={() => { setWay(option.way); setPlan(null) }}>
                    {option.label}
                  </button>
                ))}
              </div>
            ) : null}
            {chosen.length === 2 && kinds.length === 1 && !field ? (
              <button type="button" className="phq-button phq-button--quiet" disabled={busy} onClick={compare}>
                Compare the two
              </button>
            ) : null}
          </div>
          {field?.kind === 'refs' || field?.kind === 'options' ? <Values key={field.key} options={options(field)} values={draft.values} onChange={(values) => put({ values })} /> : null}
          {field?.kind === 'ref' || field?.kind === 'option' ? (
            <label className="phq-field">
              <span>{field.label}</span>
              <select value={draft.value} onChange={(event) => put({ value: event.target.value })}>
                <option value="">Choose</option>
                {field.kind === 'ref' ? <option value="none">None</option> : null}
                {options(field).map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {field?.kind === 'words' ? (
            <label className="phq-field phq-many__words">
              <span>Words, with commas between them</span>
              <input type="text" value={draft.words} maxLength={300} onChange={(event) => put({ words: event.target.value })} />
            </label>
          ) : null}
          {field?.kind === 'order' ? (
            <div className="phq-many__pair">
              <label className="phq-field">
                <span>The first one gets</span>
                <input type="number" min={0} value={draft.from} onChange={(event) => put({ from: event.target.value })} />
              </label>
              <label className="phq-field">
                <span>and each next one so many more</span>
                <input type="number" min={1} value={draft.step} onChange={(event) => put({ step: event.target.value })} />
              </label>
            </div>
          ) : null}
          {field?.kind === 'text' ? (
            <div className="phq-many__pair">
              <label className="phq-field">
                <span>Look for exactly this</span>
                <input type="text" value={draft.find} maxLength={200} onChange={(event) => put({ find: event.target.value })} />
              </label>
              <label className="phq-field">
                <span>Write this in its place</span>
                <input type="text" value={draft.put} maxLength={200} onChange={(event) => put({ put: event.target.value })} />
              </label>
            </div>
          ) : null}
          {field?.kind === 'private' ? <p className="phq-quiet">Each of them gets a draft that is private. They leave the site when you publish that draft, and not before.</p> : null}
          {failed ? (
            <p className="phq-message" role="alert" data-failed="">
              {failed}
            </p>
          ) : null}
          {field && !plan ? (
            <button type="button" className="phq-button" disabled={busy || !change} onClick={look}>
              {busy ? 'Looking…' : 'Show me what would change'}
            </button>
          ) : null}
          {plan ? (
            <div className="phq-plan">
              <p role="status">
                {does.length === 0 ? 'Nothing would change.' : `${plural(does.length, 'record')} would change${plan.rows.length > does.length ? `, ${plan.rows.length - does.length} would not` : ''}.`}{' '}
                {does.length > 0 ? `${live === 0 ? 'None of them is on the site now' : `${live} of them ${live === 1 ? 'is' : 'are'} on the site now: visitors keep the version they see until you publish the draft`}${waiting > 0 ? `. ${waiting} ${waiting === 1 ? 'has' : 'have'} a draft that waits already, and this joins it` : ''}.` : ''}
              </p>
              <div className="phq-plan__scroll" {...SCROLLS} aria-label="What would change">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Record</th>
                      <th scope="col">Now</th>
                      <th scope="col">Then</th>
                      <th scope="col">Shown by</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...does, ...plan.rows.filter(({ skip }) => skip !== null)].map((row) => (
                      <tr key={row.key} data-skip={row.skip !== null || undefined}>
                        <th scope="row">
                          {row.title}
                          <small>{`${row.noun}, ${row.visible ? 'on the site' : 'not on the site'}`}</small>
                        </th>
                        {row.skip ? (
                          <td colSpan={2}>{row.skip}</td>
                        ) : (
                          <>
                            <td>{row.before ?? 'Nothing'}</td>
                            <td>{row.after ?? 'Nothing'}</td>
                          </>
                        )}
                        <td>{row.usedBy.length === 0 ? '' : row.usedBy.length <= 2 ? row.usedBy.join(', ') : `${row.usedBy.slice(0, 2).join(', ')} and ${row.usedBy.length - 2} more`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {does.length > 0 ? (
                <p className="phq-many__ways">
                  <button type="button" className="phq-button" disabled={busy} onClick={save}>
                    {progress !== null ? `Saving, ${progress} of ${does.length}…` : `Save ${plural(does.length, 'draft')}`}
                  </button>
                  <span className="phq-quiet">One press takes all of it back.</span>
                </p>
              ) : null}
            </div>
          ) : null}
          {compared && !field ? (
            <div className="phq-plan">
              <div className="phq-plan__scroll" {...SCROLLS} aria-label="The two beside each other">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">What differs</th>
                      <th scope="col">{compared.titles[0]}</th>
                      <th scope="col">{compared.titles[1]}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compared.changes.map((row) => (
                      <tr key={row.field}>
                        <th scope="row">{row.label}</th>
                        <td>{row.before ?? 'Nothing'}</td>
                        <td>{row.after ?? 'Nothing'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {compared.changes.length === 0 ? <p role="status">They say the same in every field.</p> : null}
            </div>
          ) : null}
        </>
      )}
    </section>
  )
}
