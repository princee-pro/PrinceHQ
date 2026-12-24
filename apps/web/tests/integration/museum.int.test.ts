import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  getAbout,
  getContactPublic,
  getCredentialBySlug,
  getNoteBySlug,
  getProfiles,
  getRecordEntryBySlug,
  listDecisionRecords,
  listEducation,
  listExperience,
  listNotes,
  searchPublicRecords,
} from '@/server/public-data'

import { anonymousRest, quiet, startTestPayload, stopTestPayload } from './helpers'

// P2-01 section 8: the public-data rules for every collection and global the
// museum added. For each: a draft is hidden, a private record is hidden,
// private fields are absent, and a private relation is dropped.
const SOURCE_MARKER = 'MUSEUM-SOURCE-MARKER'
const NOTE_MARKER = 'MUSEUM-NOTE-MARKER'
// The seed's synthetic contact values (P2-01 section 10).
const CONTACT_EMAIL = 'curator@example.invalid'
const CONTACT_WHATSAPP = '250700000000'
const PRIVATE_NAMES = [
  'Museum Org Private',
  'Museum Skill Private',
  'Museum Role Private',
  'Museum Role Draft',
  'Museum Degree Private',
  'Museum Degree Draft',
  'Museum Note Private',
  'Museum Note Draft',
  'Museum ADR Private',
  'Museum ADR Draft',
  'Museum Project Private',
]

let payload: Payload

const published = { _status: 'published', verification: 'unverified' } as const
const internal = { sources: SOURCE_MARKER, internalNotes: NOTE_MARKER }

