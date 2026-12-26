'use client'

import { toast, useAllFormFields, useConfig, useDocumentInfo, useField, useForm } from '@payloadcms/ui'
import type { ClientField, FormState, JSONFieldClientProps } from 'payload'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { isPart, type Part, PART_GROUPS, type PartKind, partName, PARTS, readParts } from '@/content/parts'
import { type Template, TEMPLATES } from '@/content/templates'

import { Icon } from './Icon'

// The parts of a page as things to move, copy and keep (ADR-0040). Used below
// the parts in the form, and in the panel beside the page. Everything here
// changes the form and nothing else: saving stays with the form.

const PATH = 'blocks'
/** Told to the panel beside the page: the form was changed as a whole. */
export const CHANGED = 'phq:changed'

const fieldsIn = (fields: readonly ClientField[]): ClientField[] => fields.flatMap((field) => ('tabs' in field ? field.tabs.flatMap((tab) => fieldsIn(tab.fields)) : 'fields' in field && !('name' in field) ? fieldsIn(field.fields) : [field]))

/** Every list of the form says the same as the rows below it. */
const inStep = (fields: FormState): boolean =>
  Object.entries(fields).every(([path, field]) => !field?.rows || (field.rows.every((row, index) => fields[`${path}.${index}.id`]?.value === row.id) && fields[`${path}.${field.rows.length}.id`] === undefined))

const newId = (): string => [...crypto.getRandomValues(new Uint8Array(12))].map((byte) => byte.toString(16).padStart(2, '0')).join('')
/** A part and the rows inside it, each with a name of its own from the start. */
function named(part: Part): Part {
  const row = (item: unknown): unknown => (typeof item === 'object' && item !== null && !('root' in item) ? { id: newId(), ...Object.fromEntries(Object.entries(item).map(([key, value]) => [key, Array.isArray(value) ? value.map(row) : value])) } : item)
  return row(part) as Part
}

export type Row = { kind: string; heading: string | null }

/** The parts of the open form, and what can be done with them. */
export function useParts() {
  const { getFields, getData, reset, setModified, moveFieldRow, removeFieldRow, dispatchFields } = useForm()
  const [fields] = useAllFormFields()
  const { getEntityConfig } = useConfig()
  const { collectionSlug, globalSlug } = useDocumentInfo()

  const allowed = useMemo((): PartKind[] => {
    const entity = collectionSlug ? getEntityConfig({ collectionSlug }) : globalSlug ? getEntityConfig({ globalSlug }) : null
    const field = entity ? fieldsIn(entity.fields).find((one) => 'name' in one && one.name === PATH) : undefined
    return field && field.type === 'blocks' ? field.blocks.map(({ slug }) => slug).filter(isPart) : []
  }, [collectionSlug, globalSlug, getEntityConfig])

  const own = fields[PATH]?.rows ?? []
  const rows: Row[] = own.map((row, index) => {
    const heading = fields[`${PATH}.${index}.heading`]?.value
    return { kind: row.blockType ?? '', heading: typeof heading === 'string' && heading.trim() !== '' ? heading.trim() : null }
  })

  /** The whole form at once: for what the form has no single step for. */
  const replace = useCallback(
    async (data: Record<string, unknown>) => {
      // A check the form began just before may still put the old list of rows
      // back. So it is looked at once it is quiet, and set again if it was.
      for (let tries = 0; tries < 3; tries++) {
        await reset(data)
        await new Promise((done) => window.setTimeout(done, 240))
        if (inStep(getFields())) break
      }
      setModified(true)
      window.dispatchEvent(new Event(CHANGED))
    },
    [reset, getFields, setModified],
  )
  const parts = useCallback((): Part[] => readParts((getData() as Record<string, unknown>)[PATH]), [getData])
  const insert = useCallback(
    async (fresh: readonly Part[], at: number) => {
      const data = getData() as Record<string, unknown>
      const now = Array.isArray(data[PATH]) ? (data[PATH] as unknown[]) : []
      const fits = fresh.filter(({ blockType }) => allowed.includes(blockType))
      if (fits.length === 0) return 0
      await replace({ ...data, [PATH]: [...now.slice(0, at), ...fits.map(named), ...now.slice(at)] })
      return fits.length
    },
    [getData, allowed, replace],
  )
  return {
    allowed,
    rows,
    parts,
    replace,
    insert,
    move: (from: number, to: number) => moveFieldRow({ path: PATH, moveFromIndex: from, moveToIndex: to }),
    remove: (index: number) => {
      removeFieldRow({ path: PATH, rowIndex: index })
      setModified(true)
    },
    duplicate: (index: number) => {
      dispatchFields({ type: 'DUPLICATE_ROW', path: PATH, rowIndex: index })
      setModified(true)
    },
  }
}

