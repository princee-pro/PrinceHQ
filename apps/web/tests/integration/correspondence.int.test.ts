import type { Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { redirectToWhatsApp, revealEmail } from '@/server/correspondence/channels'
import { HONEYPOT_FIELD, submitInquiry } from '@/server/correspondence/inquiries'
import { CORRESPONDENCE_LIMIT, resetCorrespondenceLimits } from '@/server/correspondence/rate-limit'

import { anonymousRest, anonymousRestPost, quiet, startTestPayload, stopTestPayload } from './helpers'

// P2-01 sections 8 and 10: the Correspondence form stores private Inquiries,
// with a honeypot and a rate limit; the two contact channels answer POST only,
// with noindex and no-store, and are rate-limited.
const CONTACT_EMAIL = 'curator@example.invalid'
const CONTACT_WHATSAPP = '250700000000'

let payload: Payload

beforeAll(async () => {
  payload = await startTestPayload()
  await payload.updateGlobal({
    slug: 'contact',
    data: { publicEmail: CONTACT_EMAIL, whatsappNumber: CONTACT_WHATSAPP, showEmail: true, showWhatsapp: true, _status: 'published' },
    ...quiet,
  })
})

afterAll(async () => {
  await stopTestPayload(payload)
})

beforeEach(() => {
  resetCorrespondenceLimits()
})

function inquiryForm(overrides: Record<string, string> = {}): FormData {
  const form = new FormData()
  const fields = {
    name: 'Test Sender (synthetic)',
    email: 'sender@example.invalid',
    organisation: 'Test Organisation (synthetic)',
    inquiryType: 'question',
    message: 'A synthetic message for the integration test.',
    [HONEYPOT_FIELD]: '',
    ...overrides,
  }
  for (const [key, value] of Object.entries(fields)) form.set(key, value)
  return form
}

const countInquiries = async () => (await payload.count({ collection: 'inquiries', overrideAccess: true })).totalDocs

const post = (path: string, client: string) =>
  new Request(`http://localhost:3000${path}`, { method: 'POST', headers: { 'x-forwarded-for': client } })

describe('Inquiries', () => {
  it('anonymous REST create is refused and stores nothing', async () => {
    const before = await countInquiries()
    const { status } = await anonymousRestPost('/inquiries', {
      name: 'REST Sender',
      email: 'rest@example.invalid',
      inquiryType: 'other',
      message: 'Through the REST API.',
    })
    expect(status).toBe(403)
    expect(await countInquiries()).toBe(before)
  })

  it('anonymous REST read is refused', async () => {
    const { status, body } = await anonymousRest('/inquiries?depth=0')
    expect(status).toBe(403)
    expect(JSON.stringify(body)).not.toContain('sender@example.invalid')
  })

  it('the form action stores the inquiry', async () => {
    const before = await countInquiries()
    expect(await submitInquiry(payload, inquiryForm(), 'client-store')).toEqual({ ok: true })
    expect(await countInquiries()).toBe(before + 1)
    const stored = await payload.find({
      collection: 'inquiries',
      where: { email: { equals: 'sender@example.invalid' } },
      overrideAccess: true,
      depth: 0,
    })
    expect(stored.docs[0]).toMatchObject({ name: 'Test Sender (synthetic)', inquiryType: 'question' })
  })

  it('a filled honeypot is rejected and stores nothing', async () => {
    const before = await countInquiries()
    const outcome = await submitInquiry(payload, inquiryForm({ [HONEYPOT_FIELD]: 'https://spam.example' }), 'client-bot')
    expect(outcome).toEqual({ ok: false, reason: 'honeypot' })
    expect(await countInquiries()).toBe(before)
  })

  it('an invalid email address is rejected', async () => {
    const outcome = await submitInquiry(payload, inquiryForm({ email: 'not-an-address' }), 'client-invalid')
    expect(outcome).toEqual({ ok: false, reason: 'invalid', field: 'email' })
  })

  it('the rate limit applies per client', async () => {
    const before = await countInquiries()
    for (let attempt = 0; attempt < CORRESPONDENCE_LIMIT.limit; attempt += 1) {
      expect((await submitInquiry(payload, inquiryForm(), 'client-busy')).ok).toBe(true)
    }
    expect(await submitInquiry(payload, inquiryForm(), 'client-busy')).toEqual({ ok: false, reason: 'rate-limited' })
    expect(await countInquiries()).toBe(before + CORRESPONDENCE_LIMIT.limit)
    // Another client is not affected.
    expect((await submitInquiry(payload, inquiryForm(), 'client-other')).ok).toBe(true)
  })
})

describe('POST /correspondence/email', () => {
  it('returns a small noindex, no-store page with the address', async () => {
    const response = await revealEmail(post('/correspondence/email', '198.51.100.1'))
    const html = await response.text()
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-robots-tag')).toContain('noindex')
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">')
    expect(html).toContain(`href="mailto:${CONTACT_EMAIL}"`)
    expect(html).not.toContain('<script')
    expect(html).not.toContain('style=')
  })

  it('is rate-limited', async () => {
    for (let attempt = 0; attempt < CORRESPONDENCE_LIMIT.limit; attempt += 1) {
      expect((await revealEmail(post('/correspondence/email', '198.51.100.2'))).status).toBe(200)
    }
    const limited = await revealEmail(post('/correspondence/email', '198.51.100.2'))
    expect(limited.status).toBe(429)
    expect(limited.headers.get('x-robots-tag')).toContain('noindex')
    expect(await limited.text()).not.toContain(CONTACT_EMAIL)
  })
})

describe('POST /correspondence/whatsapp', () => {
  it('answers 303 to wa.me with the digits, no-store and noindex', async () => {
    const response = await redirectToWhatsApp(post('/correspondence/whatsapp', '198.51.100.3'))
    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe(`https://wa.me/${CONTACT_WHATSAPP}`)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-robots-tag')).toContain('noindex')
  })

  it('is rate-limited', async () => {
    for (let attempt = 0; attempt < CORRESPONDENCE_LIMIT.limit; attempt += 1) {
      expect((await redirectToWhatsApp(post('/correspondence/whatsapp', '198.51.100.4'))).status).toBe(303)
    }
    const limited = await redirectToWhatsApp(post('/correspondence/whatsapp', '198.51.100.4'))
    expect(limited.status).toBe(429)
    expect(limited.headers.get('location')).toBeNull()
  })
})

describe('The channels read only the published Contact global', () => {
  it('a later draft with other values changes nothing', async () => {
    await payload.updateGlobal({
      slug: 'contact',
      data: { publicEmail: 'draft@example.invalid', whatsappNumber: '250799999999', _status: 'draft' },
      draft: true,
      ...quiet,
    })
    const email = await (await revealEmail(post('/correspondence/email', '198.51.100.5'))).text()
    expect(email).toContain(CONTACT_EMAIL)
    expect(email).not.toContain('draft@example.invalid')
    const whatsapp = await redirectToWhatsApp(post('/correspondence/whatsapp', '198.51.100.5'))
    expect(whatsapp.headers.get('location')).toBe(`https://wa.me/${CONTACT_WHATSAPP}`)
  })

  it('a channel the owner turned off answers 404 and gives nothing away (ADR-0018 decision 8)', async () => {
    await payload.updateGlobal({ slug: 'contact', data: { publicEmail: CONTACT_EMAIL, whatsappNumber: CONTACT_WHATSAPP, showEmail: false, showWhatsapp: false, _status: 'published' }, ...quiet })
    const email = await revealEmail(post('/correspondence/email', '198.51.100.6'))
    expect(email.status).toBe(404)
    expect(await email.text()).not.toContain(CONTACT_EMAIL)
    const whatsapp = await redirectToWhatsApp(post('/correspondence/whatsapp', '198.51.100.6'))
    expect(whatsapp.status).toBe(404)
    expect(whatsapp.headers.get('location')).toBeNull()
  })
})