beforeAll(async () => {
  payload = await startTestPayload()

  const orgPublic = await payload.create({
    collection: 'organizations',
    data: { name: 'Museum Org Public', slug: 'museum-org-public', visibility: 'public', ...published },
    ...quiet,
  })
  const orgPrivate = await payload.create({
    collection: 'organizations',
    data: { name: 'Museum Org Private', visibility: 'private', ...published },
    ...quiet,
  })
  const skill = (name: string, slug: string, visibility: 'public' | 'private') =>
    payload.create({ collection: 'skills', data: { name, slug, discipline: 'research', visibility, ...published }, ...quiet })
  const skillPublic = await skill('Museum Skill Public', 'museum-skill-public', 'public')
  const skillPrivate = await skill('Museum Skill Private', 'museum-skill-private', 'private')
  const project = (title: string, slug: string, visibility: 'public' | 'private') =>
    payload.create({ collection: 'projects', data: { title, slug, gallery: 'collection', tier: 'standard', status: 'concept', visibility, ...published }, ...quiet })
  const projectPublic = await project('Museum Project Public', 'museum-project-public', 'public')
  const projectPrivate = await project('Museum Project Private', 'museum-project-private', 'private')

  // Experience
  await payload.create({
    collection: 'experience',
    data: {
      role: 'Museum Role Public',
      slug: 'museum-role-public',
      organization: orgPrivate.id,
      stack: [skillPublic.id, skillPrivate.id],
      startDate: '2023-01-01T00:00:00.000Z',
      periodPrecision: 'year',
      referencesOnRequest: true,
      visibility: 'public',
      ...internal,
      ...published,
    },
    ...quiet,
  })
  await payload.create({
    collection: 'experience',
    data: {
      role: 'Museum Role Confidential',
      slug: 'museum-role-confidential',
      organization: orgPublic.id,
      organizationConfidential: true,
      orgUrl: 'https://example.com/confidential-org',
      startDate: '2022-01-01T00:00:00.000Z',
      endDate: '2022-06-01T00:00:00.000Z',
      visibility: 'public',
      ...published,
    },
    ...quiet,
  })
  await payload.create({
    collection: 'experience',
    data: { role: 'Museum Role Private', slug: 'museum-role-private', visibility: 'private', ...published },
    ...quiet,
  })
  await payload.create({
    collection: 'experience',
    data: { role: 'Museum Role Draft', slug: 'museum-role-draft', visibility: 'public', _status: 'draft' },
    draft: true,
    ...quiet,
  })

  // Education
  await payload.create({
    collection: 'education',
    data: {
      title: 'Museum Degree Public',
      slug: 'museum-degree-public',
      institution: orgPrivate.id,
      status: 'graduated',
      startDate: '2018-01-01T00:00:00.000Z',
      visibility: 'public',
      ...internal,
      ...published,
    },
    ...quiet,
  })
  await payload.create({
    collection: 'education',
    data: { title: 'Museum Degree Private', slug: 'museum-degree-private', status: 'graduated', visibility: 'private', ...published },
    ...quiet,
  })
  await payload.create({
    collection: 'education',
    data: { title: 'Museum Degree Draft', slug: 'museum-degree-draft', status: 'graduated', visibility: 'public', _status: 'draft' },
    draft: true,
    ...quiet,
  })

  // Notes
  await payload.create({
    collection: 'notes',
    data: {
      title: 'Museum Note Public',
      slug: 'museum-note-public',
      kind: 'note',
      summary: 'A museum note.',
      visibility: 'public',
      ...internal,
      ...published,
    },
    ...quiet,
  })
  await payload.create({
    collection: 'notes',
    data: { title: 'Museum Note Private', slug: 'museum-note-private', kind: 'note', visibility: 'private', ...published },
    ...quiet,
  })
  await payload.create({
    collection: 'notes',
    data: { title: 'Museum Note Draft', slug: 'museum-note-draft', visibility: 'public', _status: 'draft' },
    draft: true,
    ...quiet,
  })

  // Decision records
  await payload.create({
    collection: 'decision-records',
    data: {
      number: 1,
      title: 'Museum ADR Public',
      slug: 'museum-adr-public',
      decisionStatus: 'accepted',
      visibility: 'public',
      ...internal,
      ...published,
    },
    ...quiet,
  })
  await payload.create({
    collection: 'decision-records',
    data: {
      number: 2,
      title: 'Museum ADR Private',
      slug: 'museum-adr-private',
      decisionStatus: 'accepted',
      visibility: 'private',
      ...published,
    },
    ...quiet,
  })
  await payload.create({
    collection: 'decision-records',
    data: { number: 3, title: 'Museum ADR Draft', slug: 'museum-adr-draft', visibility: 'public', _status: 'draft' },
    draft: true,
    ...quiet,
  })

  // A credential exhibit with a private skill and a private related project.
  await payload.create({
    collection: 'credentials',
    data: {
      title: 'Museum Programme',
      slug: 'museum-programme',
      kind: 'program',
      status: 'in-progress',
      exhibit: true,
      skills: [skillPublic.id, skillPrivate.id],
      relatedProjects: [projectPublic.id, projectPrivate.id],
      visibility: 'public',
      ...internal,
      ...published,
    },
    ...quiet,
  })

  // Globals: the published versions, then later drafts that must stay unseen.
  await payload.updateGlobal({
    slug: 'contact',
    data: {
      publicEmail: CONTACT_EMAIL,
      showBooking: true,
      whatsappNumber: CONTACT_WHATSAPP,
      bookingUrl: 'https://example.com/book',
      bookingLabel: 'Museum Booking Label',
      timezoneLabel: 'Museum Timezone',
      openTo: [{ line: 'Museum Open To Line' }],
      showOpenTo: false,
      _status: 'published',
    },
    ...quiet,
  })
  await payload.updateGlobal({
    slug: 'contact',
    data: { bookingLabel: 'Museum Draft Booking Label', _status: 'draft' },
    draft: true,
    ...quiet,
  })
  await payload.updateGlobal({
    slug: 'profiles',
    data: {
      entries: [
        { network: 'Museum Network Shown', url: 'https://example.com/shown', placements: ['footer'] },
        { network: 'Museum Network Empty', url: '', placements: ['footer'] },
        { network: 'Museum Network Unsafe', url: 'javascript:alert(1)', placements: ['footer'] },
      ],
      _status: 'published',
    },
    ...quiet,
  })
  await payload.updateGlobal({
    slug: 'about',
    data: { location: 'Museum Draft Location', _status: 'draft' },
    draft: true,
    ...quiet,
  })
})

