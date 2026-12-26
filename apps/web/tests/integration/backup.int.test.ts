import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { copyDatabase, type DatabaseCopy, differences, restoreDatabase } from '@/backup/tables'

import { startTestPayload, stopTestPayload } from './helpers'

// A backup is worth what comes back from it (docs/operations/recovery.md).

const schema = process.env.PAYLOAD_DB_SCHEMA ?? ''
const quiet = { context: { disableRevalidate: true } } as const
const published = { visibility: 'public', _status: 'published' } as const
let payload: Payload
let client: pg.Client
let copy: DatabaseCopy

const empty = async () => {
  const names = (await client.query('SELECT tablename FROM pg_tables WHERE schemaname = $1', [schema])).rows.map((row) => `"${schema}"."${row.tablename}"`)
  await client.query(`TRUNCATE ${names.join(', ')} RESTART IDENTITY CASCADE`)
}

beforeAll(async () => {
  payload = await startTestPayload()
  const programme = await payload.create({ collection: 'credentials', data: { title: 'Programme', slug: 'programme', kind: 'program', status: 'completed', ...published } as never, ...quiet })
  // A record that points at its own kind, a private one, text that needs care, and an earlier version.
  await payload.create({ collection: 'credentials', data: { title: 'Kinyarwanda: “amakuru?” \\ \' " <b>', slug: 'course', kind: 'course', status: 'completed', parent: programme.id, completedOn: '2025-08-06T00:00:00.000Z', internalNotes: 'private', visibility: 'private', _status: 'published' } as never, ...quiet })
  await payload.update({ collection: 'credentials', id: programme.id, data: { title: 'Programme, again' } as never, ...quiet })
  client = new pg.Client({ connectionString: process.env.DATABASE_URL_UNPOOLED })
  await client.connect()
  copy = await copyDatabase(client, schema)
})
afterAll(async () => {
  await client?.end()
  await stopTestPayload(payload)
})

describe('a copy of the database', () => {
  it('goes only into an empty one', async () => {
    await expect(restoreDatabase(client, copy, schema)).rejects.toThrow('is not empty')
  })
  it('comes back row for row, and work goes on from there', async () => {
    await empty()
    expect(differences(copy, await copyDatabase(client, schema))).toContain('credentials')
    // As it is read from a file.
    await restoreDatabase(client, JSON.parse(JSON.stringify(copy)) as DatabaseCopy, schema)
    expect(differences(copy, await copyDatabase(client, schema))).toEqual([])
    const course = (await payload.find({ collection: 'credentials', where: { slug: { equals: 'course' } }, overrideAccess: true, depth: 1 })).docs[0]
    expect(course).toMatchObject({ title: 'Kinyarwanda: “amakuru?” \\ \' " <b>', internalNotes: 'private', parent: { title: 'Programme, again' } })
    const next = await payload.create({ collection: 'credentials', data: { title: 'After', slug: 'after', kind: 'single', status: 'completed', ...published } as never, ...quiet })
    expect(Number(next.id)).toBeGreaterThan(Number(course.id))
  })
  it('of an earlier version of the code goes into a later one: new columns get their default, and their migration stays noted', async () => {
    await empty()
    await client.query(`ALTER TABLE "${schema}".credentials ADD COLUMN added_later text NOT NULL DEFAULT 'as made'`)
    await client.query(`INSERT INTO "${schema}".payload_migrations (name, batch) VALUES ('20990101_000000_later', 7)`)
    try {
      await restoreDatabase(client, copy, schema)
      const after = await copyDatabase(client, schema)
      expect(differences(copy, after)).toEqual([])
      expect(after.tables.credentials.every((row) => row.added_later === 'as made')).toBe(true)
      expect(after.migrations).toContain('20990101_000000_later')
      // It still sees a value that changed, and a row too many.
      await client.query(`UPDATE "${schema}".credentials SET title = 'Another' WHERE slug = 'course'`)
      expect(differences(copy, await copyDatabase(client, schema))).toEqual(['credentials'])
      expect(differences({ ...copy, tables: { ...copy.tables, credentials: [] } }, after)).toEqual(['credentials'])
    } finally {
      await client.query(`ALTER TABLE "${schema}".credentials DROP COLUMN added_later`)
      await client.query(`DELETE FROM "${schema}".payload_migrations WHERE name = '20990101_000000_later'`)
    }
  })
  it('is all there or not at all: a link that fits nowhere stops the whole of it', async () => {
    await empty()
    const broken = JSON.parse(JSON.stringify(copy)) as DatabaseCopy
    for (const row of broken.tables.credentials) if (row.parent_id) row.parent_id = 999_999
    await expect(restoreDatabase(client, broken, schema)).rejects.toThrow()
    expect((await client.query(`SELECT count(*)::int AS n FROM "${schema}".credentials`)).rows[0].n).toBe(0)
  })
})
