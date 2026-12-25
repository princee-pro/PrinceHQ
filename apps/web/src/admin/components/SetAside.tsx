'use client'

import { usePreferences } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const KEY = 'phq-set-aside'

/** Puts one finding out of the way, for this owner only, or brings it back. */
export function SetAside({ id, label, back = false }: { id: string; label: string; back?: boolean }) {
  const { getPreference, setPreference } = usePreferences()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const change = async () => {
    setBusy(true)
    const saved = await getPreference<string[]>(KEY)
    const now = Array.isArray(saved) ? saved.filter((item) => item !== id) : []
    await setPreference(KEY, back ? now : [...now, id], false)
    router.refresh()
    setBusy(false)
  }
  return (
    <button type="button" className="phq-text-button" disabled={busy} onClick={() => void change()} aria-label={`${back ? 'Bring back' : 'Set aside'}: ${label}`}>
      {back ? 'Bring back' : 'Set aside'}
    </button>
  )
}
