import type { Payload } from 'payload'

import { siteUrl } from '@/content/site-url'

import { type CopyReport, syncCopies } from './copies'
import { SIGNAL_PATH, signalHeaders, signalSecret } from './signal'

// After a publication on the owner's computer: first the copies of the files,
// then the word to the live site (ADR-0033). It runs behind the save, never
// in its way, and what happened is on the Publishing page.

export type LiveNews = { at: string; ok: boolean; says: string; copies: CopyReport | null }

const KEY = Symbol.for('princehq.live')
type Shelf = { news: LiveNews | null; timer: ReturnType<typeof setTimeout> | null; running: Promise<LiveNews> | null }
const shelf = ((globalThis as { [KEY]?: Shelf })[KEY] ??= { news: null, timer: null, running: null })

/** Whether this process speaks for the owner: it knows the address of the live site and the secret, and is not the live site itself. */
export const speaksToLive = (env: Record<string, string | undefined> = process.env): boolean => siteUrl(env) !== null && signalSecret(env) !== null && env.LIVE_SITE !== '1'
export const liveNews = (): LiveNews | null => shelf.news

async function signal(): Promise<{ ok: boolean; says: string }> {
  const [base, secret] = [siteUrl(), signalSecret()]
  if (!base || !secret) return { ok: false, says: 'The live site has no address here yet.' }
  try {
    const response = await fetch(base + SIGNAL_PATH, { method: 'POST', headers: signalHeaders(secret), signal: AbortSignal.timeout(20_000), redirect: 'error' })
    if (response.status === 204) return { ok: true, says: 'The live site shows this now.' }
    return { ok: false, says: `The live site answered ${response.status}. It will notice by itself, one page at a time, as visitors open them.` }
  } catch {
    return { ok: false, says: 'The live site could not be reached. It will notice by itself, one page at a time, as visitors open them.' }
  }
}

export async function tellNow(payload: Payload): Promise<LiveNews> {
  shelf.running ??= (async () => {
    try {
      const copies = await syncCopies(payload)
      const told = await signal()
      const missing = copies?.missing.length ?? 0
      const ok = told.ok && copies !== null && missing === 0
      const says = copies === null ? 'The database is not prepared for the live site.' : missing > 0 ? `${missing === 1 ? 'One file is' : `${missing} files are`} not on this computer, so the live site cannot show ${missing === 1 ? 'it' : 'them'}.` : told.says
      shelf.news = { at: new Date().toISOString(), ok, says, copies }
    } catch (error) {
      payload.logger.error({ err: error }, 'the live site was not told')
      shelf.news = { at: new Date().toISOString(), ok: false, says: 'The copies for the live site could not be written.', copies: null }
    } finally {
      shelf.running = null
    }
    return shelf.news as LiveNews
  })()
  return shelf.running
}

/** Soon, and once for many changes: publishing twenty records tells the live site once. */
export function tellSoon(payload: Payload, wait = 1_500): void {
  if (!speaksToLive()) return
  if (shelf.timer) clearTimeout(shelf.timer)
  shelf.timer = setTimeout(() => {
    shelf.timer = null
    // A change during a run is not in it: run again after.
    void (shelf.running ?? Promise.resolve()).then(() => tellNow(payload))
  }, wait)
  shelf.timer.unref?.()
}
