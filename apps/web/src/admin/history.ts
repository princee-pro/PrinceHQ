// The steps of one sitting in a form (ADR-0040). Pure: a step is the whole
// form as text, and two forms are the same when they say the same.

export type History = { past: string[]; now: string; future: string[] }
const MOST = 60

export const start = (now: string): History => ({ past: [], now, future: [] })

/** The form without what says nothing: empty fields, and what a save writes by itself. */
export function sense(value: unknown, key = ''): unknown {
  if (['updatedAt', 'createdAt', '_status', 'desk'].includes(key)) return undefined
  if (value === null || value === undefined || value === '' || value === false) return undefined
  if (Array.isArray(value)) {
    const items = value.map((item) => sense(item)).filter((item) => item !== undefined)
    return items.length > 0 ? items : undefined
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value)
      .map(([name, item]) => [name, name === 'id' ? undefined : sense(item, name)] as const)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))
    return entries.length > 0 ? Object.fromEntries(entries) : undefined
  }
  return value
}
const same = (a: string, b: string): boolean => a === b || JSON.stringify(sense(JSON.parse(a))) === JSON.stringify(sense(JSON.parse(b)))

/** What he sees now. The same as before: no step. `settling`: the form's own corrections after a step. */
export function remember(history: History, now: string, settling = false): History {
  if (settling || same(history.now, now)) return { ...history, now }
  return { past: [...history.past, history.now].slice(-MOST), now, future: [] }
}

export const back = ({ past, now, future }: History): History | null => (past.length === 0 ? null : { past: past.slice(0, -1), now: past[past.length - 1], future: [now, ...future] })
export const forward = ({ past, now, future }: History): History | null => (future.length === 0 ? null : { past: [...past, now], now: future[0], future: future.slice(1) })
