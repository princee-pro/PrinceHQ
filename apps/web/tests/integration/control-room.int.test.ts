import { randomBytes } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import type { Payload, TypedUser } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { listBackups, readCopy } from '@/admin/backups'
import { readControlIndex } from '@/admin/control-index'
import { publishFromQueue } from '@/admin/review'
import { readHealth } from '@/admin/site-health'
import { readWaiting } from '@/admin/waiting'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// ADR-0025: what the Control Room's own pages read, against a real database.

let payload: Payload
let user: TypedUser
let headers: Headers
let live: number
let kept: number

const project = (title: string, fields: Record<string, unknown> = {}) => ({ title, slug: title.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-'), gallery: 'collection' as const, tier: 'standard' as const, summary: 'A synthetic project.', verification: 'unverified' as const, ...fields })

beforeAll(async () => {
  payload = await startTestPayload()
  const credentials = { email: 'control-room@example.invalid', password: randomBytes(18).toString('base64url') }
  await payload.create({ collection: 'users', data: credentials })
  const session = await payload.login({ collection: 'users', data: credentials })
  user = session.user as TypedUser
  headers = new Headers({ Authorization: `JWT ${session.token}` })

  live = (await payload.create({ collection: 'projects', data: { ...project('On the site'), visibility: 'public', _status: 'published' }, ...quiet })).id
  await payload.create({ collection: 'rooms', data: { title: 'A page inside', slug: 'inside', project: live, lede: 'x', visibility: 'public', verification: 'unverified', _status: 'published' }, ...quiet })
  await payload.update({ collection: 'projects', id: live, draft: true, data: { summary: 'A better sentence.', _status: 'draft' }, ...quiet })
  kept = (await payload.create({ collection: 'projects', draft: true, data: { ...project('Kept private'), visibility: 'private', _status: 'draft' }, ...quiet })).id
  await payload.create({ collection: 'inquiries', data: { name: 'A visitor', email: 'visitor@example.invalid', inquiryType: 'other', message: 'Hello.' } })
})
afterAll(() => stopTestPayload(payload))

describe('the Control Room against a database', () => {
  it('indexes every record with its state, its owner and its address, and what is unread', async () => {
    const index = await readControlIndex(payload, user)
    const find = (title: string) => index.records.find((record) => record.title === title)
    expect(find('On the site')).toMatchObject({ state: 'changed', visible: true, kept: false, page: '/projects/on-the-site' })
    expect(find('Kept private')).toMatchObject({ state: 'draft', visible: false, kept: true, page: null })
    expect(find('A page inside')).toMatchObject({ under: 'On the site', page: '/projects/on-the-site/inside' })
    expect(index.unread).toBe(1)
    expect(index.settings.map(({ global }) => global)).toContain('contact')
    // Names and states: never a text, a note or an address of a visitor.
    expect(JSON.stringify(index)).not.toMatch(/better sentence|visitor@example/)
  })

  it('says what a waiting change would do', async () => {
    const waiting = await readWaiting(payload, user)
    expect(waiting.find(({ anchor }) => anchor === `projects:${live}`)).toMatchObject({ state: 'changed', kept: false, changes: [{ label: 'In two sentences', before: 'A synthetic project.', after: 'A better sentence.' }], ways: [{ mode: 'publish' }] })
    expect(waiting.find(({ anchor }) => anchor === `projects:${kept}`)).toMatchObject({ state: 'draft', kept: true, ways: [{ mode: 'publish-private' }, { mode: 'publish-public', confirm: true }] })
  })

  it('finishes a private draft without showing it', async () => {
    const outcome = await publishFromQueue(payload, { headers, keys: [`c:projects:${kept}`], mode: 'publish-private' })
    expect(outcome).toMatchObject({ ok: true, failed: [] })
    expect(await payload.findByID({ collection: 'projects', id: kept, overrideAccess: true })).toMatchObject({ _status: 'published', visibility: 'private' })
  })

  it('takes a page off the site when the owner says so', async () => {
    const { id } = await payload.create({ collection: 'projects', data: { ...project('Leaves the site'), visibility: 'public', _status: 'published' }, ...quiet })
    await payload.update({ collection: 'projects', id, draft: true, data: { visibility: 'private', _status: 'draft' }, ...quiet })
    await publishFromQueue(payload, { headers, keys: [`c:projects:${id}`], mode: 'publish-private' })
    const visitor = await payload.find({ collection: 'projects', where: { id: { equals: id } }, overrideAccess: false })
    expect(visitor.docs).toEqual([])
  })

  it('checks the site and finds nothing broken in it', async () => {
    const { findings } = await readHealth(payload, user)
    expect(findings.filter(({ level }) => level === 'broken')).toEqual([])
  })

  it('copies everything he wrote: drafts and published versions, no account, no message unless asked', async () => {
    const copy = JSON.stringify(await readCopy(payload, user, false))
    expect(copy).toContain('A better sentence.')
    expect(copy).toContain('A synthetic project.')
    expect(copy).not.toMatch(/control-room@example|visitor@example|hash|salt/)
    expect(JSON.stringify(await readCopy(payload, user, true))).toContain('visitor@example.invalid')
  })

  it('lists the copies of this machine, newest first, and says when no folder is set', async () => {
    const folder = await mkdtemp(path.join(tmpdir(), 'phq-'))
    await writeFile(path.join(folder, 'backup.json'), '{}')
    expect(await listBackups(folder)).toMatchObject([{ name: 'backup.json', bytes: 2, whole: false }])
    // A whole backup is a folder with its list; one that did not finish is not offered.
    await mkdir(path.join(folder, 'full-one'))
    await mkdir(path.join(folder, 'full-unfinished'))
    await writeFile(path.join(folder, 'full-one', 'database.json'), '{"a":1}')
    await writeFile(path.join(folder, 'full-one', 'list.json'), JSON.stringify({ takenAt: '2020-01-01T00:00:00.000Z', files: { 'database.json': 'x' } }))
    expect(await listBackups(folder)).toMatchObject([{ name: 'backup.json' }, { name: 'full-one', bytes: 7, whole: true }])
    expect(await listBackups(path.join(folder, 'gone'))).toEqual([])
    expect(await listBackups('')).toBeNull()
    await rm(folder, { recursive: true })
  })
})
