// What the contact page's settings mean for a visitor (ADR-0026). The same
// rules as src/server/correspondence/channels.ts and getContactPublic, said in
// words. Pure: the Control Room shows it while he types.

export type Offer = { key: 'email' | 'whatsapp' | 'booking'; open: boolean; headline: string; says: string; button: string }

const given = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

export function contactOffers(values: Record<'showEmail' | 'publicEmail' | 'showWhatsapp' | 'whatsappNumber' | 'showBooking' | 'bookingUrl' | 'bookingLabel', unknown>): Offer[] {
  const email = given(values.publicEmail)
  const digits = given(values.whatsappNumber)
  const booking = given(values.bookingUrl)
  const on = { email: values.showEmail === true, whatsapp: values.showWhatsapp === true, booking: values.showBooking === true }
  const emailWorks = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)
  const whatsappWorks = /^\d{8,15}$/.test(digits)
  const bookingWorks = /^https:\/\/[^\s/]+\.[^\s/]+/.test(booking)
  return [
    {
      key: 'email',
      open: on.email && emailWorks,
      button: 'Show the email address',
      headline: on.email ? (emailWorks ? 'Your email address is public.' : 'Email is on, and there is no address.') : 'Your email address is private.',
      says: on.email
        ? emailWorks
          ? 'It is not printed on the page, but anyone who presses the button gets it, and a program can press buttons too.'
          : 'Add one before you publish.'
        : 'The button is gone, and asking for the address directly gives nothing.',
    },
    {
      key: 'whatsapp',
      open: on.whatsapp && whatsappWorks,
      button: 'Open WhatsApp',
      headline: on.whatsapp ? (whatsappWorks ? 'Your phone number is public.' : 'WhatsApp is on, and there is no number.') : 'Your phone number is private.',
      says: on.whatsapp
        ? whatsappWorks
          ? 'Whoever opens the chat sees it. Use a number you would print on a card.'
          : 'Add one before you publish.'
        : 'The button is gone, and asking for the number directly gives nothing.',
    },
    {
      key: 'booking',
      open: on.booking && bookingWorks,
      button: given(values.bookingLabel) || 'Book a conversation',
      headline: on.booking ? (bookingWorks ? 'The booking link is on the page.' : 'Booking is on, and there is no link.') : 'The booking link is private.',
      says: on.booking
        ? bookingWorks
          ? 'Whoever follows it sees what your booking page shows, your name and free hours included.'
          : 'Add an address that begins with https before you publish.'
        : 'It is on no page, and asking for it directly gives nothing.',
    },
  ]
}
