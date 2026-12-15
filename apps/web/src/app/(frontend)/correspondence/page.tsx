import type { Metadata } from 'next'
import Link from 'next/link'

import ui from '@/components/strata/ui.module.css'
import { INQUIRY_TYPES } from '@/content/options'
import { wing } from '@/content/wings'
import { sendInquiry } from '@/server/correspondence/actions'
import { channelAvailability } from '@/server/correspondence/channels'
import { HONEYPOT_FIELD } from '@/server/correspondence/inquiries'
import { getContactPublic, getProfiles, getWings } from '@/server/public-data'

import { PageFrame } from '../_components/frame'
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
    <PageFrame wing="correspondence">
      <WingHeader
        wingKey="correspondence"
        wings={wings}
        heading={
          <>
            Write to <em>the desk.</em>
          </>
        }
      >
        {contact.openTo.length > 0 ? (
          <p className={styles.openTo}>
            <span className={styles.openToTitle}>
              <span aria-hidden="true">● </span>Open to
            </span>
            {contact.openTo.map((line) => (
              <span key={line}>{line}</span>
            ))}
            {contact.timezoneLabel ? <span>{contact.timezoneLabel}</span> : null}
          </p>
        ) : null}
      </WingHeader>

      <div className={`${ui.wrap} ${ui.body} ${styles.desk}`}>
        <section id="write" className={styles.letter} data-tone="paper" aria-labelledby="write-title">
          <p className={styles.letterhead}>{wings.correspondence.label ?? wing('correspondence').defaultLabel}</p>
          <h2 id="write-title" className={styles.letterTitle}>
            Write a letter
          </h2>
          <Outcome params={params} />
          <form className={styles.form} action={sendInquiry}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Name</span>
              <input className={styles.input} name="name" required maxLength={200} autoComplete="name" />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Email</span>
              <input className={styles.input} name="email" type="email" required maxLength={254} autoComplete="email" />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Organisation (optional)</span>
              <input className={styles.input} name="organisation" maxLength={200} autoComplete="organization" />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>About</span>
              <select className={styles.input} name="inquiryType" defaultValue={presetType ?? 'collaboration'}>
                {INQUIRY_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Message</span>
              <textarea className={styles.textarea} name="message" required maxLength={5000} rows={9} />
            </label>
            {/* The honeypot: hidden from people and from assistive technology. */}
            <div className={styles.honeypot} aria-hidden="true">
              <label>
                Leave this empty
                <input name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
              </label>
            </div>
            <p className={styles.note}>
              Your message is stored privately for the owner to read. Nothing is published, and no email is sent yet.
            </p>
            <div>
              <button className={ui.button} type="submit">
                Send the letter <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </section>

        <aside className={styles.actions} aria-label="Other ways to reach the desk">
          {contact.bookingUrl ? (
            <a className={ui.buttonGhost} href={contact.bookingUrl} rel="noopener">
              {contact.bookingLabel ?? 'Book a conversation'} <span aria-hidden="true">↗</span>
            </a>
          ) : null}
          {channels.email || channels.whatsapp ? (
            <div className={styles.channels}>
              {channels.email ? (
                <form method="post" action="/correspondence/email">
                  <button className={styles.channel} type="submit">
                    Reveal the email
                  </button>
                </form>
              ) : null}
              {channels.whatsapp ? (
                <form method="post" action="/correspondence/whatsapp">
                  <button className={styles.channel} type="submit">
                    WhatsApp
                  </button>
                </form>
              ) : null}
            </div>
          ) : null}
          {contactProfiles.length > 0 ? (
            <dl className={ui.placard}>
              {contactProfiles.map((profile) => (
                <div key={`${profile.network}-${profile.url}`}>
                  <dt>{profile.network}</dt>
                  <dd>
                    <a className={styles.profile} href={profile.url} rel="me noopener noreferrer">
                      {profile.url.replace(/^https?:\/\//, '')}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          <Link className={styles.cv} href="/cv">
            Curriculum vitae <span aria-hidden="true">→</span>
          </Link>
        </aside>
      </div>
    </PageFrame>
  )
}
