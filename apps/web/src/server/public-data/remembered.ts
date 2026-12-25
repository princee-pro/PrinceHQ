import 'server-only'

import { lastPublished } from '@/hooks/published'

import { getPreview } from '../preview'

// Keeps what is slow to put together and the same for every visitor: the
// search index and the words of every page (ADR-0027). It obeys the rule of
// the pages: a change made in the Control Room is seen by the next request,
// a change made outside this process after at most 60 seconds, and nothing
// old is ever given because something new could not be read. The owner's
// preview is never kept and never answered from here.

const LONGEST = 60_000
type Kept = { at: number; value: Promise<unknown> }
const KEY = Symbol.for('princehq.remembered')
const shelf = ((globalThis as { [KEY]?: Map<string, Kept> })[KEY] ??= new Map())

export async function remembered<T>(name: string, make: () => Promise<T>): Promise<T> {
  if (await getPreview()) return make()
  const kept = shelf.get(name)
  if (kept && kept.at > lastPublished() && performance.now() - kept.at < LONGEST) return kept.value as Promise<T>
  // From the moment the reading starts: a change during it makes the answer old at once.
  const mine: Kept = { at: performance.now(), value: make() }
  shelf.set(name, mine)
  mine.value.catch(() => {
    if (shelf.get(name) === mine) shelf.delete(name)
  })
  return mine.value as Promise<T>
}
