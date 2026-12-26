'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { LiveNews } from '@/live/tell'

// Whether visitors have what was published here (ADR-0033). The live site is
// another computer: this says what it answered, and asks it again.

export function LiveSite({ address, news, when }: { address: string; news: LiveNews | null; when: string | null }) {
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'asking' | 'failed'>('idle')
  const ask = async () => {
    setState('asking')
    const response = await fetch('/api/control/live', { method: 'POST' }).catch(() => null)
    setState(response?.ok ? 'idle' : 'failed')
    router.refresh()
  }
  return (
    <section className="phq-section" aria-labelledby="phq-live">
      <h2 id="phq-live">The live site</h2>
      <p role="status" data-failed={news && !news.ok ? '' : undefined}>
        {news ? `${news.says} ${news.ok ? 'Told' : 'Tried'} ${when}.` : 'Nothing was published since the Control Room was started.'}
      </p>
      {state === 'failed' ? <p className="phq-message" data-failed>That did not work. Log in again, or try in a moment.</p> : null}
      <p>
        <button type="button" className="phq-button phq-button--quiet" onClick={() => void ask()} disabled={state === 'asking'}>
          {state === 'asking' ? 'Telling it…' : 'Tell it again'}
        </button>{' '}
        <a className="phq-link" href={address} target="_blank" rel="noreferrer">
          Open {address.replace('https://', '')}
        </a>
      </p>
    </section>
  )
}
