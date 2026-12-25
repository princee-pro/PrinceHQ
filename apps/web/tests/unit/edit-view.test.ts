import type { Field } from 'payload'
import { beforeEach, describe, expect, it } from 'vitest'

import { contactOffers } from '@/admin/contact-offers'
import { readable } from '@/admin/readable-rows'
import { rowTitle } from '@/admin/row-title'
import { allowCorrespondence, CORRESPONDENCE_LIMIT, EVERYBODY_LIMIT, resetCorrespondenceLimits } from '@/server/correspondence/rate-limit'

const off = { showEmail: false, publicEmail: '', showWhatsapp: false, whatsappNumber: '', showBooking: false, bookingUrl: '', bookingLabel: '' }
const offer = (values: Partial<Record<keyof typeof off, unknown>>, key: string) => contactOffers({ ...off, ...values }).find((option) => option.key === key)

describe('what the contact page says it gives away (ADR-0026)', () => {
  it('calls a channel private while its switch is off, whatever is written beside it', () => {
    expect(offer({ publicEmail: 'curator@example.invalid' }, 'email')).toMatchObject({ open: false, headline: 'Your email address is private.' })
    expect(offer({ whatsappNumber: '250700000000' }, 'whatsapp')).toMatchObject({ open: false, headline: 'Your phone number is private.' })
  })

  it('calls a channel public once it is on: a button is not a secret', () => {
    expect(offer({ showEmail: true, publicEmail: 'curator@example.invalid' }, 'email')).toMatchObject({ open: true, headline: 'Your email address is public.' })
    expect(offer({ showEmail: true, publicEmail: 'curator@example.invalid' }, 'email')?.says).toContain('a program can press buttons too')
    expect(offer({ showWhatsapp: true, whatsappNumber: '250700000000' }, 'whatsapp')?.headline).toBe('Your phone number is public.')
  })

  it('says what is missing when a switch is on with nothing behind it', () => {
    expect(offer({ showEmail: true }, 'email')).toMatchObject({ open: false, says: 'Add one before you publish.' })
    expect(offer({ showBooking: true, bookingUrl: 'http://plain.example' }, 'booking')?.open).toBe(false)
  })
})

describe('a limit for one visitor, and one for everybody', () => {
  beforeEach(resetCorrespondenceLimits)

  it('stops one visitor, and not the next', () => {
    const tries = Array.from({ length: CORRESPONDENCE_LIMIT.limit + 1 }, () => allowCorrespondence('email', 'one'))
    expect(tries.at(-1)).toBe(false)
    expect(allowCorrespondence('email', 'two')).toBe(true)
  })

  it('stops a program that calls itself somebody else every time', () => {
    const got = Array.from({ length: EVERYBODY_LIMIT.limit + 40 }, (_, n) => allowCorrespondence('email', `invented-${n}`)).filter(Boolean).length
    expect(got).toBe(EVERYBODY_LIMIT.limit)
    // Another way in keeps its own count.
    expect(allowCorrespondence('inquiry', 'a person')).toBe(true)
  })
})

describe('rows that say what they hold', () => {
  it('takes the heading, else the first text, never an id', () => {
    expect(rowTitle({ id: 'x1', blockType: 'table', caption: 'Costs', heading: 'What it costs' })).toBe('What it costs')
    expect(rowTitle({ id: 'x1', blockType: 'interfaceStudy', exhibitKey: 'fxil-overfit' })).toBe('The best of fifty')
    expect(rowTitle({ id: 'x1', visible: true, sources: '   ' })).toBeNull()
    expect(rowTitle({ line: 'a'.repeat(200) })).toHaveLength(90)
  })

  it('is given to every list and block, however deep, once per block', () => {
    const block = { slug: 'steps', labels: { singular: 'Steps', plural: 'Steps' }, fields: [{ name: 'items', type: 'array', fields: [{ name: 'title', type: 'text' }] }] }
    const [one, two] = readable([
      { type: 'tabs', tabs: [{ label: 'A', fields: [{ name: 'parts', type: 'blocks', blocks: [block] }] }] },
      { name: 'more', type: 'blocks', blocks: [block] },
    ] as Field[]) as unknown as [{ tabs: { fields: { blocks: (typeof block)[] }[] }[] }, { blocks: { fields: { admin: { initCollapsed: boolean; components: { RowLabel: { path: string } } } }[]; admin: { components: { Label: { clientProps: { kind: string } } } } }[] }]
    expect(two.blocks[0].admin.components.Label.clientProps.kind).toBe('Steps')
    expect(two.blocks[0].fields[0].admin.initCollapsed).toBe(true)
    // Payload prepares a shared block once, and knows it by identity.
    expect(one.tabs[0].fields[0].blocks[0]).toBe(two.blocks[0])
  })
})
