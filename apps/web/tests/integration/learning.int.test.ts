import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getLearning, listEducation, relatedSkills } from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// S3: the education and skills pages read only published, public records, and
// a private skill, course or project is never named by a public one.

const LIVE = { _status: 'published', visibility: 'public', verification: 'unverified' } as const
let payload: Payload

beforeAll(async () => {
  payload = await startTestPayload()
  const create = (collection: string, data: Record<string, unknown>) =>
    payload.create({ collection: collection as 'skills', data: data as never, ...quiet }) as unknown as Promise<{ id: number }>
  const open = await create('skills', { name: 'Open skill', slug: 'open-skill', discipline: 'software-engineering', kind: 'skill', ...LIVE })
  const other = await create('skills', { name: 'Other skill', slug: 'other-skill', discipline: 'software-engineering', kind: 'skill', ...LIVE })
  const secret = await create('skills', { name: 'Secret skill', slug: 'secret-skill', discipline: 'software-engineering', kind: 'skill', ...LIVE, visibility: 'private' })
  await create('education', {
    title: 'School', slug: 'school', status: 'in-progress', ...LIVE,
    modules: [{ name: 'Open subject', topics: [{ topic: 'A topic' }], skills: [open.id, other.id, secret.id] }, { name: 'Listed subject' }],
  })
  await create('education', { title: 'Hidden school', slug: 'hidden-school', status: 'graduated', ...LIVE, visibility: 'private', modules: [{ name: 'Hidden subject', skills: [open.id] }] })
  await create('credentials', { title: 'Draft course', slug: 'draft-course', kind: 'single', status: 'completed', skills: [open.id], ...LIVE, _status: 'draft' })
  await create('projects', { title: 'Hidden project', slug: 'hidden-project', gallery: 'collection', tier: 'standard', status: 'concept', skills: [open.id], ...LIVE, visibility: 'private' })
})

afterAll(() => stopTestPayload(payload))

describe('education and skills', () => {
  it('gives a page only to a subject with something to read', async () => {
    const [school, ...rest] = await listEducation()
    expect(rest).toEqual([])
    expect(school.modules.map((module) => [module.name, module.slug])).toEqual([['Open subject', 'open-subject'], ['Listed subject', null]])
  })

  it('names no private or unpublished record', async () => {
    const learning = await getLearning()
    expect(JSON.stringify(learning)).not.toMatch(/secret|hidden|draft/i)
    const evidence = learning.skills.find(({ skill }) => skill.slug === 'open-skill')
    expect(evidence?.learnedIn.map((source) => source.title)).toEqual(['Open subject'])
    expect(evidence?.usedIn).toEqual([])
    expect(relatedSkills(learning, 'open-skill').map((skill) => skill.slug)).toEqual(['other-skill'])
  })
})
