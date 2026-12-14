import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { allowCorrespondence, clientKeyFrom } from './rate-limit'

// The two private contact channels (P2-01 section 10). The one deliberate
// exception to "every public read is anonymous": publicEmail and
// whatsappNumber are hidden from anonymous reads by field access, so they are
// read here with overrideAccess, one field at a time, and only from the
// published version of the Contact global. Only the two POST routes call
// this module, and their answers are no-store and noindex. A GET response
// never contains either value.

type Channel = 'email' | 'whatsapp'

const FIELD: Record<Channel, 'publicEmail' | 'whatsappNumber'> = { email: 'publicEmail', whatsapp: 'whatsappNumber' }

export async function readChannel(channel: Channel): Promise<string | null> {
  const payload = await getPayload({ config })
  const field = FIELD[channel]
  const doc = (await payload.findGlobal({
    slug: 'contact',
    overrideAccess: true,
    draft: false,
    depth: 0,
    select: { [field]: true, _status: true },
  })) as unknown as Record<string, unknown>
  if (doc?._status !== 'published') return null
  const value = typeof doc[field] === 'string' ? (doc[field] as string).trim() : ''
  if (channel === 'whatsapp') return /^\d{8,15}$/.test(value) ? value : null
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(value) ? value : null
}

/** Whether each channel is configured. Booleans only: never the values. */
export async function channelAvailability(): Promise<Record<Channel, boolean>> {
  const [email, whatsapp] = await Promise.all([readChannel('email'), readChannel('whatsapp')])
  return { email: email !== null, whatsapp: whatsapp !== null }
}

export const PRIVATE_RESPONSE_HEADERS = {
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
} as const

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`)

/** A small server-rendered page: no scripts, no inline styles (the public CSP forbids both). */
export function smallPage(title: string, body: string, status = 200): Response {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="/correspondence.css">
</head>
<body>
<main>
${body}
<p><a href="/correspondence">Back to Correspondence</a></p>
</main>
</body>
</html>
`
  return new Response(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', ...PRIVATE_RESPONSE_HEADERS },
  })
}

function tooMany(): Response {
  return smallPage(
    'Please wait',
    '<h1>Please wait a few minutes</h1><p>This desk answers a limited number of requests from one visitor at a time.</p>',
    429,
  )
}

function unavailable(): Response {
  return smallPage('Not available', '<h1>Not available</h1><p>This channel is not open at the moment.</p>', 404)
}

/** POST /correspondence/email: the address and a mailto: link, in a no-store, noindex page. */
export async function revealEmail(request: Request): Promise<Response> {
  if (!allowCorrespondence('email', clientKeyFrom(request.headers))) return tooMany()
  const email = await readChannel('email')
  if (!email) return unavailable()
  const safe = escapeHtml(email)
  return smallPage(
    'Email address',
    `<p class="label">Correspondence · Email</p><h1>Email address</h1><p class="value"><a href="mailto:${safe}">${safe}</a></p>`,
  )
}

/** POST /correspondence/whatsapp: a 303 redirect to wa.me (the public CSP allows it in form-action). */
export async function redirectToWhatsApp(request: Request): Promise<Response> {
  if (!allowCorrespondence('whatsapp', clientKeyFrom(request.headers))) return tooMany()
  const digits = await readChannel('whatsapp')
  if (!digits) return unavailable()
  return new Response(null, {
    status: 303,
    headers: { location: `https://wa.me/${digits}`, ...PRIVATE_RESPONSE_HEADERS },
  })
}