afterAll(async () => {
  await stopTestPayload(payload)
})

function expectNoLeaks(value: unknown, extra: string[] = []): void {
  const json = JSON.stringify(value)
  for (const leak of [...PRIVATE_NAMES, SOURCE_MARKER, NOTE_MARKER, CONTACT_EMAIL, CONTACT_WHATSAPP, ...extra]) {
    expect(json, leak).not.toContain(leak)
  }
}

type RestDocs = { docs: Array<Record<string, unknown>> }

describe('Experience', () => {
  it('lists only published and public entries', async () => {
    const entries = await listExperience()
    expect(entries.map((entry) => entry.role).sort()).toEqual(['Museum Role Confidential', 'Museum Role Public'])
    expectNoLeaks(entries)
  })

  it('a private or draft entry has no page', async () => {
    expect(await getRecordEntryBySlug('museum-role-private')).toBeNull()
    expect(await getRecordEntryBySlug('museum-role-draft')).toBeNull()
  })

  it('drops the private organisation and the private skill, and never returns internal fields', async () => {
    const entry = await getRecordEntryBySlug('museum-role-public')
    if (entry?.kind !== 'experience') throw new Error('expected an experience entry')
    expect(entry.organization).toBeNull()
    expect(entry.stack.map((skill) => skill.name)).toEqual(['Museum Skill Public'])
    // ADR-0018: the period is public, as months or years, never as a stored day.
    expect(entry.period).toEqual({ start: '2023', end: null, precision: 'year' })
    expect(JSON.stringify(entry)).not.toMatch(/startDate|endDate|periodPrecision|2023-01-01/)
    expect(entry.referencesOnRequest).toBe(true)
    expectNoLeaks(entry, ['sources', 'internalNotes'])
  })

  it('a confidential organisation is never named or linked, even when it is public', async () => {
    const entry = await getRecordEntryBySlug('museum-role-confidential')
    if (entry?.kind !== 'experience') throw new Error('expected an experience entry')
    expect(entry.confidentialOrganization).toBe(true)
    expect(entry.organization).toBeNull()
    expect(entry.orgUrl).toBeNull()
    expectNoLeaks(entry, ['Museum Org Public', 'confidential-org'])
  })

  it('anonymous REST: only the public entries, without internal fields', async () => {
    const { body } = await anonymousRest('/experience?depth=1&limit=100&draft=true')
    const { docs } = body as RestDocs
    expect(docs.map((doc) => doc.role).sort()).toEqual(['Museum Role Confidential', 'Museum Role Public'])
    for (const doc of docs) {
      expect(doc).not.toHaveProperty('sources')
      expect(doc).not.toHaveProperty('internalNotes')
    }
    expectNoLeaks(body)
  })
})

describe('Education', () => {
  it('lists only published and public entries, without the private institution', async () => {
    const entries = await listEducation()
    expect(entries.map((entry) => entry.title)).toEqual(['Museum Degree Public'])
    expect(entries[0]?.institution).toBeNull()
    expectNoLeaks(entries, ['sources', 'internalNotes'])
    expect(await getRecordEntryBySlug('museum-degree-private')).toBeNull()
    expect(await getRecordEntryBySlug('museum-degree-draft')).toBeNull()
  })

  it('anonymous REST: only the public entry', async () => {
    const { body } = await anonymousRest('/education?depth=1&limit=100&draft=true')
    expect((body as RestDocs).docs.map((doc) => doc.title)).toEqual(['Museum Degree Public'])
    expectNoLeaks(body)
  })
})

