import type { GlobalConfig } from 'payload'

import { fieldIsLoggedIn, isLoggedIn, readPublishedGlobal } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import { previewGlobalControl } from '@/admin/site-path'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

// Contact channels for Correspondence (P2-01 section 10).
//
// publicEmail and whatsappNumber are never part of any public read: their
// field access hides them from anonymous requests (REST and Local API with
// overrideAccess: false), and no public-data select names them. The only
// code that reads them is src/server/correspondence/channels.ts, behind the
// two POST routes, which answer with no-store and noindex. They never appear
// in the HTML of a GET response.
const ownerOnly = { read: fieldIsLoggedIn, create: fieldIsLoggedIn, update: fieldIsLoggedIn }

export const Contact: GlobalConfig = {
  slug: 'contact',
  label: 'Contact page',
  admin: {
    group: ADMIN_GROUP.correspondence,
    components: { elements: { beforeDocumentControls: [previewGlobalControl('contact')] } },
    description: 'What the contact page offers. Each channel is off until you turn it on here. The message form and your profiles are always there.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    // ADR-0018 decision 8: nothing personal is offered until the owner turns it on.
    {
      type: 'row',
      fields: [
        { name: 'showEmail', type: 'checkbox', label: 'Offer my email address', defaultValue: false },
        { name: 'showWhatsapp', type: 'checkbox', label: 'Offer WhatsApp', defaultValue: false },
        { name: 'showBooking', type: 'checkbox', label: 'Offer the booking link', defaultValue: false },
      ],
    },
    {
      type: 'collapsible',
      label: 'Private channels (revealed only on request, never in page HTML)',
      fields: [
        { name: 'publicEmail', type: 'email', access: ownerOnly },
        {
          name: 'whatsappNumber',
          type: 'text',
          access: ownerOnly,
          admin: { description: 'Digits only, with the country code: for example 250700000000.' },
          validate: (value: string | null | undefined) =>
            value === null || value === undefined || value === '' || /^\d{8,15}$/.test(value)
              ? true
              : 'Digits only, 8 to 15 of them, with the country code.',
        },
      ],
    },
    { name: 'bookingUrl', type: 'text', admin: { description: 'https:// link to a booking page.' } },
    { name: 'bookingLabel', type: 'text', admin: { description: 'For example: Book a 30-minute conversation.' } },
    { name: 'timezoneLabel', type: 'text', admin: { description: 'For example: Kigali · UTC+2.' } },
    {
      name: 'openTo',
      type: 'array',
      admin: { description: 'Short lines: what the owner is open to.' },
      fields: [{ name: 'line', type: 'text', required: true, maxLength: 120 }],
    },
    { name: 'showOpenTo', type: 'checkbox', defaultValue: false },
  ],
}
