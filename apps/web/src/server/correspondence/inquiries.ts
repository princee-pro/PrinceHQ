import 'server-only'

import type { Payload } from 'payload'

import { INQUIRY_TYPES } from '@/content/options'

import { allowCorrespondence } from './rate-limit'

// The Correspondence form (P2-01 section 1). The form's server action calls
// submitInquiry; the integration tests call it directly. The inquiry is
// stored in the private Inquiries collection through the Local API: nobody
// can create one through REST (the collection's create access is false).
// Nothing is emailed yet.

/** The honeypot: a field people never see or fill in. */
export const HONEYPOT_FIELD = 'website'

export type InquiryOutcome =
  | { ok: true }
  | { ok: false; reason: 'honeypot' | 'rate-limited' | 'invalid'; field?: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LIMITS = { name: 200, email: 254, organisation: 200, message: 5000 }

const field = (form: FormData, name: string): string => {
  const value = form.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

export async function submitInquiry(payload: Payload, form: FormData, clientKey: string): Promise<InquiryOutcome> {
  // A filled honeypot is a bot: reject before anything else, and store nothing.
  if (field(form, HONEYPOT_FIELD) !== '') return { ok: false, reason: 'honeypot' }
  if (!allowCorrespondence('inquiry', clientKey)) return { ok: false, reason: 'rate-limited' }

  const name = field(form, 'name')
  const email = field(form, 'email')
  const organisation = field(form, 'organisation')
  const message = field(form, 'message')
  const requested = field(form, 'inquiryType')
  const inquiryType = INQUIRY_TYPES.some((option) => option.value === requested) ? requested : 'other'

  if (name === '' || name.length > LIMITS.name) return { ok: false, reason: 'invalid', field: 'name' }
  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.email) return { ok: false, reason: 'invalid', field: 'email' }
  if (organisation.length > LIMITS.organisation) return { ok: false, reason: 'invalid', field: 'organisation' }
  if (message === '' || message.length > LIMITS.message) return { ok: false, reason: 'invalid', field: 'message' }

  await payload.create({
    collection: 'inquiries',
    // The collection refuses every API create; this server-side write is the one way in.
    overrideAccess: true,
    data: {
      name,
      email,
      organisation: organisation === '' ? undefined : organisation,
      inquiryType: inquiryType as 'collaboration' | 'role' | 'question' | 'other',
      message,
    },
  })
  return { ok: true }
}
