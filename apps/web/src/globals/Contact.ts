import type { GlobalConfig, TextField } from 'payload'

import { fieldIsLoggedIn, isLoggedIn, readPublishedGlobal, whileOn } from '@/access'
import { deskField, editControls } from '@/admin/edit-view'
import { chronicleGlobal } from '@/hooks/chronicle'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'
import { thinGlobalVersions } from '@/hooks/thin-versions'

// Contact channels for Correspondence (P2-01 section 10, ADR-0026).
//
// publicEmail and whatsappNumber are never part of any public read: their
// field access hides them from anonymous requests (REST and Local API with
// overrideAccess: false), and no public-data select names them. The only
// code that reads them is src/server/correspondence/channels.ts, behind the
// two POST routes, which answer with no-store and noindex, and only while the
// channel is switched on. They never appear in the HTML of a GET response.
// That keeps an address off lists made by reading pages. It does not make it
// secret: a channel that is on answers anyone, and the Control Room says so.
const ownerOnly = { read: fieldIsLoggedIn, create: fieldIsLoggedIn, update: fieldIsLoggedIn }

type Values = Record<string, unknown>
const filled = (value: unknown) => typeof value === 'string' && value.trim() !== ''
/** A channel that is on needs something behind it. */
const needs = (field: string, message: string) => (value: boolean | null | undefined, { siblingData }: { siblingData: Partial<Values> }) => (value === true && !filled(siblingData[field]) ? message : true)
const https: TextField['validate'] = (value: string | null | undefined) => (!filled(value) || /^https:\/\/[^\s/]+\.[^\s/]+/.test(value as string) ? true : 'A complete address that begins with https://')

export const Contact: GlobalConfig = {
  slug: 'contact',
  label: 'Contact page',
  admin: {
    components: { elements: { beforeDocumentControls: editControls({ global: 'contact' }) } },
    description: 'The ways to reach you. The message form and your public profiles are always there; everything else is off until you turn it on.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [thinGlobalVersions, chronicleGlobal, revalidateGlobalAfterChange] },
  fields: [
    { name: 'visitorView', type: 'ui', admin: { position: 'sidebar', components: { Field: '/admin/components/ContactView#ContactView' } } },
    deskField,
    // ADR-0018 decision 8: nothing personal is offered until the owner turns it on.
    {
      type: 'group',
      label: 'Email',
      fields: [
        { name: 'showEmail', type: 'checkbox', label: 'Offer my email address', defaultValue: false, validate: needs('publicEmail', 'Add the address below first.') },
        { name: 'publicEmail', type: 'email', label: 'The address visitors get', access: ownerOnly, admin: { description: 'You can keep it here while the switch is off.' } },
      ],
    },
    {
      type: 'group',
      label: 'WhatsApp',
      fields: [
        { name: 'showWhatsapp', type: 'checkbox', label: 'Offer WhatsApp', defaultValue: false, validate: needs('whatsappNumber', 'Add the number below first.') },
        {
          name: 'whatsappNumber',
          type: 'text',
          label: 'The number the chat opens with',
          access: ownerOnly,
          admin: { description: 'Digits only, with the country code: for example 250700000000.' },
          validate: (value: string | null | undefined) =>
            value === null || value === undefined || value === '' || /^\d{8,15}$/.test(value)
              ? true
              : 'Digits only, 8 to 15 of them, with the country code.',
        },
      ],
    },
    {
      type: 'group',
      label: 'Booking a call',
      fields: [
        { name: 'showBooking', type: 'checkbox', label: 'Offer the booking link', defaultValue: false, validate: needs('bookingUrl', 'Add the link below first.') },
        {
          type: 'row',
          fields: [
            { name: 'bookingUrl', type: 'text', label: 'The link to your booking page', access: whileOn('showBooking'), validate: https },
            { name: 'bookingLabel', type: 'text', label: 'The words on the link', access: whileOn('showBooking'), admin: { description: 'For example: Book a 30-minute conversation.' } },
          ],
        },
      ],
    },
    {
      type: 'group',
      label: 'On the page',
      fields: [
        { name: 'timezoneLabel', type: 'text', label: 'Where you are, and your time', admin: { description: 'Under the heading of the form. For example: Kigali, UTC+2.' } },
        { name: 'showOpenTo', type: 'checkbox', label: 'Say what I am open to', defaultValue: false },
        {
          name: 'openTo',
          type: 'array',
          label: 'I am open to',
          labels: { singular: 'Line', plural: 'I am open to' },
          access: whileOn('showOpenTo'),
          admin: { description: 'Short lines, one thing each.' },
          fields: [{ name: 'line', type: 'text', required: true, maxLength: 120 }],
        },
      ],
    },
  ],
}
