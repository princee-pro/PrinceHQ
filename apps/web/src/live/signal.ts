import { createHmac, timingSafeEqual } from 'node:crypto'

// "Something changed" (ADR-0033): the owner's computer tells the live site,
// which then asks the database again for every page. The message carries no
// content, only proof of who sends it and when.

export const SIGNAL_PATH = '/refresh'
const HEADER = 'x-phq-signal'
/** How far apart two clocks may be. */
const WINDOW = 5 * 60_000

const sign = (secret: string, at: string): string => createHmac('sha256', secret).update(`refresh:${at}`).digest('hex')
/** A secret worth the name, or null. */
export const signalSecret = (env: Record<string, string | undefined> = process.env): string | null => (env.LIVE_SECRET && env.LIVE_SECRET.length >= 32 ? env.LIVE_SECRET : null)

export const signalHeaders = (secret: string, now = Date.now()): Record<string, string> => ({ [HEADER]: `${now}.${sign(secret, String(now))}` })

export function isSignal(secret: string | null, headers: Headers, now = Date.now()): boolean {
  const [at, proof] = (headers.get(HEADER) ?? '').split('.')
  if (!secret || !at || !proof || !/^\d{13}$/.test(at) || !/^[0-9a-f]{64}$/.test(proof) || Math.abs(now - Number(at)) > WINDOW) return false
  return timingSafeEqual(Buffer.from(proof, 'hex'), Buffer.from(sign(secret, at), 'hex'))
}
