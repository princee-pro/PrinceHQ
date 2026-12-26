'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'

import type { CardKind, SchoolCard, SkillCard } from '@/admin/confirm'
import { addSubjectAction, confirmSkillsAction, reopenAction } from '@/admin/confirm-actions'

import { Icon } from './Icon'

// One record at a time (ADR-0039): its own words, the skills it names now,
// the skills its words suggest, and all the others behind a word to look for.
// "Confirm" keeps what is ticked and goes to the next one.

type Skill = { id: number; name: string; groups: string[] }
type Props = { cards: SkillCard[]; schools: SchoolCard[]; confirmed: string[]; skills: Skill[]; groups: { label: string; value: string }[]; /** The record a link asked for. */ first: string | null }

const KINDS: { kind: CardKind; title: string; asks: string }[] = [
  { kind: 'education', title: 'Schools', asks: 'Which skills did this subject teach you?' },
  { kind: 'credentials', title: 'Certificates and courses', asks: 'Which skills did it teach you?' },
  { kind: 'experience', title: 'Roles', asks: 'Which skills did you use there?' },
  { kind: 'projects', title: 'Projects', asks: 'Which skills does it show, and what is it made with?' },
]

function Tick({ skill, checked, because, onChange }: { skill: Skill; checked: boolean; because?: string; onChange: (on: boolean) => void }) {
  return (
    <label className="phq-tick" data-on={checked || undefined}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>
        {skill.name}
        {because && because.toLowerCase() !== skill.name.toLowerCase() ? <small>you wrote “{because}”</small> : null}
      </span>
    </label>
  )
}

/** The groups a record's own name points at are open from the start. */
const pointsAt = (title: string, label: string) => title.toLowerCase().split(/[^a-z]+/).some((word) => word.length > 4 && label.toLowerCase().includes(word))

function School({ school, busy, onAdd }: { school: SchoolCard; busy: boolean; onAdd: (name: string) => void }) {
  const [name, setName] = useState('')
  const [open, setOpen] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  // He pressed "Add a subject": the next thing he does is type its name.
  useEffect(() => {
    if (open) field.current?.focus()
  }, [open])
  if (!open) {
    return (
      <button type="button" className="phq-subject__open" onClick={() => setOpen(true)}>
        <Icon name="plus" size={14} />
        <span>{school.subjects === 0 ? 'No subject yet. Add one' : 'Add a subject'}</span>
        <span className="phq-visually-hidden"> at {school.title}</span>
      </button>
    )
  }
  return (
    <form
      className="phq-subject"
      onSubmit={(event) => {
        event.preventDefault()
        if (name.trim() === '') return
        onAdd(name)
        setName('')
      }}
    >
      <label>
        <span>A subject you had at {school.title}</span>
        <input type="text" ref={field} value={name} maxLength={120} onChange={(event) => setName(event.target.value)} />
      </label>
      <button type="submit" className="phq-button phq-button--quiet" disabled={busy || name.trim() === ''}>
        Add
      </button>
    </form>
  )
}

