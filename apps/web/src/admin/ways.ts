import type { PublishMode } from './review'

// Which buttons a waiting change gets, and what each one does for a visitor
// (ADR-0025). The draft can ask for another visibility than the page has now,
// so the words name the result and never only "Publish".

type Seen = 'public' | 'private'
export type Way = { mode: PublishMode; label: string; confirm: boolean }

export function waysToPublish(state: 'changed' | 'draft', live: Seen | null, wanted: Seen): [Way, Way?] {
  const show: Way = { mode: 'publish-public', label: 'Publish and show it', confirm: false }
  const showAfterAll: Way = { ...show, confirm: true }
  const keepPrivate: Way = { mode: 'publish-private', label: 'Publish, keep it private', confirm: false }
  // The first button always does what the draft says; the other one asks again.
  if (state === 'draft' || live === null) return wanted === 'public' ? [show, keepPrivate] : [keepPrivate, showAfterAll]
  if (live === 'public' && wanted === 'public') return [{ mode: 'publish', label: 'Publish the changes', confirm: false }]
  if (live === 'public') return [{ mode: 'publish-private', label: 'Take it off the site', confirm: true }, { mode: 'publish', label: 'Publish, keep it public', confirm: false }]
  return wanted === 'public' ? [show, keepPrivate] : [{ mode: 'publish', label: 'Publish the changes', confirm: false }, showAfterAll]
}
