import 'server-only'

import { isIP } from 'node:net'

import type { Payload, TypedUser } from 'payload'

import { loadContent, loadGlobals } from './content'
import { OUTSIDE, readNote, writeNote } from './preferences'
import { addressesOf } from './relations'

// The links that leave the site (ADR-0041). Nothing is asked by itself: the
// owner presses a button, his own computer asks each address once, and what
// it heard is kept with the day. No cookie, no login, nothing about him.

export type Heard = 'there' | 'gone' | 'unsure'
export type OutsideNote = { at: string; asked: number; gone: string[]; unsure: string[] }
export type Ask = (address: string) => Promise<number | 'unknown-host' | 'no-answer'>

const MOST = 250
const AT_ONCE = 6
const PATIENCE = 9_000

/** Only a public https address: never a machine of his own network. */
export function mayAsk(address: string): boolean {
  try {
    const { protocol, hostname, port, username } = new URL(address)
    return protocol === 'https:' && port === '' && username === '' && hostname.includes('.') && isIP(hostname.replace(/^\[|\]$/g, '')) === 0 && !/\.(local|internal|lan|home|test|localhost|invalid|example)$/i.test(hostname)
  } catch {
    return false
  }
}

/** 404 and 410 say so themselves. A site that turns programs away, or is slow today, has said nothing. */
export const heard = (answer: Awaited<ReturnType<Ask>>): Heard => (answer === 404 || answer === 410 || answer === 'unknown-host' ? 'gone' : typeof answer === 'number' && answer < 400 ? 'there' : 'unsure')

export const ask: Ask = async (address) => {
  const once = async (method: 'HEAD' | 'GET', to = address, hops = 0): Promise<number> => {
    const answer = await fetch(to, { method, redirect: 'manual', cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(PATIENCE), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PrinceHQ link check)', Accept: 'text/html,*/*' } })
    await answer.body?.cancel()
    const next = answer.status >= 300 && answer.status < 400 ? answer.headers.get('location') : null
    if (!next || hops >= 5) return answer.status
    // A site may send on to another page, never to a machine of his own network.
    const target = new URL(next, to).href
    return mayAsk(target) ? once(method, target, hops + 1) : answer.status
  }
  try {
    const status = await once('HEAD')
    // Many sites do not know HEAD, or answer it wrongly.
    return status < 400 ? status : await once('GET')
  } catch (error) {
    const code = (error as { cause?: { code?: string } }).cause?.code
    return code === 'ENOTFOUND' ? 'unknown-host' : 'no-answer'
  }
}

export async function checkOutside(payload: Payload, headers: Headers, asking: Ask = ask): Promise<{ ok: boolean; says: string }> {
  const { user } = await payload.auth({ headers })
  if (!user) return { ok: false, says: 'Log in first.' }
  const [entries, globals] = await Promise.all([loadContent(payload, user), loadGlobals(payload, user)])
  const all = [...entries.filter(({ visible }) => visible).map(({ live }) => live), ...globals.map(({ live }) => live)].flatMap((doc) => (doc ? addressesOf(doc) : []))
  const addresses = [...new Set(all.map((address) => address.replace(/#.*$/, '')))].filter(mayAsk).slice(0, MOST)
  if (addresses.length === 0) return { ok: true, says: 'No page links to another site.' }
  const answers = new Map<string, Awaited<ReturnType<Ask>>>()
  const left = [...addresses]
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let address = left.shift(); address; address = left.shift()) answers.set(address, await asking(address))
    }),
  )
  // Without a connection every host is unknown. That says nothing about the links.
  if ([...answers.values()].every((answer) => typeof answer !== 'number')) return { ok: false, says: 'This computer could not reach any of them. Is it connected to the internet?' }
  const of = (state: Heard) => addresses.filter((address) => heard(answers.get(address) ?? 'no-answer') === state)
  const note: OutsideNote = { at: new Date().toISOString(), asked: addresses.length, gone: of('gone'), unsure: of('unsure') }
  await writeNote(payload, user, OUTSIDE, note)
  return { ok: true, says: `${of('there').length} of ${addresses.length} answered.` }
}

export async function readOutside(payload: Payload, user: TypedUser): Promise<OutsideNote | null> {
  const note = (await readNote(payload, user, OUTSIDE)) as Partial<OutsideNote> | null
  const list = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [])
  return typeof note?.at === 'string' ? { at: note.at, asked: Number(note.asked) || 0, gone: list(note.gone), unsure: list(note.unsure) } : null
}
