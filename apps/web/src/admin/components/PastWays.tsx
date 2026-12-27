'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { bringBackAction, forgetAction, seenPastAction } from '@/admin/chronicle-actions'

/** The two things he can do with a past version: bring it back as a draft, or forget it. */
export function PastWays({ id, label, past, gone }: { id: number; label: string; past: boolean; gone: boolean }) {
  const router = useRouter()
  const [busy, begin] = useTransition()
  const [says, setSays] = useState<string | null>(null)
  const [sure, setSure] = useState(false)
  const act = (work: (id: number) => Promise<{ ok: boolean; says: string }>) =>
    begin(async () => {
      const answer = await work(id)
      setSays(answer.says)
      setSure(false)
      router.refresh()
    })
  if (!past) return null
  if (says) return <span role="status" className="phq-past__now">{says}</span>
  return (
    <span className="phq-past__ways">
      {gone ? null : (
        <button type="button" className="phq-text-button" disabled={busy} onClick={() => act(bringBackAction)}>
          Bring it back<span className="phq-visually-hidden">: {label}</span>
        </button>
      )}
      {sure ? (
        <button type="button" className="phq-text-button" disabled={busy} onClick={() => act(forgetAction)}>
          Yes, forget this version for good
        </button>
      ) : (
        <button type="button" className="phq-text-button" disabled={busy} onClick={() => setSure(true)}>
          Forget it<span className="phq-visually-hidden">: {label}</span>
        </button>
      )}
    </span>
  )
}

export function SeenPast({ fresh }: { fresh: number }) {
  const router = useRouter()
  const [busy, begin] = useTransition()
  return (
    <button
      type="button"
      className="phq-button phq-button--quiet"
      disabled={busy}
      onClick={() =>
        begin(async () => {
          await seenPastAction()
          router.refresh()
        })
      }
    >
      {fresh > 0 ? 'I have seen these' : 'Count from now'}
    </button>
  )
}
