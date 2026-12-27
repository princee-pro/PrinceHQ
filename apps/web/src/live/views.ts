// What the live site can see of the database (ADR-0033). Its login has no
// right on any table. It gets views, in a schema of their own, that hold what
// a page may show: published, public records and what belongs to them, without
// the columns that are the owner's. A mistake in a page, or a stolen password
// of the live site, reaches nothing else and can change nothing.
//
// Pure functions: the script reads the catalogue and runs what they return.

export const LIVE_ROLE = 'phq_live'
export const LIVE_SCHEMA = 'live'
/** The bytes of the files a visitor can get. A table of ours, beside the views. */
export const STORED_FILES = 'stored_files'

export type Table = { name: string; columns: string[]; /** The table this one belongs to, by a key that is deleted with it. */ parent: { table: string; column: string } | null }

/** Never there: logins, sessions, Payload's own notes, his templates, and every draft and earlier version. */
const PRIVATE = /^(?:templates|operations|chronicle|users(?:_.*)?|payload_.*|_.*_v(?:_.*)?)$/
/** A picture is public or not; it has no draft. */
const WITHOUT_DRAFTS = new Set(['media'])

/** Columns nobody but the owner sees, in every table. */
const WITHHELD = new Set(['internal_notes', 'sources', 'verification'])
/** Columns of one table that are withheld, or shown under a condition: the switch the owner sets. */
const COLUMNS: Record<string, Record<string, string | null>> = {
  projects: { start_date: null, end_date: null, period_precision: null },
  credentials: { credential_id: 'c.publish_credential_id' },
  experience: { organization_id: 'c.organization_confidential IS NOT TRUE' },
  contact: { public_email: 'c.show_email', whatsapp_number: 'c.show_whatsapp', booking_url: 'c.show_booking' },
  files: { note: null },
}

const quoted = (name: string): string => {
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) throw new Error(`Not a name this script writes: ${name}`)
  return `"${name}"`
}
/** Where the tables are, and where the views go. The tests use names of their own. */
export type Names = { schema: string; live: string }
const NAMES: Names = { schema: 'public', live: LIVE_SCHEMA }
type In = (name: string) => string
/** Where a row is read: the view of a table, or the table itself. */
type Places = { live: In; table: In }

/** What a row has to be to be in the view, or null for a table that is not there at all. */
function condition(table: Table, known: ReadonlyMap<string, Table>, places: Places): string | null {
  const { live, table: from } = places
  const { name, columns, parent } = table
  const has = (column: string) => columns.includes(column)
  if (PRIVATE.test(name)) return null
  // A visitor's message goes in. Payload reads back the row it wrote, so that row is there for a moment.
  if (name === 'inquiries') return `c.created_at > now() - interval '15 seconds'`
  // Only the file a published, public download offers after its three checks.
  if (name === 'files') return `EXISTS (SELECT 1 FROM ${live('materials')} m WHERE m.file_id = c.id AND m.offer_download AND m.checked_privacy AND m.checked_licence AND m.checked_publication AND m.checked_sha256 = c.sha256)`
  if (has('visibility') && (has('_status') || WITHOUT_DRAFTS.has(name))) {
    // A page below another is there only while that one is (ADR-0035). A view cannot ask itself, so it asks the table.
    const above = name === 'pages' ? [`(c.parent_id IS NULL OR EXISTS (SELECT 1 FROM ${from(name)} p WHERE p.id = c.parent_id AND p.visibility = 'public' AND p._status = 'published'))`] : []
    return [...above, `c.visibility = 'public'`, ...(has('_status') ? [`c._status = 'published'`] : []), ...(name === 'rooms' ? [`EXISTS (SELECT 1 FROM ${live('projects')} p WHERE p.id = c.project_id)`] : [])].join(' AND ')
  }
  if (parent) {
    const above = known.get(parent.table)
    // The rows of a record follow the record.
    return above && condition(above, known, places) !== null && above.name !== 'inquiries' ? `EXISTS (SELECT 1 FROM ${live(parent.table)} p WHERE p.id = c.${quoted(parent.column)})` : null
  }
  if (has('_status')) return `c._status = 'published'`
  throw new Error(`The table "${name}" has no rule for the live site. Decide in src/live/views.ts whether a page may read it.`)
}

/** What a view stands on: its parent, and what its condition asks. */
const standsOn = ({ name, parent }: Table): string[] => [...(name === 'files' ? ['materials'] : []), ...(name === 'rooms' ? ['projects'] : []), ...(parent && parent.table !== name ? [parent.table] : [])]

export type View = { name: string; sql: string }

/**
 * One view per table a page reads, each after the ones it stands on. Throws on
 * a table it cannot place, so a new kind of record is a decision and never an
 * accident.
 */
