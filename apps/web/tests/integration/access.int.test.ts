import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getProjectBySlug, listCredentialsGrouped, listFlagshipProjects, listProjectSlugs } from '@/server/public-data'

import type { Credential, Project } from '@/payload-types'

import { anonymousRest, visitorRead, quiet, startTestPayload, stopTestPayload } from './helpers'

// P1-01 task L, integration cases 1, 2 and 3 (ADR-0008 R2, R9).
// Markers make leaks easy to spot in serialized output.
const SOURCE_MARKER = 'SECRET-SOURCE-MARKER'
const NOTE_MARKER = 'SECRET-NOTE-MARKER'
const HIDDEN_ID = 'HIDDEN-ID-MARKER'
const SHOWN_ID = 'SHOWN-ID-MARKER'

let payload: Payload
const ids: Record<string, number> = {}

beforeAll(async () => {
  payload = await startTestPayload()
  const published = { _status: 'published', verification: 'unverified' } as const

  const org = await payload.create({
    collection: 'organizations',
    data: { name: 'Test Org Public', visibility: 'public', ...published },
    ...quiet,
  })
  const publicSkill = await payload.create({
    collection: 'skills',
    data: { name: 'Test Skill Public', slug: 'test-skill-public', discipline: 'research', visibility: 'public', ...published },
    ...quiet,
  })
  const privateSkill = await payload.create({
    collection: 'skills',
    data: { name: 'Test Skill Private', slug: 'test-skill-private', discipline: 'research', visibility: 'private', ...published },
    ...quiet,
  })
  const image = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#7b93ff' } }).png().toBuffer()
  const privateCover = await payload.create({
    collection: 'media',
    data: { alt: 'Test private cover', visibility: 'private' },
    file: { data: image, mimetype: 'image/png', name: 'test-private-cover.png', size: image.length },
    ...quiet,
  })
  ids.privateCover = privateCover.id

  const project = (slug: string, extra: Pick<Project, 'visibility'> & Partial<Project>) => ({
    title: `Test ${slug}`,
    slug,
    tier: 'flagship' as const,
    gallery: 'flagship' as const,
    status: 'prototype' as const,
    verification: 'unverified' as const,
    ...extra,
  })
  const publicProject = await payload.create({
    collection: 'projects',
    data: project('test-public', {
      visibility: 'public',
      skills: [publicSkill.id, privateSkill.id],
      organizations: [org.id],
      cover: privateCover.id,
      sources: SOURCE_MARKER,
      internalNotes: NOTE_MARKER,
      ...published,
    }),
    ...quiet,
  })
  ids.publicProject = publicProject.id
  const privateProject = await payload.create({
    collection: 'projects',
    data: project('test-private', { visibility: 'private', ...published }),
    ...quiet,
  })
  ids.privateProject = privateProject.id
  const draftProject = await payload.create({
    collection: 'projects',
    data: project('test-draft', { visibility: 'public', _status: 'draft' }),
    draft: true,
    ...quiet,
  })
  ids.draftProject = draftProject.id

  const credential = (title: string, extra: Pick<Credential, 'kind' | 'visibility'> & Partial<Credential>) =>
    payload.create({ collection: 'credentials', data: { title, status: 'completed' as const, verification: 'unverified' as const, ...extra }, ...quiet })
  const publicProgram = await credential('Test Program Public', { kind: 'program', visibility: 'public', ...published })
  const privateProgram = await credential('Test Program Private', { kind: 'program', visibility: 'private', ...published })
  await credential('Test Course Under Public', {
    kind: 'course',
    parent: publicProgram.id,
    issuer: org.id,
    credentialId: HIDDEN_ID,
    publishCredentialId: false,
    visibility: 'public',
    ...published,
  })
  await credential('Test Course Under Private', { kind: 'course', parent: privateProgram.id, visibility: 'public', ...published })
  await credential('Test Course Private', { kind: 'course', parent: publicProgram.id, visibility: 'private', ...published })
  await credential('Test Single Shown Id', {
    kind: 'single',
    credentialId: SHOWN_ID,
    publishCredentialId: true,
    visibility: 'public',
    ...published,
  })
})

afterAll(async () => {
  // Deleting the media document also deletes its file from apps/web/media/.
  if (payload && ids.privateCover) await payload.delete({ collection: 'media', id: ids.privateCover, ...quiet })
  await stopTestPayload(payload)
})

type RestList = { docs: Array<{ slug?: string; title?: string }> }

describe('Payload’s own API answers only the owner (ADR-0030)', () => {
  it('refuses every anonymous question over HTTP, about public records too', async () => {
    const paths = [...payload.config.collections.filter(({ slug }) => !slug.startsWith('payload-')).map(({ slug }) => `/${slug}`), ...payload.config.globals.map(({ slug }) => `/globals/${slug}`), `/projects/${ids.publicProject}`, `/projects/versions`, '/media?where[visibility][equals]=public']
    for (const path of paths) {
      const { status, body } = await anonymousRest(path)
      expect([path, status >= 400]).toEqual([path, true])
      expect([path, /test-public|Test Skill/.test(JSON.stringify(body))]).toEqual([path, false])
    }
  })
})

