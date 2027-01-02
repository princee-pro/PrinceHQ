import type pg from 'pg'

// A whole database as one readable file, and back (docs/operations/recovery.md).
// Made for this one: a few megabytes, every type of which PostgreSQL can write
// as JSON and read again. No tool outside this repository is needed, so it
// works on the owner's laptop as it is.

export type DatabaseCopy = { format: 1; takenAt: string; migrations: string[]; tables: Record<string, Record<string, unknown>[]> }
type Client = Pick<pg.Client, 'query'>

const quoted = (name: string): string => `"${name.replaceAll('"', '""')}"`

/** Every row of a table holds all its columns, also the empty ones. */
const columnsOf = (rows: readonly Record<string, unknown>[]): string[] => Object.keys(rows[0] ?? {})

const tablesOf = async (client: Client, schema: string): Promise<string[]> =>
  (await client.query(`SELECT c.relname AS name FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relkind = 'r' AND n.nspname = $1 ORDER BY 1`, [schema])).rows.map((row: { name: string }) => row.name)

/**
 * Everything at one moment: a change made meanwhile is either wholly in it or not at
 * all. The order of rows and columns is always the same, so that two copies can be compared.
 */
export async function copyDatabase(client: Client, schema = 'public', now = new Date()): Promise<DatabaseCopy> {
  await client.query('BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY')
  try {
    const tables: DatabaseCopy['tables'] = {}
    for (const name of await tablesOf(client, schema)) {
      const { rows } = await client.query(`SELECT coalesce(json_agg(own ORDER BY own::text), '[]'::json) AS rows FROM (SELECT to_jsonb(r) AS own FROM ${quoted(schema)}.${quoted(name)} r) t`)
      tables[name] = rows[0].rows
    }
    const migrations = (tables.payload_migrations ?? []).filter((row) => Number(row.batch) >= 0).map((row) => String(row.name))
    return { format: 1, takenAt: now.toISOString(), migrations, tables }
  } finally {
    await client.query('ROLLBACK')
  }
}

export class RestoreRefusedError extends Error {}

/**
 * Puts a copy into a database that has the same tables and nothing in them.
 * One transaction: it is all there or nothing is. The links between tables
 * are taken off and put back, which also proves that every one of them fits.
 *
 * The database may be made by a later version of the code. A column the copy
 * does not know gets its own default, and the migrations that made it stay
 * noted, so that they are not run a second time.
 */
export async function restoreDatabase(client: Client, copy: DatabaseCopy, schema = 'public'): Promise<{ tables: number; rows: number }> {
  if (copy.format !== 1) throw new RestoreRefusedError('This file is not a copy this script knows.')
  const names = await tablesOf(client, schema)
  const at = (name: string) => `${quoted(schema)}.${quoted(name)}`
  const missing = Object.entries(copy.tables).filter(([name, rows]) => rows.length > 0 && !names.includes(name)).map(([name]) => name)
  if (missing.length > 0) throw new RestoreRefusedError(`The new database has no table for: ${missing.join(', ')}. Use the version of the code the copy was made with.`)
  // The notes of the migrations are there from making the tables; they are replaced below.
  const asked = names.filter((name) => name !== 'payload_migrations')
  const filled = asked.length === 0 ? [] : (await client.query(asked.map((name, place) => `SELECT ${place} AS place WHERE EXISTS (SELECT 1 FROM ${at(name)})`).join(' UNION ALL ') + ' ORDER BY place LIMIT 1')).rows as { place: number }[]
  if (filled[0]) throw new RestoreRefusedError(`The table ${asked[filled[0].place]} is not empty. A copy goes only into a new, empty database.`)
  await client.query('BEGIN')
  try {
    const links = (await client.query(`SELECT c.conname AS name, r.relname AS of, pg_get_constraintdef(c.oid) AS says FROM pg_constraint c JOIN pg_class r ON r.oid = c.conrelid JOIN pg_namespace n ON n.oid = r.relnamespace WHERE c.contype = 'f' AND n.nspname = $1`, [schema])).rows as { name: string; of: string; says: string }[]
    // Sent together: one by one, hundreds of links take minutes over the internet.
    const together = async (statements: string[]) => { for (let from = 0; from < statements.length; from += 100) await client.query(statements.slice(from, from + 100).join(';\n')) }
    await together(links.map(({ name, of }) => `ALTER TABLE ${at(of)} DROP CONSTRAINT ${quoted(name)}`))
    const known = new Set((copy.tables.payload_migrations ?? []).map((row) => row.name))
    const later = ((await client.query(`SELECT name, batch, created_at, updated_at FROM ${at('payload_migrations')} ORDER BY id`)).rows as { name: string; batch: string; created_at: Date; updated_at: Date }[]).filter(({ name }) => !known.has(name))
    await client.query(`DELETE FROM ${at('payload_migrations')}`)
    let rows = 0
    for (const [name, own] of Object.entries(copy.tables)) {
      if (own.length === 0) continue
      const columns = columnsOf(own).map(quoted).join(', ')
      await client.query(`INSERT INTO ${at(name)} (${columns}) SELECT ${columns} FROM json_populate_recordset(NULL::${at(name)}, $1::json)`, [JSON.stringify(own)])
      rows += own.length
    }
    // The next record gets the next number, not one that is taken.
    const counters = (await client.query(`SELECT t.relname AS of, a.attname AS field, s.relname AS name FROM pg_class s JOIN pg_depend d ON d.objid = s.oid AND d.deptype IN ('a', 'i') JOIN pg_class t ON t.oid = d.refobjid JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = d.refobjsubid JOIN pg_namespace n ON n.oid = s.relnamespace WHERE s.relkind = 'S' AND n.nspname = $1`, [schema])).rows as { of: string; field: string; name: string }[]
    await together(counters.map(({ of, field, name }) => `SELECT setval('${at(name)}', coalesce((SELECT max(${quoted(field)}) FROM ${at(of)}), 1), (SELECT count(*) > 0 FROM ${at(of)}))`))
    for (const { name, batch, created_at, updated_at } of later) await client.query(`INSERT INTO ${at('payload_migrations')} (name, batch, created_at, updated_at) VALUES ($1, $2, $3, $4)`, [name, batch, created_at, updated_at])
    await together(links.map(({ name, of, says }) => `ALTER TABLE ${at(of)} ADD CONSTRAINT ${quoted(name)} ${says}`))
    await client.query('COMMIT')
    return { tables: Object.values(copy.tables).filter((own) => own.length > 0).length, rows }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  }
}

/**
 * The names of the tables in which something of the copy is missing or not the
 * same in the other one. A column only the other one has comes from a later
 * version of the code, and is no difference; a row only it has is one. The
 * notes of the migrations hold moments and are left out.
 */
export function differences(copy: DatabaseCopy, other: DatabaseCopy): string[] {
  const compared = (rows: Record<string, unknown>[], columns: readonly string[]) => JSON.stringify(rows.map((row) => JSON.stringify(columns.map((column) => row[column]))).sort())
  return [...new Set([...Object.keys(copy.tables), ...Object.keys(other.tables)])].filter((name) => {
    if (name === 'payload_migrations') return false
    const [own, theirs] = [copy.tables[name] ?? [], other.tables[name] ?? []]
    const columns = columnsOf(own)
    return own.length !== theirs.length || compared(own, columns) !== compared(theirs, columns)
  })
}
