import { CONTACT_HREF } from '@/content/navigation'

import { ArrowLink } from './ArrowLink'
import { Button } from './Button'
import styles from './content.module.css'

/**
 * The contact band (S1 section 7). The channels are unchanged: the email
 * address and the WhatsApp number stay behind the existing POST forms, so
 * no GET response carries them (P2-01 section 10); the booking link keeps
 * rel="noopener".
 */
export function ContactBlock({
  titleId,
  intro,
  openTo,
  channels,
  bookingUrl,
  bookingLabel,
  timezoneLabel,
}: {
  titleId: string
  intro: string | null
  openTo: string[]
  channels: { email: boolean; whatsapp: boolean }
  bookingUrl: string | null
  bookingLabel: string | null
  timezoneLabel: string | null
}) {
  return (
    <div className={styles.contact}>
      <div>
        <h2 id={titleId} className={styles.contactTitle}>
          Contact
        </h2>
        {intro ? <p className={styles.contactIntro}>{intro}</p> : null}
        {openTo.length > 0 ? (
          <div className={styles.openTo}>
            <p className={styles.supportTitle}>Open to</p>
            <ul>
              {openTo.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <div className={styles.contactActions}>
        <Button href={`${CONTACT_HREF}#inquiry`} magnetic arrow>
          Write a message
        </Button>
        {channels.email ? (
          <form method="post" action="/correspondence/email">
            <Button type="submit" variant="secondary">
              Show the email address
            </Button>
          </form>
        ) : null}
        {channels.whatsapp ? (
          <form method="post" action="/correspondence/whatsapp">
            <Button type="submit" variant="secondary">
              Open WhatsApp
            </Button>
          </form>
        ) : null}
        {bookingUrl ? (
          <ArrowLink href={bookingUrl} external>
            {bookingLabel ?? 'Book a conversation'}
          </ArrowLink>
        ) : null}
        {timezoneLabel ? <p className={styles.contactMeta}>{timezoneLabel}</p> : null}
      </div>
    </div>
  )
}
