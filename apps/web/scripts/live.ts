import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { parseEnv } from 'node:util'

import pg from 'pg'

import { CATALOGUE, LIVE_ROLE, liveSetup, type Table } from '../src/live/views'

// The live site's side of the database (ADR-0033), from the owner's computer.
//
//   pnpm live prepare <settings file>   makes or renews what the live site can see, and, the
//                                       first time, its login: the file then holds everything the
//                                       hosting company needs. Safe to run again at any time.
//   pnpm live check <settings file>     signs in as the live site and looks at what it gets
//   pnpm live sync                      copies the public files, and tells the live site
//
// Never prints a password, an address of a database, or a record. Exit codes:
// 0 done, 1 failed or a check did not pass, 2 usage.

const USAGE = 'usage: pnpm live prepare <settings file> [--new-password] | check <settings file> | sync'
const say = (line: string) => console.log(line)

/** Without the parts of a message that can hold an address or a password. */
const plain = (error: unknown): string => (error instanceof Error ? error.message : 'unknown').replace(/postgres(?:ql)?:\/\/\S+/g, '(address)').slice(0, 300)

async function inDatabase<T>(connectionString: string, work: (client: pg.Client) => Promise<T>): Promise<T> {
  const client = new pg.Client({ connectionString })
  await client.connect()
  try {
    return await work(client)
  } finally {
    await client.end()
  }
}

/** The same database as the site's pooled address, with the live site's own login. */
function liveAddress(password: string): string {
  const url = new URL(process.env.DATABASE_URL ?? '')
  url.username = LIVE_ROLE
  url.password = password
  return url.toString()
}

async function prepare(file: string, renew: boolean): Promise<number> {
  const before = existsSync(file) ? parseEnv(readFileSync(file, 'utf8')) : {}
  let password: string | null = null
  await inDatabase(process.env.DATABASE_URL_UNPOOLED ?? '', async (client) => {
    const tables = (await client.query(CATALOGUE, ['public'])).rows as Table[]
    const known = (await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [LIVE_ROLE])).rowCount === 1
    await client.query('BEGIN')
    try {
      if (!known || renew || !before.DATABASE_URL) {
        // Letters, digits, - and _ only, so it needs no quoting anywhere.
        password = randomBytes(33).toString('base64url')
        await client.query(`${known ? 'ALTER' : 'CREATE'} ROLE "${LIVE_ROLE}" WITH LOGIN PASSWORD '${password}'`)
      }
      for (const statement of liveSetup(tables)) await client.query(statement)
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    }
  })
  const values = {
    ...before,
    ...(password ? { DATABASE_URL: liveAddress(password) } : {}),
    PAYLOAD_SECRET: before.PAYLOAD_SECRET || randomBytes(48).toString('base64url'),
    LIVE_SECRET: before.LIVE_SECRET || randomBytes(48).toString('base64url'),
    LIVE_SITE: '1',
    // No address at all reaches the Control Room there.
    ADMIN_HOSTS: 'none',
    SITE_URL: before.SITE_URL ?? '',
  }
  mkdirSync(path.dirname(path.resolve(file)), { recursive: true })
  writeFileSync(file, `# The live site's settings. Private: paste them into the hosting company's settings page and nowhere else.\n${Object.entries(values).map(([name, value]) => `${name}=${value}`).join('\n')}\n`, { mode: 0o600 })
  say(password ? 'The live site has its own login, and its settings are in the file.' : 'What the live site can see is renewed. Its login is the same.')
  return check(file)
}

async function check(file: string): Promise<number> {
  const address = existsSync(file) ? parseEnv(readFileSync(file, 'utf8')).DATABASE_URL : undefined
  if (!address) {
    console.error('The settings file has no login yet. Run prepare first.')
    return 1
  }
  return inDatabase(address, async (client) => {
    let wrong = 0
    const expect = (what: string, good: boolean) => {
      say(`${good ? 'ok     ' : 'WRONG  '}${what}`)
      if (!good) wrong += 1
    }
    const refused = (sql: string) => client.query(sql).then(() => false, () => true)
    const count = async (sql: string) => Number((await client.query(sql)).rows[0].n)
    say(`It sees ${await count('SELECT count(*) AS n FROM projects')} projects, ${await count('SELECT count(*) AS n FROM rooms')} project pages, ${await count('SELECT count(*) AS n FROM credentials')} credentials and ${await count(`SELECT count(*) AS n FROM live.stored_files`)} stored files.`)
    expect('no draft and nothing private among them', (await count(`SELECT count(*) AS n FROM projects WHERE _status <> 'published' OR visibility <> 'public'`)) === 0)
    expect('no private note comes with a record', (await count('SELECT count(*) AS n FROM projects WHERE internal_notes IS NOT NULL OR sources IS NOT NULL')) === 0)
    expect('it cannot open the tables themselves', (await refused('SELECT 1 FROM public.projects LIMIT 1')) && (await refused('SELECT 1 FROM public.inquiries LIMIT 1')))
    expect('it cannot read logins or sessions', (await refused('SELECT 1 FROM users LIMIT 1')) && (await refused('SELECT 1 FROM users_sessions LIMIT 1')))
    expect('it cannot read earlier versions and drafts', await refused('SELECT 1 FROM _projects_v LIMIT 1'))
    expect('it cannot read messages', (await count(`SELECT count(*) AS n FROM inquiries WHERE created_at < now() - interval '1 minute'`)) === 0)
    expect('it cannot change or delete anything', (await refused(`UPDATE projects SET title = title WHERE false`)) && (await refused('DELETE FROM projects WHERE false')) && (await refused('DELETE FROM inquiries WHERE false')) && (await refused('CREATE TABLE public.x (a int)')))
    return wrong === 0 ? 0 : 1
  })
}

async function sync(): Promise<number> {
  const [{ default: config }, { getPayload }, { speaksToLive, tellNow }, { syncCopies }] = await Promise.all([import('@payload-config'), import('payload'), import('../src/live/tell'), import('../src/live/copies')])
  const payload = await getPayload({ config })
  try {
    if (speaksToLive()) {
      const news = await tellNow(payload)
      say(news.says)
      if (news.copies) say(`${news.copies.added.length} files copied, ${news.copies.removed.length} taken away, ${news.copies.kept} already there.`)
      return news.ok ? 0 : 1
    }
    const copies = await syncCopies(payload)
    if (!copies) {
      say('The database is not prepared for the live site. Run prepare first.')
      return 1
    }
    say(`${copies.added.length} files copied, ${copies.removed.length} taken away, ${copies.kept} already there. The site has no address yet, so nobody was told.`)
    for (const name of copies.missing) say(`Not on this computer: ${name}`)
    return copies.missing.length === 0 ? 0 : 1
  } finally {
    await payload.destroy()
  }
}

async function run(): Promise<number> {
  const [command, file, option] = process.argv.slice(2)
  const target = file ? path.resolve(process.env.INIT_CWD ?? process.cwd(), file) : null
  if (command === 'sync' && !file) return sync()
  if (command === 'check' && target) return check(target)
  if (command === 'prepare' && target && (option === undefined || option === '--new-password')) return prepare(target, option === '--new-password')
  console.error(USAGE)
  return 2
}

process.exit(
  await run().catch((error: unknown) => {
    console.error(`FAILED: ${plain(error)}`)
    return 1
  }),
)
