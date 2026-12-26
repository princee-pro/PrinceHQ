'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { saveMetAction } from '@/admin/confirm-actions'
import type { Met } from '@/content/skill-dates'

import { Icon } from './Icon'

// Four dates per skill (ADR-0039). The first column is his own word and the
// only one he types. The other three are read from his records, so that he
// can answer beside them; they change when the records do.

type Said = { title: string; when: string; href: string | null } | null
export type TimeRow = { id: number; name: string; edit: string; met: Met | null; studied: Said; atWork: Said; documented: Said; contradicts: string | null }
type Answer = { year: string; about: boolean; how: string }

const of = (met: Met | null): Answer => ({ year: met ? String(met.year) : '', about: met?.about ?? true, how: met?.how ?? '' })
const same = (a: Answer, b: Answer) => a.year === b.year && (a.year === '' || (a.about === b.about && a.how.trim() === b.how.trim()))

function Record({ said, none }: { said: Said; none: string }) {
  if (!said) return <span className="phq-times__none">{none}</span>
  return (
    <>
      <b>{said.when}</b>
      <small>{said.href ? <a href={said.href}>{said.title}</a> : said.title}</small>
    </>
  )
}

export function SkillTimes({ rows }: { rows: TimeRow[] }) {
  const router = useRouter()
  const [busy, begin] = useTransition()
  const [answers, setAnswers] = useState<Record<number, Answer>>({})
  const [find, setFind] = useState('')
  const [only, setOnly] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; says: string } | null>(null)

  const now = (row: TimeRow) => answers[row.id] ?? of(row.met)
  const changed = rows.filter((row) => !same(now(row), of(row.met)))
  const shown = rows.filter((row) => row.name.toLowerCase().includes(find.trim().toLowerCase()) && (!only || row.met === null))
  const put = (row: TimeRow, change: Partial<Answer>) => setAnswers({ ...answers, [row.id]: { ...now(row), ...change } })
  const save = () =>
    begin(async () => {
      const answer = await saveMetAction(changed.map((row) => ({ id: row.id, ...now(row) })))
      setMessage(answer)
      if (!answer.ok) return
      setAnswers({})
      router.refresh()
    })

  return (
    <>
      <p className="phq-lede phq-times__about">
        When you first met a skill is not when you studied it, used it at work or got a certificate for it. Only you know the first one: a year is enough, and “about” is the default. Leave a row empty when you do not know. The other three are read from your records.
      </p>
      <div className="phq-times__tools">
        <label className="phq-field phq-field--find">
          <Icon name="search" size={16} />
          <input type="search" value={find} placeholder="Find a skill" aria-label="Find a skill" onChange={(event) => setFind(event.target.value)} />
        </label>
        <label className="phq-times__only">
          <input type="checkbox" checked={only} onChange={(event) => setOnly(event.target.checked)} />
          Only those without your word
        </label>
      </div>
      <table className="phq-times">
        <thead>
          <tr>
            <th scope="col">Skill</th>
            <th scope="col">First met: your word</th>
            <th scope="col">Studied</th>
            <th scope="col">Used at work</th>
            <th scope="col">First certificate to check</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((row) => {
            const answer = now(row)
            return (
              <tr key={row.id} data-changed={!same(answer, of(row.met)) || undefined}>
                <th scope="row">
                  <a href={row.edit}>{row.name}</a>
                </th>
                <td data-label="First met: your word">
                  <span className="phq-times__word">
                    <input type="number" inputMode="numeric" min={1990} max={new Date().getFullYear()} placeholder="Year" aria-label={`Year you first met ${row.name}`} value={answer.year} onChange={(event) => put(row, { year: event.target.value })} />
                    {answer.year !== '' ? (
                      <>
                        <label>
                          <input type="checkbox" checked={answer.about} onChange={(event) => put(row, { about: event.target.checked })} />
                          about
                        </label>
                        <input type="text" maxLength={140} placeholder="Where or how, if you like" aria-label={`Where or how you first met ${row.name}`} value={answer.how} onChange={(event) => put(row, { how: event.target.value })} />
                      </>
                    ) : null}
                  </span>
                  {row.contradicts ? <small className="phq-times__wrong">{row.contradicts}</small> : null}
                </td>
                <td data-label="Studied">
                  <Record said={row.studied} none="No dated course or subject" />
                </td>
                <td data-label="Used at work">
                  <Record said={row.atWork} none="No role lists it" />
                </td>
                <td data-label="First certificate to check">
                  <Record said={row.documented} none="None" />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {shown.length === 0 ? <p className="phq-quiet">{only && find === '' ? 'You have said it for every skill.' : 'No skill is called that.'}</p> : null}
      <div className="phq-times__save">
        <button type="button" className="phq-button" disabled={busy || changed.length === 0} onClick={save}>
          {busy ? 'Saving…' : changed.length === 0 ? 'Nothing to save' : `Save ${changed.length} as ${changed.length === 1 ? 'a draft' : 'drafts'}`}
        </button>
        <p role="status" data-failed={message && !message.ok ? '' : undefined}>
          {message?.says}
        </p>
      </div>
    </>
  )
}