const Strip = ({ kinds }: { kinds: readonly string[] }) => (
  <span className="phq-strip">
    {kinds.slice(0, 6).map((kind, index) => (
      // eslint-disable-next-line @next/next/no-img-element -- a small drawing of our own
      <img key={index} src={`/parts/${kind}.svg`} alt="" width={64} height={40} loading="lazy" />
    ))}
    {kinds.length > 6 ? <i>and {kinds.length - 6} more</i> : null}
  </span>
)

type Kept = { id: number | string; name: string; note: string | null; parts: Part[] }

/** Everything that can be put into a page: his own templates, ready-made beginnings, and single parts. */
export function PartPicker({ allowed, onChoose, onClose, singles = true }: { allowed: readonly PartKind[]; onChoose: (parts: Part[], name: string) => void; onClose: () => void; singles?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [kept, setKept] = useState<Kept[] | null>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    fetch('/api/templates?limit=200&depth=0&sort=name', { cache: 'no-store' })
      .then((answer) => (answer.ok ? (answer.json() as Promise<{ docs: { id: number; name: string; note?: string | null; parts: unknown }[] }>) : { docs: [] }))
      .then(({ docs }) => setKept(docs.map((doc) => ({ id: doc.id, name: doc.name, note: doc.note ?? null, parts: readParts(doc.parts) }))))
      .catch(() => setKept([]))
    return () => element?.close()
  }, [])
  const fits = (parts: readonly Part[]) => parts.filter(({ blockType }) => allowed.includes(blockType))
  const Choice = ({ name, note, parts }: Omit<Template, 'key'> | Omit<Kept, 'id'>) => {
    const own = fits(parts)
    return (
      <li>
        <button type="button" disabled={own.length === 0} onClick={() => onChoose(own, name)}>
          <Strip kinds={own.map(({ blockType }) => blockType)} />
          <b>{name}</b>
          <span>
            {note}
            {own.length < parts.length ? ` ${own.length === 0 ? 'None' : `Only ${own.length}`} of its ${parts.length} parts can stand on this page.` : ''}
          </span>
        </button>
      </li>
    )
  }
  return createPortal(
    <dialog ref={dialog} className="phq-choose" aria-labelledby="phq-choose-title" onClose={onClose} onCancel={onClose}>
      <header>
        <h2 id="phq-choose-title">{singles ? 'Add to this page' : 'Begin with a template'}</h2>
        <button type="button" className="phq-beside__close" aria-label="Close" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
      </header>
      <section aria-labelledby="phq-choose-own">
        <h3 id="phq-choose-own">Your templates</h3>
        {kept === null ? <p className="phq-quiet">Reading them…</p> : kept.length === 0 ? <p className="phq-quiet">None yet. “Keep as a template” puts a part, or a whole page, here.</p> : <ul className="phq-choose__templates">{kept.map((one) => <Choice key={one.id} {...one} />)}</ul>}
      </section>
      <section aria-labelledby="phq-choose-made">
        <h3 id="phq-choose-made">Ready-made beginnings</h3>
        <p className="phq-quiet">An order that works, with a question in ⟦ ⟧ where your words belong. A page that still has one of them cannot be published.</p>
        <ul className="phq-choose__templates">
          {TEMPLATES.map(({ key, ...one }) => (
            <Choice key={key} {...one} />
          ))}
        </ul>
      </section>
      {singles
        ? PART_GROUPS.map((group) => {
            const own = allowed.filter((kind) => PARTS[kind].group === group)
            return own.length === 0 ? null : (
              <section key={group} aria-label={group}>
                <h3>{group}</h3>
                <ul className="phq-choose__parts">
                  {own.map((kind) => (
                    <li key={kind}>
                      <button type="button" onClick={() => onChoose([{ blockType: kind }], partName(kind))}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing of our own */}
                        <img src={`/parts/${kind}.svg`} alt="" width={128} height={80} loading="lazy" />
                        <b>{partName(kind)}</b>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })
        : null}
    </dialog>,
    document.body,
  )
}

/** Asks for a name, and keeps these parts under it. */
export function KeepTemplate({ parts, suggested, onDone }: { parts: Part[]; suggested: string; onDone: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState(suggested)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  const keep = async (event: React.FormEvent) => {
    event.preventDefault()
    // For React the form of the page is still around this one: it must not be sent too.
    event.stopPropagation()
    setBusy(true)
    const answer = await fetch('/api/templates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name.trim(), note: note.trim() || null, parts }) }).catch(() => null)
    setBusy(false)
    if (!answer?.ok) {
      toast.error('The template could not be kept. Log in again, then try once more.')
      return
    }
    toast.success(`Kept as “${name.trim()}”. You find it under Add, on every page.`)
    onDone()
  }
  // Outside the form of the page: a form cannot stand in a form.
  return createPortal(
    <dialog ref={dialog} className="phq-choose phq-choose--small" aria-labelledby="phq-keep-title" onClose={onDone} onCancel={onDone}>
      <form onSubmit={(event) => void keep(event)}>
        <h2 id="phq-keep-title">Keep {parts.length === 1 ? `this ${partName(parts[0].blockType).toLowerCase()}` : `these ${parts.length} parts`} as a template</h2>
        <Strip kinds={parts.map(({ blockType }) => blockType)} />
        <label>
          Name
          <input type="text" required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          What it is for, if you like
          <input type="text" maxLength={240} value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
        <p className="phq-quiet">A template is a copy. Changing it later changes no page.</p>
        <footer>
          <button type="submit" className="phq-button" disabled={busy || name.trim() === ''}>
            {busy ? 'Keeping…' : 'Keep it'}
          </button>
          <button type="button" className="phq-button phq-button--quiet" onClick={onDone}>
            Cancel
          </button>
        </footer>
      </form>
    </dialog>,
    document.body,
  )
}

/** Below the parts of a page, in the form. */
export function PartButtons() {
  const { allowed, rows, parts, insert } = useParts()
  const [open, setOpen] = useState<'choose' | 'keep' | null>(null)
  if (allowed.length === 0) return null
  return (
    <div className="phq-parts">
      {rows.length === 0 ? <p className="phq-quiet">An empty page is the hardest one. Begin with an order that has worked, and change it.</p> : null}
      <button type="button" className="phq-button phq-button--quiet" onClick={() => setOpen('choose')}>
        <Icon name="plus" size={14} />
        {rows.length === 0 ? 'Begin with a template' : 'Add from a template'}
      </button>
      {rows.length > 0 ? (
        <button type="button" className="phq-text-button" onClick={() => setOpen('keep')}>
          Keep all {rows.length === 1 ? 'of it' : rows.length} as a template
        </button>
      ) : null}
      {open === 'choose' ? (
        <PartPicker
          allowed={allowed}
          singles={false}
          onClose={() => setOpen(null)}
          onChoose={(chosen, name) => {
            setOpen(null)
            void insert(chosen, rows.length).then((count) => toast.success(`${name}: ${count === 1 ? 'one part' : `${count} parts`} added at the end.`))
          }}
        />
      ) : null}
      {open === 'keep' ? <KeepTemplate parts={parts()} suggested="" onDone={() => setOpen(null)} /> : null}
    </div>
  )
}

/** The parts inside a template, drawn. The words themselves are seen once it is on a page. */
export function TemplateParts({ path }: JSONFieldClientProps) {
  const { value } = useField<unknown>({ path })
  const parts = readParts(value)
  return (
    <div className="field-type">
      <p className="field-label">Its parts</p>
      {parts.length === 0 ? (
        <p className="phq-quiet">None. Save one from the form of a page: “Keep as a template”.</p>
      ) : (
        <ol className="phq-template">
          {parts.map((part, index) => (
            <li key={index}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing of our own */}
              <img src={`/parts/${part.blockType}.svg`} alt="" width={128} height={80} />
              <b>{typeof part.heading === 'string' && part.heading ? part.heading : partName(part.blockType)}</b>
              <span>{partName(part.blockType)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
