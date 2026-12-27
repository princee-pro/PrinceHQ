'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { takeBackAction } from '@/admin/many-actions'
import { plural } from '@/content/format'

export function TakeBack({ operation, label }: { operation: number; label: string }) {
  const router = useRouter()
  const [busy, begin] = useTransition()
  const [says, setSays] = useState<string | null>(null)
  const undo = () =>
    begin(async () => {
      const answer = await takeBackAction(operation)
      setSays(answer.ok ? `Taken back in ${plural(answer.written.length, 'record')}.${answer.left.length > 0 ? ` ${answer.left.length} changed since and stay as they are.` : ''}` : answer.says)
      router.refresh()
    })
  return says ? (
    <span role="status">{says}</span>
  ) : (
    <button type="button" className="phq-button phq-button--quiet" disabled={busy} onClick={undo}>
      {busy ? 'Taking it back…' : 'Take it back'}
      <span className="phq-visually-hidden">: {label}</span>
    </button>
  )
}