describe('case 1: anonymous access shows only published and public records', () => {
  it('a visitor’s read, list: only the public published project', async () => {
    const { status, body } = await visitorRead('/projects?depth=0&limit=100')
    expect(status).toBe(200)
    expect((body as RestList).docs.map((doc) => doc.slug).sort()).toEqual(['test-public'])
  })

  it('a visitor’s read, list with draft=true: still no draft and no private project', async () => {
    const { body } = await visitorRead('/projects?depth=0&limit=100&draft=true')
    expect((body as RestList).docs.map((doc) => doc.slug).sort()).toEqual(['test-public'])
  })

  it('a visitor’s read, by ID: the private and the draft project are not found', async () => {
    for (const id of [ids.privateProject, ids.draftProject]) {
      const { status, body } = await visitorRead(`/projects/${id}?depth=0`)
      expect(status).not.toBe(200)
      expect(JSON.stringify(body)).not.toContain('test-private')
      expect(JSON.stringify(body)).not.toContain('test-draft')
    }
    expect((await visitorRead(`/projects/${ids.publicProject}?depth=0`)).status).toBe(200)
  })

  it('public-data module: only the public published project', async () => {
    expect((await listFlagshipProjects()).map((project) => project.slug)).toEqual(['test-public'])
    expect(await listProjectSlugs()).toEqual(['test-public'])
    expect(await getProjectBySlug('test-private')).toBeNull()
    expect(await getProjectBySlug('test-draft')).toBeNull()
    expect(await getProjectBySlug('test-public')).not.toBeNull()
  })
})

describe('case 2: private relations and private fields never reach public output', () => {
  it('public-data: the private skill, the private cover and the internal fields are absent', async () => {
    const project = await getProjectBySlug('test-public')
    const json = JSON.stringify(project)
    expect(project?.skills.map((skill) => skill.name)).toEqual(['Test Skill Public'])
    expect(project?.organizations.map((organization) => organization.name)).toEqual(['Test Org Public'])
    expect(project?.cover).toBeNull()
    for (const leak of ['Test Skill Private', 'Test private cover', SOURCE_MARKER, NOTE_MARKER, 'sources', 'internalNotes']) {
      expect(json).not.toContain(leak)
    }
  })

  it('a visitor’s read, (anonymous, depth 1): no private skill, no private cover, no internal fields', async () => {
    const { status, body } = await visitorRead(`/projects/${ids.publicProject}?depth=1`)
    const json = JSON.stringify(body)
    expect(status).toBe(200)
    expect(json).toContain('Test Skill Public')
    for (const leak of ['Test Skill Private', 'Test private cover', SOURCE_MARKER, NOTE_MARKER]) {
      expect(json).not.toContain(leak)
    }
    expect(body).not.toHaveProperty('sources')
    expect(body).not.toHaveProperty('internalNotes')
  })

  it('public-data: credentials grouped, private program never named, unpublished credential IDs hidden', async () => {
    const { programs, standalone } = await listCredentialsGrouped()
    const json = JSON.stringify({ programs, standalone })
    expect(programs.map((program) => program.title)).toEqual(['Test Program Public'])
    expect(programs[0]?.courses.map((course) => course.title)).toEqual(['Test Course Under Public'])
    expect(standalone.map((item) => item.title).sort()).toEqual(['Test Course Under Private', 'Test Single Shown Id'])
    expect(json).not.toContain('Test Program Private')
    expect(json).not.toContain('Test Course Private')
    expect(json).not.toContain(HIDDEN_ID)
    expect(json).toContain(SHOWN_ID)
  })

  it('a visitor’s read, (anonymous, depth 1): credentialId only where published, private records absent', async () => {
    const { body } = await visitorRead('/credentials?depth=1&limit=100')
    const json = JSON.stringify(body)
    expect(json).not.toContain(HIDDEN_ID)
    expect(json).toContain(SHOWN_ID)
    expect(json).not.toContain('Test Program Private')
    expect(json).not.toContain('Test Course Private')
  })
})

describe('case 3: the Local API with its default overrideAccess returns private records', () => {
  it('this is why every public read goes through the public-data module', async () => {
    const result = await payload.find({ collection: 'projects', depth: 0, limit: 100, draft: true })
    const slugs = result.docs.map((doc) => doc.slug).sort()
    expect(slugs).toEqual(['test-draft', 'test-private', 'test-public'])
    const publicDoc = result.docs.find((doc) => doc.slug === 'test-public')
    expect(publicDoc?.sources).toBe(SOURCE_MARKER)
    expect(publicDoc?.internalNotes).toBe(NOTE_MARKER)
  })
})
