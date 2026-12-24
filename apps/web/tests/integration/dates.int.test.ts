import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  getLearning,
  getProjectBySlug,
  getRecordEntryBySlug,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listNotes,
  listProjects,
  listProjectsInFull,
  searchPublicRecords,
  studiesOf,
} from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// ADR-0018 and ADR-0019: the periods of education, experience and programmes
// are public, as the months the owner stored. A project's period is not: no
// trace of it leaves the public-data module, because it is never selected.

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
    collection: 'credentials',
    data: { title: 'Dated Programme', slug: 'dated-programme', kind: 'program', status: 'completed', exhibit: true, listInEducation: true, startedOn: START, completedOn: COMPLETED, ...published },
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

describe('ADR-0018: public periods', () => {
  const shown = { start: '2019-04', end: '2020-08', precision: 'month' }

  it('education and experience carry the stored months, and nothing finer', async () => {
    const [education, experience] = await Promise.all([listEducation(), listExperience()])
    expect(education.map((entry) => entry.period)).toEqual([shown, shown])
    expect(experience.map((entry) => entry.period)).toEqual([shown])
    expect(JSON.stringify([education, experience])).not.toMatch(/startDate|endDate|T00:00/)
    expect((await getRecordEntryBySlug('dated-role'))?.period).toEqual(shown)
  })

  it('a programme with a start has a period, and is one record under Education too', async () => {
    const { programs, standalone } = await listCredentialsGrouped()
    expect(programs.map((programme) => programme.period)).toEqual([{ start: '2019-04', end: '2021-03', precision: 'month' }])
    expect(standalone.map((credential) => credential.period)).toEqual([null])
    const studies = studiesOf(await listEducation(), programs)
    expect(studies.map((study) => study.title)).toEqual(['Dated Programme', 'Dated School B', 'Dated School A'])
    expect(studies[0].href).toBe('/credentials/dated-programme')
  })
})

describe('ADR-0019: a project shows no dates', () => {
  it('the lists, the pages, the full reads and the learning data carry no period of a project', async () => {
    for (const gallery of [undefined, 'flagship', 'collection', 'laboratory'] as const) {
      const cards = await listProjects(gallery)
      expect(cards.length).toBeGreaterThan(0)
      expectNoPeriod(cards)
    }
    const project = await getProjectBySlug('dated-flagship')
    expect(JSON.stringify(project)).toContain('Dated milestone')
    expectNoPeriod(project)
    expectNoPeriod(await listProjectsInFull())
    expectNoPeriod((await getLearning()).projects)
  })

  it('a project carries no period in the search; a role shows its public dates', async () => {
    const results = (await searchPublicRecords('Dated')).results
    const projects = results.filter((result) => result.group === 'projects' || result.group === 'actions')
    expect(projects.length).toBeGreaterThan(0)
    expectNoPeriod(projects)
    expect(results.find((result) => result.group === 'experience')?.note).toBe('April 2019 to August 2020')
  })

  it('note publication dates are still public', async () => {
    expect((await listNotes()).map((note) => note.publishedOn)).toEqual([NOTE_DATE])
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