export function liveViews(tables: Table[], names: Names = NAMES): View[] {
  const live: In = (name) => `${quoted(names.live)}.${quoted(name)}`
  const places: Places = { live, table: (name) => `${quoted(names.schema)}.${quoted(name)}` }
  const known = new Map(tables.map((table) => [table.name, table]))
  const done = new Map<string, View | null>()
  const add = (table: Table) => {
    if (done.has(table.name)) return
    // A record that names its own kind as a parent (a course and its programme) has visibility of its own.
    const own = table.columns.includes('visibility')
    done.set(table.name, null)
    const where = condition(own ? { ...table, parent: null } : table, known, places)
    if (where === null) return
    for (const below of standsOn(own ? { ...table, parent: null } : table)) {
      const other = known.get(below)
      if (other) add(other)
    }
    const columns = table.columns.map((column) => {
      const name = quoted(column)
      if (WITHHELD.has(column)) return `CASE WHEN false THEN c.${name} END AS ${name}`
      const rule = COLUMNS[table.name]?.[column]
      return rule === undefined ? `c.${name}` : `CASE WHEN ${rule ?? 'false'} THEN c.${name} END AS ${name}`
    })
    done.delete(table.name)
    done.set(table.name, { name: table.name, sql: `CREATE VIEW ${live(table.name)} WITH (security_barrier = true) AS SELECT ${columns.join(', ')} FROM ${quoted(names.schema)}.${quoted(table.name)} c WHERE ${where}` })
  }
  for (const table of [...tables].sort((a, b) => a.name.localeCompare(b.name))) add(table)
  return [...done.values()].filter((view): view is View => view !== null)
}

/** Everything the script runs, in one transaction: the live site sees the old views or the new ones, never none. */
export function liveSetup(tables: Table[], names: Names = NAMES): string[] {
  const role = quoted(LIVE_ROLE)
  const [from, to] = [quoted(names.schema), quoted(names.live)]
  const live: In = (name) => `${to}.${quoted(name)}`
  const views = liveViews(tables, names)
  return [
    `CREATE SCHEMA IF NOT EXISTS ${to}`,
    `CREATE TABLE IF NOT EXISTS ${live(STORED_FILES)} (folder text NOT NULL, name text NOT NULL, sha256 text NOT NULL, bytes bytea NOT NULL, kept_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (folder, name))`,
    // From nothing: every view of an earlier run, and every right it gave.
    `DO $$ DECLARE v record; BEGIN FOR v IN SELECT viewname FROM pg_views WHERE schemaname = '${names.live}' LOOP EXECUTE format('DROP VIEW IF EXISTS %I.%I CASCADE', '${names.live}', v.viewname); END LOOP; END $$`,
    `REVOKE ALL ON ALL TABLES IN SCHEMA ${from}, ${to} FROM ${role}`,
    `REVOKE ALL ON ALL SEQUENCES IN SCHEMA ${from}, ${to} FROM ${role}`,
    `REVOKE CREATE ON SCHEMA ${from} FROM ${role}`,
    ...views.map(({ sql }) => sql),
    // Using the other schema gives its types, not one row of its tables.
    `GRANT USAGE ON SCHEMA ${from}, ${to} TO ${role}`,
    `GRANT SELECT ON ALL TABLES IN SCHEMA ${to} TO ${role}`,
    ...(views.some(({ name }) => name === 'inquiries') ? [`GRANT INSERT ON ${live('inquiries')} TO ${role}`, `GRANT USAGE ON SEQUENCE ${from}."inquiries_id_seq" TO ${role}`] : []),
    `ALTER ROLE ${role} SET search_path = ${to}, ${from}`,
    // It answers short questions. A long one is a mistake or an attack.
    `ALTER ROLE ${role} SET statement_timeout = '15s'`,
  ]
}

/** The catalogue, as `Table` rows: columns, and the one parent a row is deleted with. */
export const CATALOGUE = `
SELECT t.relname AS name,
       array_agg(a.attname::text ORDER BY a.attnum) AS columns,
       (SELECT json_build_object('table', f.relname, 'column', k.attname)
          FROM pg_constraint c
          JOIN pg_class f ON f.oid = c.confrelid
          JOIN pg_attribute k ON k.attrelid = c.conrelid AND k.attnum = c.conkey[1]
         WHERE c.conrelid = t.oid AND c.contype = 'f' AND c.confdeltype = 'c' AND k.attname IN ('_parent_id', 'parent_id')
         LIMIT 1) AS parent
  FROM pg_class t
  JOIN pg_namespace n ON n.oid = t.relnamespace
  JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum > 0 AND NOT a.attisdropped
 WHERE t.relkind = 'r' AND n.nspname = $1
 GROUP BY t.oid, t.relname`
