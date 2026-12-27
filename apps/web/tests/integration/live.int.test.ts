import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { wantedCopies } from '@/live/copies'
import { CATALOGUE, LIVE_ROLE, liveSetup, type Table } from '@/live/views'

import { startTestPayload, stopTestPayload } from './helpers'

// The live site's own login, asked directly in the database (ADR-0033): what
// it can see and do does not depend on a line of the site's code.

const schema = process.env.PAYLOAD_DB_SCHEMA ?? ''
const live = `${schema}_live`
const quiet = { context: { disableRevalidate: true } } as const
let payload: Payload
let client: pg.Client

const asLive = async (sql: string): Promise<Record<string, unknown>[]> => {
  await client.query('BEGIN')
  try {
    await client.query(`SET LOCAL ROLE "${LIVE_ROLE}"`)
    await client.query(`SET LOCAL search_path = "${live}", "${schema}"`)
    return (await client.query(sql)).rows
  } finally {
    await client.query('ROLLBACK')
  }
}
const refused = (sql: string) => asLive(sql).then(() => 'allowed', (error: Error) => (/permission denied|cannot update|cannot delete/.test(error.message) ? 'refused' : error.message))

beforeAll(async () => {
  payload = await startTestPayload()
  const skill = await payload.create({ collection: 'skills', data: { name: 'Synthetic skill', slug: 'synthetic-skill', discipline: 'software-engineering', visibility: 'public', _status: 'published' } as never, ...quiet })
  const project = (slug: string, more: object) => payload.create({ collection: 'projects', data: { title: slug, slug, internalNotes: 'only for the owner', skills: [skill.id], visibility: 'public', _status: 'published', ...more } as never, ...quiet })
  const [open, closed] = [await project('open-one', { startDate: '2024-01-01' }), await project('closed-one', { visibility: 'private' })]
  await project('draft-one', { _status: 'draft' })
  for (const [slug, visibility] of [['seen', 'public'], ['unseen', 'private']]) {
    const above = await payload.create({ collection: 'pages', data: { title: slug, slug, visibility, place: 'about', _status: 'published' } as never, ...quiet })
    await payload.create({ collection: 'pages', data: { title: `Below ${slug}`, slug: `below-${slug}`, parent: above.id, visibility: 'public', _status: 'published' } as never, ...quiet })
  }
  for (const parent of [open, closed]) await payload.create({ collection: 'rooms', data: { title: `Page of ${parent.slug}`, slug: `page-of-${parent.slug}`, project: parent.id, visibility: 'public', _status: 'published' } as never, ...quiet })
  await payload.create({ collection: 'inquiries', data: { name: 'Earlier visitor', email: 'a@example.com', inquiryType: 'other', message: 'Earlier' }, overrideAccess: true })
  client = new pg.Client({ connectionString: process.env.DATABASE_URL_UNPOOLED })
  await client.connect()
  await client.query(`UPDATE "${schema}".inquiries SET created_at = now() - interval '1 hour'`)
  if ((await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [LIVE_ROLE])).rowCount === 0) await client.query(`CREATE ROLE "${LIVE_ROLE}" NOLOGIN`)
  await client.query(`GRANT "${LIVE_ROLE}" TO CURRENT_USER`)
  const tables = (await client.query(CATALOGUE, [schema])).rows as Table[]
  // The settings of the login itself stay as they are: this is a test.
  for (const statement of liveSetup(tables, { schema, live })) if (!statement.startsWith('ALTER ROLE')) await client.query(statement)
})
afterAll(async () => {
  await client?.query(`DROP SCHEMA IF EXISTS "${live}" CASCADE`)
  await client?.end()
  await stopTestPayload(payload)
})

describe('what the live site can see', () => {
  it('is what is published and public, without private notes', async () => {
    expect(await asLive('SELECT slug, internal_notes, start_date FROM projects')).toEqual([{ slug: 'open-one', internal_notes: null, start_date: null }])
  })
  it('has the rows that belong to those records, and no others', async () => {
    const rows = await asLive('SELECT count(*)::int AS n FROM projects_rels')
    const all = (await client.query(`SELECT count(*)::int AS n FROM "${schema}".projects_rels`)).rows
    expect(rows[0].n).toBe(1)
    expect(all[0].n).toBeGreaterThan(1)
  })
  it('has no page of a private project', async () => {
    expect(await asLive('SELECT slug FROM rooms')).toEqual([{ slug: 'page-of-open-one' }])
    expect(await asLive('SELECT slug FROM pages ORDER BY slug')).toEqual([{ slug: 'below-seen' }, { slug: 'seen' }])
  })
  it('has no login, no session, no earlier version, no draft and no older message', async () => {
    for (const name of ['users', 'users_sessions', 'payload_preferences', '_projects_v', 'chronicle', 'operations', 'templates']) expect(await refused(`SELECT * FROM ${name}`), name).toBe('refused')
    for (const name of ['projects', 'inquiries']) expect(await refused(`SELECT * FROM "${schema}".${name}`), name).toBe('refused')
    expect(await asLive('SELECT * FROM inquiries')).toEqual([])
  })
})

describe('what the live site can do', () => {
  it('is to leave a message, and nothing else', async () => {
    const written = await asLive(`INSERT INTO inquiries (id, name, email, inquiry_type, message) VALUES (default, 'Visitor', 'v@example.com', 'other', 'Hello') RETURNING name`)
    expect(written).toEqual([{ name: 'Visitor' }])
    for (const sql of [`UPDATE projects SET title = 'x'`, 'DELETE FROM projects', `INSERT INTO projects (title) VALUES ('x')`, `UPDATE inquiries SET name = 'x'`, 'DELETE FROM inquiries', `INSERT INTO stored_files (folder, name, sha256, bytes) VALUES ('media', 'x', 'x', '')`, `CREATE TABLE "${schema}".x (a int)`]) expect(await refused(sql), sql).toBe('refused')
  })
})

describe('the files it is given', () => {
  it('are those of public pictures only', async () => {
    const sharp = (await import('sharp')).default
    const data = await sharp({ create: { width: 40, height: 30, channels: 3, background: '#c9a46a' } }).png().toBuffer()
    const picture = (name: string, visibility: string) => payload.create({ collection: 'media', data: { alt: name, visibility } as never, file: { data, mimetype: 'image/png', name, size: data.length }, ...quiet })
    const made = [await picture('live-public.png', 'public'), await picture('live-private.png', 'private')]
    try {
      const names = (await wantedCopies(payload)).map(({ name }) => name)
      expect(names).toContain(made[0].filename)
      expect(names.some((name) => name.includes('private'))).toBe(false)
    } finally {
      for (const { id } of made) await payload.delete({ collection: 'media', id, ...quiet })
    }
  })
})
