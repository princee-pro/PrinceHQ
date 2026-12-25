import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { readAboutRecord } from '@/admin/about-record'
import type { TypedUser } from 'payload'

import { anonymousRest, quiet, startTestPayload, stopTestPayload } from './helpers'

// The owner's word (25 December 2026): what is not in the page's HTML is not
// private because of that. So: whatever a switch hides cannot be read by a
// visitor in any other way either. Asked through Payload's own API, which is
// the most generous way there is, on published and public records.

let payload: Payload
let ids: { role: number; project: number; page: number }

const live = { visibility: 'public', verification: 'unverified', _status: 'published' } as const
const body = async (path: string) => JSON.stringify((await anonymousRest(path)).body)

beforeAll(async () => {
  payload = await startTestPayload()
  const employer = await payload.create({ collection: 'organizations', data: { ...live, name: 'An Employer Kept Private' }, ...quiet })
  const role = await payload.create({ collection: 'experience', data: { ...live, role: 'Engineer', organization: employer.id, organizationConfidential: true, orgUrl: 'https://employer.example' }, ...quiet })
  const project = await payload.create({ collection: 'projects', data: { ...live, title: 'A project', slug: 'a-project', gallery: 'collection', tier: 'standard', startDate: '2025-03-01T00:00:00.000Z' }, ...quiet })
  const page = await payload.create({ collection: 'rooms', data: { ...live, title: 'A page', slug: 'a-page', project: project.id, lede: 'x' }, ...quiet })
  await payload.updateGlobal({
    slug: 'contact',
    data: { showEmail: false, publicEmail: 'curator@example.invalid', showWhatsapp: false, whatsappNumber: '250700000000', showBooking: false, bookingUrl: 'https://booking.example/me', bookingLabel: 'Book me', showOpenTo: false, openTo: [{ line: 'A line I keep back' }], _status: 'published' },
    ...quiet,
  })
  await payload.create({ collection: 'materials', data: { ...live, title: 'A file nobody checked', slug: 'unchecked', kind: 'document', file: (await payload.create({ collection: 'files', data: {}, file: { name: 'a-telling-name.txt', data: Buffer.from('synthetic'), mimetype: 'text/plain', size: 9 }, ...quiet })).id }, ...quiet })
  ids = { role: role.id, project: project.id, page: page.id }
})
afterAll(() => stopTestPayload(payload))

describe('off means off, in every way of asking', () => {
  it('keeps every closed contact channel to the owner', async () => {
    const answer = await body('/globals/contact?depth=2')
    expect(answer).toContain('showEmail')
    expect(answer).not.toMatch(/curator@|250700000000|booking\.example|Book me|keep back/)
    expect(await body('/globals/contact?select[bookingUrl]=true&select[openTo]=true&select[publicEmail]=true')).not.toMatch(/booking\.example|keep back|curator@/)
  })

  it('opens only what is switched on, and never the address or the number themselves', async () => {
    await payload.updateGlobal({ slug: 'contact', data: { showEmail: true, showWhatsapp: true, showBooking: true, showOpenTo: true, _status: 'published' }, ...quiet })
    const answer = await body('/globals/contact')
    expect(answer).toMatch(/booking\.example/)
    expect(answer).toMatch(/keep back/)
    expect(answer).not.toMatch(/curator@|250700000000/)
  })

  it('does not name a confidential employer, even when the question leaves out its switch', async () => {
    for (const query of ['', '?depth=2', '?select[organization]=true&select[orgUrl]=true&depth=2']) expect(await body(`/experience/${ids.role}${query}`)).not.toMatch(/Kept Private|employer\.example|"organization":/)
  })

  it('does not give a date of a project', async () => {
    expect(await body(`/projects/${ids.project}`)).not.toContain('2025-03')
  })

  it('does not name a file that is not offered', async () => {
    const answer = await body('/materials?depth=2')
    expect(answer).toContain('A file nobody checked')
    expect(answer).not.toMatch(/telling-name|"file":|verification/)
  })

  it('refuses to publish a channel with nothing behind it', async () => {
    await expect(payload.updateGlobal({ slug: 'contact', data: { showEmail: true, publicEmail: '', _status: 'published' }, ...quiet })).rejects.toThrow(/Offer my email address/)
    await expect(payload.updateGlobal({ slug: 'contact', data: { bookingUrl: 'http://plain.example', _status: 'published' }, ...quiet })).rejects.toThrow(/booking page/)
  })
})

describe('what the panel beside a record says', () => {
  const user = { id: 1, collection: 'users', email: 'x@example.invalid' } as unknown as TypedUser

  it('names the pages of a project, and who uses an organisation', async () => {
    const project = await readAboutRecord(payload, user, { collection: 'projects', id: ids.project, global: null })
    expect(project).toMatchObject({ tone: 'live', review: null, parts: [{ title: 'A page', visible: true }] })
    expect(project?.findings.map(({ says }) => says)).toEqual(['has no summary. Lists, search and shared links have nothing to show.'])
    const { docs } = await payload.find({ collection: 'organizations', limit: 1 })
    expect((await readAboutRecord(payload, user, { collection: 'organizations', id: docs[0].id, global: null }))?.usedBy).toMatchObject([{ title: 'Engineer' }])
  })

  it('knows no record that is not there', async () => {
    expect(await readAboutRecord(payload, user, { collection: 'projects', id: 999, global: null })).toBeNull()
    expect(await readAboutRecord(payload, user, { collection: 'users', id: 1, global: null })).toBeNull()
  })
})
