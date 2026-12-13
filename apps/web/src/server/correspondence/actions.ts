'use server'

import config from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { submitInquiry } from './inquiries'
import { clientKeyFrom } from './rate-limit'

// The Correspondence form's server action. It works without JavaScript: the
// browser posts the form, the action runs on the server, and the answer is a
// 303 redirect back to /correspondence with the outcome in the query string.
// A filled honeypot gets the same "sent" page as a person, so a bot learns
// nothing, but nothing is stored.
export async function sendInquiry(form: FormData): Promise<never> {
  const payload = await getPayload({ config })
  const outcome = await submitInquiry(payload, form, clientKeyFrom(await headers()))
  if (outcome.ok || outcome.reason === 'honeypot') redirect('/correspondence?sent=1#inquiry')
  if (outcome.reason === 'rate-limited') redirect('/correspondence?error=rate#inquiry')
  redirect(`/correspondence?error=invalid&field=${encodeURIComponent(outcome.field ?? '')}#inquiry`)
}
