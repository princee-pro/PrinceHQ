import Link from 'next/link'

import { Band, PageOpening } from '@/components/learning'
import { contactOpening } from '@/components/openings'
import { INQUIRY_TYPES } from '@/content/options'
import { sendInquiry } from '@/server/correspondence/actions'
import { HONEYPOT_FIELD } from '@/server/correspondence/inquiries'
import { getContactPublic, getProfiles, getWings } from '@/server/public-data'

import { optionValue, queryValue, type SearchParams } from '../_components/query'
import { shared } from '../_components/shared'
import styles from './page.module.css'

export const generateMetadata = () => shared('/contact', { title: 'Contact', description: 'The ways to reach me: a message about work, research or an idea of yours, and what I can answer best.' })

const FIELD_LABELS: Record<string, string> = {
  name: 'your name',
  email: 'a valid email address',
  organisation: 'a shorter organisation name',
  message: 'a message (up to 5,000 characters)',
}

function Outcome({ params }: { params: Record<string, string | string[] | undefined> }) {
  if (queryValue(params, 'sent') === '1') {
    return (
      <p className={styles.notice} role="status">
        Thank you. Your message is on the desk.
      </p>
    )
  }
  const error = queryValue(params, 'error')
  if (error === 'rate') {
    return (
      <p className={styles.notice} role="alert">
        Too many messages from one place in a short time. Please try again in a few minutes.
      </p>
    )
  }
  if (error === 'invalid') {
    const field = queryValue(params, 'field') ?? ''
    return (
      <p className={styles.notice} role="alert">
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
  const [wings, contact, profiles] = await Promise.all([
    getWings(),
    getContactPublic(),
    getProfiles(),
  ])
  const { channels } = contact
  const contactProfiles = profiles.filter((profile) => profile.placements.includes('contact'))
  const presetType = optionValue(params, 'type', INQUIRY_TYPES)

  return (
    <>
      <PageOpening
        trail={[]}
        title="Contact"
        lede={wings.correspondence.intro ?? 'Write to me with the form below.'}
        art={wings.correspondence.drawing ? contactOpening() : null}
      />

      <Band id="inquiry" title="Write a message" surface="paper" lede={contact.timezoneLabel}>
        <div className={styles.columns}>
          <div>
            <Outcome params={params} />
            <form className={styles.form} action={sendInquiry}>
              <div className={styles.pair}>
                <label className={styles.field}>
                  Name
                  <input name="name" required maxLength={200} autoComplete="name" />
                </label>
                <label className={styles.field}>
                  Email
                  <input name="email" type="email" required maxLength={254} autoComplete="email" />
                </label>
                <label className={styles.field}>
                  Organisation (optional)
                  <input name="organisation" maxLength={200} autoComplete="organization" />
                </label>
                <label className={styles.field}>
                  About
                  <select name="inquiryType" defaultValue={presetType ?? 'collaboration'}>
                    {INQUIRY_TYPES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className={styles.field}>
                Message
                <textarea name="message" required maxLength={5000} rows={8} />
              </label>
              {/* The honeypot: hidden from people and from assistive technology. */}
              <div className={styles.honeypot} aria-hidden="true">
                <label>
                  Leave this empty
                  <input name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
                </label>
              </div>
              <p className={styles.note}>Your message is stored privately for me to read. Nothing is published, and no email is sent yet.</p>
              <div>
                <button className={styles.button} type="submit">
                  Send
                </button>
              </div>
            </form>
          </div>

          <div className={styles.side}>
            {channels.email || channels.whatsapp || contact.bookingUrl ? (
              <section aria-labelledby="direct">
                <h3 id="direct">Direct</h3>
                <div className={styles.channels}>
                  {channels.email ? (
                    <form method="post" action="/contact/email">
                      <button className={styles.button} type="submit">
                        Show the email address
                      </button>
                    </form>
                  ) : null}
                  {channels.whatsapp ? (
                    <form method="post" action="/contact/whatsapp">
                      <button className={styles.button} type="submit">
                        Open WhatsApp
                      </button>
                    </form>
                  ) : null}
                  {contact.bookingUrl ? (
                    <a href={contact.bookingUrl} rel="noopener">
                      {contact.bookingLabel ?? 'Book a conversation'}
                    </a>
                  ) : null}
                </div>
              </section>
            ) : null}

            {contact.openTo.length > 0 ? (
              <section aria-labelledby="open-to">
                <h3 id="open-to">Open to</h3>
                <ul>
                  {contact.openTo.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="elsewhere">
              <h3 id="elsewhere">{contactProfiles.length > 0 ? 'Find me elsewhere' : 'Before you write'}</h3>
              <ul className={styles.links}>
                {contactProfiles.map((profile) => (
                  <li key={`${profile.network}-${profile.url}`}>
                    <a href={profile.url} rel="me noopener noreferrer">
                      {profile.network}
                    </a>
                  </li>
                ))}
                <li>
                  <Link href="/cv">Read my CV</Link>
                </li>
                <li>
                  <Link href="/projects">See the projects</Link>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </Band>
    </>
  )
}
