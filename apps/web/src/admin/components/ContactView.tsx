'use client'

import { useFormFields } from '@payloadcms/ui'

import { contactOffers } from '@/admin/contact-offers'

// Beside the Contact page's settings: what a visitor gets with the form as it
// stands now, before anything is saved, and what each switch really gives away.

export function ContactView() {
  const values = useFormFields(([fields]) => ({
    showEmail: fields.showEmail?.value,
    publicEmail: fields.publicEmail?.value,
    showWhatsapp: fields.showWhatsapp?.value,
    whatsappNumber: fields.whatsappNumber?.value,
    showBooking: fields.showBooking?.value,
    bookingUrl: fields.bookingUrl?.value,
    bookingLabel: fields.bookingLabel?.value,
  }))
  const offers = contactOffers(values)
  return (
    <aside className="phq-desk phq-visitor" aria-label="What a visitor gets">
      <h3>What a visitor gets</h3>
      <div className="phq-visitor__page" aria-hidden="true">
        <span data-kind="button">Send a message</span>
        {offers.filter(({ open }) => open).map((offer) => (
          <span key={offer.key} data-kind={offer.key === 'booking' ? 'link' : 'button'}>
            {offer.button}
          </span>
        ))}
      </div>
      <ul>
        <li data-open="true">
          <strong>The form is always open.</strong> Messages arrive under People. They are never shown on the site.
        </li>
        {offers.map((offer) => (
          <li key={offer.key} data-open={offer.open}>
            <strong>{offer.headline}</strong> {offer.says}
          </li>
        ))}
      </ul>
    </aside>
  )
}
