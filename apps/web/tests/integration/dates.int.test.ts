import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  getProjectBySlug,
  getRecordEntryBySlug,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listNotes,
  listProjects,
  listProjectsInFull,
  searchPublicRecords,
} from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// P2-03 section 6, ADR-0013: no start date, end date or period of Education,
// Experience or Projects ever leaves the public-data module, because it never
// selects those fields. Credential completion dates and note publication
// dates still do. Record entries and projects follow the owner's `order`.
// (The rendered HTML of every route is checked by scripts/smoke-test.ps1
// against the seed, whose records keep their dates.)

const START = '2019-04-01T00:00:00.000Z'
const END = '2020-08-01T00:00:00.000Z'
const COMPLETED = '2021-03-01T00:00:00.000Z'
const NOTE_DATE = '2022-07-01T00:00:00.000Z'
// Any trace of the stored period: its values, in any format, or its field names.
const PERIOD_TRACE = /2019|2020|startDate|endDate|periodPrecision|"period"/

let payload: Payload
const published = { _status: 'published', verification: 'unverified', visibility: 'public' } as const
const period = { startDate: START, endDate: END, periodPrecision: 'month' } as const

beforeAll(async () => {
  payload = await startTestPayload()

  for (const [title, order] of [['Dated School B', 1], ['Dated School A', 2]] as const) {
    await payload.create({
      collection: 'education',
      data: { title, slug: title.toLowerCase().replaceAll(' ', '-'), order, status: 'attended', ...period, ...published },
      ...quiet,
    })
  }
  await payload.create({
    collection: 'experience',
    data: { role: 'Dated Role', slug: 'dated-role', order: 1, ...period, ...published },
    ...quiet,
  })
  const projects = [
    ['Dated Flagship', 'flagship', 1],
    ['Dated Cabinet Z', 'collection', 1],
    ['Dated Cabinet A', 'collection', 2],
    ['Dated Experiment', 'laboratory', 1],
  ] as const
  for (const [title, gallery, order] of projects) {
    await payload.create({
      collection: 'projects',
      data: {
        title,
        slug: title.toLowerCase().replaceAll(' ', '-'),
        gallery,
        order,
        tier: 'standard',
        status: 'prototype',
        summary: 'Dated summary',
        // A milestone dated inside the period: its date orders the entries, never leaves public-data.
        blocks: [{ blockType: 'timeline', entries: [{ date: START, precision: 'month', title: 'Dated milestone' }] }],
        ...period,
        ...published,
      },
      ...quiet,
    })
  }
  await payload.create({
    collection: 'credentials',
    data: { title: 'Dated Credential', kind: 'single', status: 'completed', completedOn: COMPLETED, ...published },
    ...quiet,
  })
  await payload.create({
    collection: 'notes',
    data: { title: 'Dated Note', slug: 'dated-note', kind: 'note', publishedOn: NOTE_DATE, ...published },
    ...quiet,
  })
})

afterAll(async () => {
  await stopTestPayload(payload)
})

function expectNoPeriod(value: unknown): void {
  expect(JSON.stringify(value)).not.toMatch(PERIOD_TRACE)
}

describe('ADR-0013: no dates for education, work and projects', () => {
  it('the Record lists carry no period', async () => {
    const [education, experience] = await Promise.all([listEducation(), listExperience()])
    expect(education).toHaveLength(2)
    expect(experience).toHaveLength(1)
    expectNoPeriod(education)
    expectNoPeriod(experience)
  })

  it('the Record entry pages carry no period', async () => {
    expectNoPeriod(await getRecordEntryBySlug('dated-school-a'))
    expectNoPeriod(await getRecordEntryBySlug('dated-role'))
  })

  it('the galleries, the exhibit pages and the full project reads carry no period', async () => {
    for (const gallery of [undefined, 'flagship', 'collection', 'laboratory'] as const) {
      const cards = await listProjects(gallery)
      expect(cards.length).toBeGreaterThan(0)
      expectNoPeriod(cards)
    }
    const exhibit = await getProjectBySlug('dated-flagship')
    expect(JSON.stringify(exhibit)).toContain('Dated milestone')
    expectNoPeriod(exhibit)
    expectNoPeriod(await listProjectsInFull())
  })

  it('search results carry no period', async () => {
    const results = await searchPublicRecords('Dated')
    expect(results.length).toBeGreaterThan(0)
    expectNoPeriod(results)
  })

  it('credential completion dates and note publication dates are still public', async () => {
    const credentials = await listCredentialsGrouped()
    expect(credentials.standalone.map((credential) => credential.completedOn)).toEqual([COMPLETED])
    const notes = await listNotes()
    expect(notes.map((note) => note.publishedOn)).toEqual([NOTE_DATE])
  })
})

describe("the owner's order", () => {
  it('orders education by `order`, not by title or date', async () => {
    expect((await listEducation()).map((entry) => entry.title)).toEqual(['Dated School B', 'Dated School A'])
  })

  it('orders each gallery by `order`', async () => {
    expect((await listProjects('collection')).map((project) => project.title)).toEqual(['Dated Cabinet Z', 'Dated Cabinet A'])
  })

  it('reads the new education status "attended"', async () => {
    expect((await listEducation()).every((entry) => entry.status === 'attended')).toBe(true)
  })
})
