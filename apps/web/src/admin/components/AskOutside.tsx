'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { checkOutsideAction } from '@/admin/outside-actions'

export function AskOutside({ again }: { again: boolean }) {
  const router = useRouter()
  const [busy, begin] = useTransition()
  const [answer, setAnswer] = useState<{ ok: boolean; says: string } | null>(null)
  return (
    <p className="phq-outside">
      <button
        type="button"
        className="phq-button phq-button--quiet"
        disabled={busy}
        onClick={() =>
          begin(async () => {
            setAnswer(await checkOutsideAction().catch(() => ({ ok: false, says: 'It could not be checked. Try again.' })))
            router.refresh()
          })
        }
      >
        {busy ? 'Asking each of them, up to a minute…' : again ? 'Check them again' : 'Check them now'}
      </button>
      <span role="status" data-failed={answer && !answer.ok ? '' : undefined}>
        {answer?.says}
      </span>
    </p>
  )
}