describe('Notes and decision records', () => {
  it('notes: only the public published note; the others have no page', async () => {
    const notes = await listNotes()
    expect(notes.map((note) => note.slug)).toEqual(['museum-note-public'])
    expect(await getNoteBySlug('museum-note-private')).toBeNull()
    expect(await getNoteBySlug('museum-note-draft')).toBeNull()
    expectNoLeaks(await getNoteBySlug('museum-note-public'), ['sources', 'internalNotes'])
  })

  it('decision records: only the public published record', async () => {
    const records = await listDecisionRecords()
    expect(records.map((record) => record.title)).toEqual(['Museum ADR Public'])
    expectNoLeaks(records, ['sources', 'internalNotes'])
  })

  it('anonymous REST: only the public note and record', async () => {
    const notes = await anonymousRest('/notes?depth=0&limit=100&draft=true')
    expect((notes.body as RestDocs).docs.map((doc) => doc.slug)).toEqual(['museum-note-public'])
    const records = await anonymousRest('/decision-records?depth=0&limit=100&draft=true')
    expect((records.body as RestDocs).docs.map((doc) => doc.slug)).toEqual(['museum-adr-public'])
    expectNoLeaks([notes.body, records.body])
  })
})

describe('Credential exhibits', () => {
  it('drop the private skill and the private related project', async () => {
    const exhibit = await getCredentialBySlug('museum-programme')
    expect(exhibit?.skills.map((skill) => skill.name)).toEqual(['Museum Skill Public'])
    expect(exhibit?.relatedProjects.map((project) => project.title)).toEqual(['Museum Project Public'])
    expectNoLeaks(exhibit, ['sources', 'internalNotes'])
  })
})

describe('The Record and the search', () => {
  it('the Record holds only public published entries', async () => {
    const items = [...(await listExperience()).map((entry) => entry.role), ...(await listEducation()).map((entry) => entry.title)]
    expect(items).toEqual(expect.arrayContaining(['Museum Role Public', 'Museum Degree Public']))
    expectNoLeaks(items)
  })

  it('a search that matches every fixture finds only public records', async () => {
    const results = (await searchPublicRecords('Museum')).results
    expect(results.length).toBeGreaterThan(0)
    expectNoLeaks(results)
    // The private fields hold these words. Nothing has them all, and nothing repeats them.
    for (const marker of [SOURCE_MARKER, NOTE_MARKER]) {
      const answer = await searchPublicRecords(marker)
      expect(answer.partial).toBe(true)
      expect(JSON.stringify(answer.results)).not.toContain(marker)
    }
  })
})

describe('Globals', () => {
  it('Contact: the published booking details, never the email or the WhatsApp number, never the draft', async () => {
    const contact = await getContactPublic()
    expect(contact.bookingLabel).toBe('Museum Booking Label')
    expect(contact.bookingUrl).toBe('https://example.com/book')
    // showOpenTo is off, so the lines stay hidden.
    expect(contact.openTo).toEqual([])
    expectNoLeaks(contact, ['Museum Draft Booking Label'])
  })

  it('Contact over anonymous REST: no email and no WhatsApp number', async () => {
    for (const path of ['/globals/contact', '/globals/contact?draft=true', '/globals/contact?depth=1']) {
      const { body } = await anonymousRest(path)
      expect(body).not.toHaveProperty('publicEmail')
      expect(body).not.toHaveProperty('whatsappNumber')
      expectNoLeaks(body, ['Museum Draft Booking Label'])
    }
  })

  it('Profiles: an empty or unsafe URL never renders', async () => {
    const profiles = await getProfiles()
    expect(profiles.map((profile) => profile.network)).toEqual(['Museum Network Shown'])
  })

  it('About: a global with only a draft reads as nothing', async () => {
    expect(await getAbout()).toBeNull()
  })
})