export function SkillReview({ cards, schools, confirmed, skills, groups, first }: Props) {
  const router = useRouter()
  const [busy, begin] = useTransition()
  const [done, setDone] = useState<ReadonlySet<string>>(new Set(confirmed))
  const [current, setCurrent] = useState<string | null>((first ? cards.find(({ key }) => key === first || key.startsWith(`${first}:`)) : undefined)?.key ?? cards.find(({ key }) => !confirmed.includes(key))?.key ?? cards[0]?.key ?? null)
  const [ticks, setTicks] = useState<Record<string, number[]>>({})
  const [find, setFind] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; says: string } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  const card = cards.find(({ key }) => key === current) ?? null
  const left = cards.filter(({ key }) => !done.has(key)).length
  const byId = useMemo(() => new Map(skills.map((skill) => [skill.id, skill])), [skills])
  const chosen = card ? (ticks[card.key] ?? card.linked) : []
  const changed = card !== null && (chosen.length !== card.linked.length || chosen.some((id) => !card.linked.includes(id)))

  const go = (key: string | null, focus = true) => {
    setCurrent(key)
    setFind('')
    if (focus)
      window.setTimeout(() => {
        heading.current?.focus({ preventScroll: true })
        heading.current?.closest('section')?.scrollIntoView({ block: 'nearest' })
      }, 0)
  }
  const nextAfter = (key: string, after: ReadonlySet<string>): string | null => {
    const at = cards.findIndex((one) => one.key === key)
    return [...cards.slice(at + 1), ...cards.slice(0, at)].find((one) => !after.has(one.key))?.key ?? null
  }
  const tick = (id: number, on: boolean) => {
    if (!card) return
    setTicks({ ...ticks, [card.key]: on ? [...chosen, id] : chosen.filter((one) => one !== id) })
    // Found and ticked: the next word he looks for is another one.
    if (on) setFind('')
  }

  const confirm = () => {
    if (!card) return
    begin(async () => {
      const answer = await confirmSkillsAction(card.key, chosen)
      setMessage({ ok: answer.ok, says: `${card.title}: ${answer.says}` })
      if (!answer.ok) return
      const after = new Set([...done, card.key])
      setDone(after)
      go(nextAfter(card.key, after) ?? card.key)
      router.refresh()
    })
  }
  const again = () => {
    if (!card) return
    begin(async () => {
      const answer = await reopenAction(card.key)
      setMessage(answer)
      if (answer.ok) setDone(new Set([...done].filter((key) => key !== card.key)))
    })
  }
  const add = (school: number, name: string) =>
    begin(async () => {
      const answer = await addSubjectAction(school, name)
      setMessage(answer)
      if (answer.ok) router.refresh()
    })

  const looked = find.trim().toLowerCase()
  const listed = new Set(card ? [...card.linked, ...card.hints.map(({ id }) => id)] : [])
  // A skill he ticked from the long list stays where he can see it.
  const extra = chosen.filter((id) => !listed.has(id))
  const others = skills.filter(({ id, name }) => !listed.has(id) && !extra.includes(id) && (looked === '' || name.toLowerCase().includes(looked)))
  // What he looks for, or the skills that are in no group.
  const loose = looked === '' ? others.filter((skill) => !groups.some(({ value }) => skill.groups.includes(value))) : others

  return (
    <>
      <p className="phq-message phq-confirm__said" role="status" data-failed={message && !message.ok ? '' : undefined}>
        {message?.says}
      </p>
      <div className="phq-confirm">
        <nav className="phq-confirm__list" aria-label="Records">
          <p className="phq-quiet">{left === 0 ? 'All confirmed. Open any of them again when something changes.' : `${cards.length - left} of ${cards.length} confirmed`}</p>
          {KINDS.map(({ kind, title }) => {
            const own = cards.filter((one) => one.kind === kind)
            const open = own.filter(({ key }) => !done.has(key)).length
            return (
              <details key={kind} open={card?.kind === kind || undefined}>
                <summary>
                  <Icon name="chevron" size={14} />
                  {title} <small>{open === 0 ? 'done' : `${open} to go`}</small>
                </summary>
                {(kind === 'education' ? schools.map((school) => ({ key: String(school.id), name: school.title, school, own: own.filter(({ id }) => id === school.id) })) : [{ key: kind, name: null, school: null, own }]).map((part) => (
                  <ul key={part.key}>
                    {part.school && part.own.length === 0 ? (
                      <li>
                        <p>{part.name}</p>
                      </li>
                    ) : null}
                    {part.own.map((one, index) => (
                      <li key={one.key}>
                        {(one.kind === 'education' || one.kind === 'credentials') && one.under !== part.own[index - 1]?.under ? <p>{one.under}</p> : null}
                        <button type="button" aria-current={one.key === current || undefined} data-done={done.has(one.key) || undefined} onClick={() => go(one.key)}>
                          <Icon name={done.has(one.key) ? 'check' : 'chevron'} size={14} />
                          <span>{one.title}</span>
                          <small>{(ticks[one.key] ?? one.linked).length || 'none'}</small>
                        </button>
                      </li>
                    ))}
                    {part.school ? (
                      <li>
                        <School school={part.school} busy={busy} onAdd={(name) => add(part.school.id, name)} />
                      </li>
                    ) : null}
                  </ul>
                ))}
              </details>
            )
          })}
        </nav>
        {card ? (
          <section className="phq-confirm__card" aria-labelledby="phq-confirm-title" aria-busy={busy}>
            <header>
              <h2 id="phq-confirm-title" ref={heading} tabIndex={-1}>
                {card.title}
              </h2>
              <p>{[card.under, card.when].filter(Boolean).join(', ')}</p>
            </header>
            {card.says ? <p className="phq-confirm__says">{card.says}</p> : null}
            {card.topics.length > 0 ? <p className="phq-confirm__says">{card.topics.join('. ')}.</p> : null}
            {!card.says && card.topics.length === 0 ? (
              <p className="phq-quiet">
                This record says nothing about what it covered. <a href={card.edit}>Add a sentence or its topics</a>, or tick from what you remember.
              </p>
            ) : null}
            <fieldset>
              <legend>{KINDS.find(({ kind }) => kind === card.kind)?.asks}</legend>
              {card.linked.length + extra.length > 0 ? (
                <div className="phq-ticks">
                  {[...card.linked, ...extra].map((id) => {
                    const skill = byId.get(id)
                    return skill ? <Tick key={id} skill={skill} checked={chosen.includes(id)} onChange={(on) => tick(id, on)} /> : null
                  })}
                </div>
              ) : (
                <p className="phq-quiet">It names none yet.</p>
              )}
            </fieldset>
            {card.hints.length > 0 ? (
              <fieldset>
                <legend>Its own words also name these. Tick the ones that are true.</legend>
                <div className="phq-ticks">
                  {card.hints.map((hint) => {
                    const skill = byId.get(hint.id)
                    return skill ? <Tick key={hint.id} skill={skill} because={hint.because} checked={chosen.includes(hint.id)} onChange={(on) => tick(hint.id, on)} /> : null
                  })}
                </div>
              </fieldset>
            ) : null}
            <fieldset>
              <legend>Anything else?</legend>
              <label className="phq-field phq-field--find">
                <Icon name="search" size={16} />
                <input type="search" value={find} placeholder="Find a skill" aria-label="Find a skill" onChange={(event) => setFind(event.target.value)} />
              </label>
              {groups.map((group) => {
                const own = looked === '' ? others.filter((skill) => skill.groups.includes(group.value)) : []
                if (own.length === 0) return null
                return (
                  <details key={`${card.key}:${group.value}`} className="phq-confirm__more" open={pointsAt(card.title, group.label) || undefined}>
                    <summary>
                      <Icon name="chevron" size={14} />
                      {group.label} <small>{own.length}</small>
                    </summary>
                    <div className="phq-ticks">
                      {own.map((skill) => (
                        <Tick key={skill.id} skill={skill} checked={false} onChange={(on) => tick(skill.id, on)} />
                      ))}
                    </div>
                  </details>
                )
              })}
              {loose.length > 0 ? (
                <div className="phq-ticks phq-confirm__rest">
                  {loose.map((skill) => (
                    <Tick key={skill.id} skill={skill} checked={false} onChange={(on) => tick(skill.id, on)} />
                  ))}
                </div>
              ) : null}
              <p className="phq-quiet">
                {looked !== '' && !skills.some(({ name }) => name.toLowerCase().includes(looked)) ? 'No skill is called that. ' : ''}Not in the list?{' '}
                <Link href="/admin/collections/skills/create" target="_blank" prefetch={false}>
                  Add a new skill
                </Link>{' '}
                and load this page again.
              </p>
            </fieldset>
            <footer>
              <button type="button" className="phq-button" disabled={busy} onClick={confirm}>
                {busy ? 'Saving…' : changed ? 'Save these and go on' : chosen.length === 0 ? 'None of them, go on' : 'These are right, go on'}
              </button>
              {left > 1 ? (
                <button type="button" className="phq-button phq-button--quiet" disabled={busy} onClick={() => go(nextAfter(card.key, done))}>
                  Later
                </button>
              ) : null}
              {done.has(card.key) ? (
                <button type="button" className="phq-text-button" disabled={busy} onClick={again}>
                  Put it back on the list
                </button>
              ) : null}
              <a className="phq-link" href={card.edit}>
                Open the whole record
              </a>
            </footer>
          </section>
        ) : (
          <p className="phq-quiet">No school, certificate, role or project is on the site yet.</p>
        )}
      </div>
    </>
  )
}
