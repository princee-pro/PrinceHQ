import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import pg from 'pg'

import { copyDatabase, type DatabaseCopy, differences, restoreDatabase, RestoreRefusedError } from '../src/backup/tables'

// The whole site as a folder, and back (docs/operations/recovery.md).
//
//   pnpm backup take <folder>      the database, the pictures and the files, with a fingerprint of each
//   pnpm backup check <folder>     whether a backup is complete and unchanged
//   pnpm backup restore <folder>   into the EMPTY database that RESTORE_DATABASE_URL names, never into the one in use
//
// A backup holds private notes and the login of the Control Room (its password
// as a hash). Keep it where only you can open it. Exit codes: 0 done, 1 failed, 2 usage.

const USAGE = 'usage: pnpm backup take <folder> | check <folder> | restore <folder>'
const FOLDERS = ['media', 'files'] as const
type List = { takenAt: string; files: Record<string, string> }

const say = (line: string) => console.log(line)
const sha256 = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex')
const filesIn = (folder: string): string[] => (existsSync(folder) ? readdirSync(folder).filter((name) => !name.startsWith('.') && statSync(path.join(folder, name)).isFile()) : [])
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
const read = (folder: string) => ({ list: JSON.parse(readFileSync(path.join(folder, 'list.json'), 'utf8')) as List, copy: () => JSON.parse(readFileSync(path.join(folder, 'database.json'), 'utf8')) as DatabaseCopy })

async function take(folder: string): Promise<number> {
  if (existsSync(folder) && readdirSync(folder).length > 0) throw new Error('The folder is not empty. A backup is never written over another.')
  mkdirSync(folder, { recursive: true })
  const copy = await inDatabase(process.env.DATABASE_URL_UNPOOLED ?? '', (client) => copyDatabase(client))
  writeFileSync(path.join(folder, 'database.json'), JSON.stringify(copy), { flag: 'wx', mode: 0o600 })
  const list: List = { takenAt: copy.takenAt, files: { 'database.json': sha256(path.join(folder, 'database.json')) } }
  for (const name of FOLDERS) {
    if (!existsSync(name)) continue
    cpSync(name, path.join(folder, name), { recursive: true })
    for (const file of filesIn(path.join(folder, name))) list.files[`${name}/${file}`] = sha256(path.join(folder, name, file))
  }
  // Last, so a folder without it is a backup that did not finish.
  writeFileSync(path.join(folder, 'list.json'), JSON.stringify(list, null, 1), { flag: 'wx' })
  say(`Backup taken: ${Object.values(copy.tables).reduce((sum, rows) => sum + rows.length, 0)} rows in ${Object.keys(copy.tables).length} tables, and ${Object.keys(list.files).length - 1} files.`)
  return check(folder)
}

function check(folder: string): number {
  if (!existsSync(path.join(folder, 'list.json'))) {
    console.error('This is not a complete backup: its list is missing.')
    return 1
  }
  const { list } = read(folder)
  const wrong = Object.entries(list.files).filter(([name, expected]) => !existsSync(path.join(folder, name)) || sha256(path.join(folder, name)) !== expected)
  for (const [name] of wrong) say(`WRONG  ${name} is missing or changed`)
  say(wrong.length === 0 ? `The backup of ${list.takenAt} is complete and unchanged.` : 'Do not rely on this backup.')
  return wrong.length === 0 ? 0 : 1
}

async function restore(folder: string): Promise<number> {
  const target = process.env.RESTORE_DATABASE_URL
  if (!target) {
    console.error('Set RESTORE_DATABASE_URL to a new, empty database first. The database in use is never written to.')
    return 1
  }
  const place = (value: string | undefined) => {
    try {
      const url = new URL(value ?? '')
      return `${url.hostname.replace('-pooler', '')}${url.pathname}`
    } catch {
      return null
    }
  }
  if ([process.env.DATABASE_URL, process.env.DATABASE_URL_UNPOOLED].some((used) => place(used) === place(target))) {
    console.error('RESTORE_DATABASE_URL names the database in use. A backup goes into a new one.')
    return 1
  }
  if (check(folder) !== 0) return 1
  const copy = read(folder).copy()
  const { rows, tables } = await inDatabase(target, (client) => restoreDatabase(client, copy))
  const found = differences(copy, await inDatabase(target, (client) => copyDatabase(client)))
  say(`${rows} rows are back in ${tables} tables.`)
  say(found.length === 0 ? 'Read again and compared: the same, row for row.' : `WRONG  These tables differ: ${found.join(', ')}`)
  say(`The pictures and files are in the backup, in "media" and "files". Copy them to apps/web of the place that uses this database.`)
  return found.length === 0 ? 0 : 1
}

async function run(): Promise<number> {
  const [command, folder] = process.argv.slice(2)
  const target = folder ? path.resolve(process.env.INIT_CWD ?? process.cwd(), folder) : null
  if (!target) command && console.error('Name a folder.')
  else if (command === 'take') return take(target)
  else if (command === 'check') return check(target)
  else if (command === 'restore') return restore(target)
  console.error(USAGE)
  return 2
}

process.exit(
  await run().catch((error: unknown) => {
    console.error(error instanceof RestoreRefusedError ? `REFUSED: ${error.message}` : `FAILED: ${plain(error)}`)
    return 1
  }),
)
