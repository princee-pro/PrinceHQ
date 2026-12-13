import type { Metadata } from 'next'
import Link from 'next/link'

import { ProfileLinks, Section, SpecimenLabel } from '@/components/museum'
import { INQUIRY_TYPES } from '@/content/options'
import { sendInquiry } from '@/server/correspondence/actions'
import { channelAvailability } from '@/server/correspondence/channels'
import { HONEYPOT_FIELD } from '@/server/correspondence/inquiries'
import { getContactPublic, getProfiles, getWings } from '@/server/public-data'

import pages from '../_components/pages.module.css'
import { optionValue, queryValue, type SearchParams } from '../_components/query'
import { WingHeader } from '../_components/wing-header'
import styles from './page.module.css'

export const metadata: Metadata = { title: 'Correspondence' }

const FIELD_LABELS: Record<string, string> = {
  name: 'your name',
  email: 'a valid email address',
  organisation: 'a shorter organisation name',
  message: 'a message (up to 5,000 characters)',
}

function Outcome({ params }: { params: Record<string, string | string[] | undefined> }) {
  if (queryValue(params, 'sent') === '1') {
    return (
      <p className={pages.notice} role="status">
        Thank you. Your message is on the desk.
      </p>
    )
  }
  const error = queryValue(params, 'error')
  if (error === 'rate') {
    return (
      <p className={pages.notice} role="alert">
        Too many messages from one place in a short time. Please try again in a few minutes.
      </p>
    )
  }
  if (error === 'invalid') {
    const field = queryValue(params, 'field') ?? ''
    return (
      <p className={pages.notice} role="alert">
        The message was not sent. Please give {FIELD_LABELS[field] ?? 'every required field'}.
      </p>
    )
  }
  return null
}

// The email address and the WhatsApp number never appear in a GET response:
// each is behind a plain POST form (P2-01 section 10).
export default async function CorrespondencePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const [wings, contact, profiles, channels] = await Promise.all([
    getWings(),
    getContactPublic(),
    getProfiles(),
    channelAvailability(),
  ])
  const contactProfiles = profiles.filter((profile) => profile.placements.includes('contact'))
  const presetType = optionValue(params, 'type', INQUIRY_TYPES)

  return (
    <>
      <WingHeader wingKey="correspondence" wings={wings}>
        {contact.openTo.length > 0 ? (
          <SpecimenLabel className={styles.openTo}>
            <span className={styles.openToTitle}>Open to</span>
            {contact.openTo.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </SpecimenLabel>
        ) : null}
      </WingHeader>

      <div className={pages.columns}>
        <Section id="inquiry" title="Write a message">
          <Outcome params={params} />
          <form className={styles.form} action={sendInquiry}>
            <label className={pages.field}>
              <span className={pages.fieldLabel}>Name</span>
              <input className={pages.input} name="name" required maxLength={200} autoComplete="name" />
            </label>
            <label className={pages.field}>
              <span className={pages.fieldLabel}>Email</span>
              <input className={pages.input} name="email" type="email" required maxLength={254} autoComplete="email" />
            </label>
            <label className={pages.field}>
              <span className={pages.fieldLabel}>Organisation (optional)</span>
              <input className={pages.input} name="organisation" maxLength={200} autoComplete="organization" />
            </label>
            <label className={pages.field}>
              <span className={pages.fieldLabel}>About</span>
              <select className={pages.select} name="inquiryType" defaultValue={presetType ?? 'collaboration'}>
                {INQUIRY_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className={pages.field}>
              <span className={pages.fieldLabel}>Message</span>
              <textarea className={pages.textarea} name="message" required maxLength={5000} rows={8} />
            </label>
            {/* The honeypot: hidden from people and from assistive technology. */}
            <div className={styles.honeypot} aria-hidden="true">
              <label>
                Leave this empty
                <input name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
              </label>
            </div>
            <p className={pages.muted}>
              Your message is stored privately for the owner to read. Nothing is published, and no email is sent yet.
            </p>
            <div>
              <button className={pages.button} type="submit">
                Send
              </button>
            </div>
          </form>
        </Section>

        <div className={pages.stack}>
          {channels.email || channels.whatsapp ? (
            <Section id="direct-title" title="Direct">
              <div className={styles.channels}>
                {channels.email ? (
                  <form method="post" action="/correspondence/email">
                    <button className={pages.button} type="submit">
                      Show the email address
                    </button>
                  </form>
                ) : null}
                {channels.whatsapp ? (
                  <form method="post" action="/correspondence/whatsapp">
                    <button className={pages.button} type="submit">
                      Open WhatsApp
                    </button>
                  </form>
                ) : null}
              </div>
            </Section>
          ) : null}

          {contact.bookingUrl ? (
            <p>
              <a className={pages.quietLink} href={contact.bookingUrl} rel="noopener">
                {contact.bookingLabel ?? 'Book a conversation'}
              </a>
            </p>
          ) : null}

          {contact.timezoneLabel ? <p className={pages.meta}>{contact.timezoneLabel}</p> : null}

          <ProfileLinks label="Profiles" links={contactProfiles} />

          <p>
            <Link className={pages.quietLink} href="/cv">
              Curriculum vitae
            </Link>
          </p>
        </div>
      </div>
    </>
  )
}
