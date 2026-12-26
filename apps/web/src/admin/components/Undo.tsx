'use client'

import { useAllFormFields, useDocumentInfo } from '@payloadcms/ui'
import { reduceFieldsToValues } from 'payload/shared'
import { useCallback, useEffect, useRef, useState } from 'react'

import { back, forward, type History, remember, start } from '@/admin/history'

import { Icon } from './Icon'
import { useParts } from './Parts'

// Undo for the whole form (ADR-0040): a part taken away, a template put in, a
// paragraph rewritten. It goes back in the form only; what is saved is a new
// draft, so nothing that was kept is lost by going back.

const PAUSE = 500
const inText = (target: EventTarget | null) => target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]') !== null

export function Undo() {
  const [fields] = useAllFormFields()
  const { replace } = useParts()
  const { id, collectionSlug, globalSlug } = useDocumentInfo()
  const history = useRef<History | null>(null)
  /** After a step, the form comes back with its own small corrections: they are not a change of his. */
  const settling = useRef(false)
  const [can, setCan] = useState({ back: 0, forward: 0 })
  const latest = useRef(fields)

  const look = useCallback(() => {
    const data = JSON.stringify(reduceFieldsToValues(latest.current, true))
    history.current = history.current === null ? start(data) : remember(history.current, data, settling.current)
    settling.current = false
    setCan({ back: history.current.past.length, forward: history.current.future.length })
  }, [])

  useEffect(() => {
    latest.current = fields
    if (Object.keys(fields).length === 0) return
    const timer = window.setTimeout(look, history.current === null ? 0 : PAUSE)
    return () => window.clearTimeout(timer)
  }, [fields, look])

  const step = useCallback(
    async (way: typeof back) => {
      // What he wrote a moment ago is a step of its own.
      look()
      const next = history.current ? way(history.current) : null
      if (!next) return
      history.current = next
      settling.current = true
      setCan({ back: next.past.length, forward: next.future.length })
      await replace(JSON.parse(next.now) as Record<string, unknown>)
    },
    [look, replace],
  )

  // Inside a text, the keys belong to the text.
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || inText(event.target)) return
      const key = event.key.toLowerCase()
      const way = key === 'z' && !event.shiftKey ? back : key === 'y' || (key === 'z' && event.shiftKey) ? forward : null
      if (!way) return
      event.preventDefault()
      void step(way)
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [step])

  if (!id && !globalSlug && !collectionSlug) return null
  return (
    <span className="phq-undo" role="group" aria-label="Steps in this form">
      <button type="button" disabled={can.back === 0} onClick={() => void step(back)} aria-label="Undo" title={can.back === 0 ? 'Nothing to undo' : `Undo (${can.back})`}>
        <Icon name="undo" size={18} />
      </button>
      <button type="button" disabled={can.forward === 0} onClick={() => void step(forward)} aria-label="Redo" title={can.forward === 0 ? 'Nothing to redo' : `Redo (${can.forward})`}>
        <Icon name="redo" size={18} />
      </button>
    </span>
  )
}
