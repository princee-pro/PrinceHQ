import pg from 'pg'
import { type CollectionSlug, getPayload, type GlobalSlug, handleEndpoints, type Payload } from 'payload'

// Integration tests run against the Neon dev branch, in a schema the run
// creates and drops (P1-01 task L). Never the demo data in "public".

function testSchema(): string {
  const schema = process.env.PAYLOAD_DB_SCHEMA
  if (!schema || !/^test_[a-z0-9_]+$/.test(schema)) {
    throw new Error('refusing to run: PAYLOAD_DB_SCHEMA is not a test_ schema')
  }
  return schema
}

async function runSql(statement: string): Promise<void> {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL_UNPOOLED })
  await client.connect()
  try {
    await client.query(statement)
  } finally {
    await client.end()
  }
}

async function loadConfig() {
  return (await import('@payload-config')).default
}

/** Creates the throwaway schema, then starts Payload, which pushes the collections into it. */
export async function startTestPayload(): Promise<Payload> {
  const schema = testSchema()
  await runSql(`CREATE SCHEMA "${schema}"`)
  return getPayload({ config: await loadConfig(), key: schema })
}

/** Closes Payload's pool and drops the throwaway schema. */
export async function stopTestPayload(payload: Payload | undefined): Promise<void> {
  const schema = testSchema()
  await payload?.destroy()
  await runSql(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`)
}

/**
 * What a page of the site may read for a visitor: the local API, without a
 * user and under every access rule. The path is written like a REST address,
 * with its filters, so that a test can ask in the most generous way.
 */
export async function visitorRead(path: string): Promise<{ status: number; body: unknown }> {
  const payload = await getPayload({ config: await loadConfig(), key: testSchema() })
  const url = new URL(`http://localhost:3000${path}`)
  const [first, second] = url.pathname.split('/').filter(Boolean)
  const query = url.searchParams
  const select = Object.fromEntries([...query.keys()].flatMap((key) => (/^select\[(\w+)\]$/.exec(key) ? [[/^select\[(\w+)\]$/.exec(key)?.[1], true]] : [])))
  const options = { overrideAccess: false, depth: Number(query.get('depth') ?? 1), draft: query.get('draft') === 'true', ...(Object.keys(select).length > 0 ? { select } : {}) }
  try {
    const body =
      first === 'globals'
        ? await payload.findGlobal({ slug: second as GlobalSlug, ...options })
        : second
          ? await payload.findByID({ collection: first as CollectionSlug, id: second, ...options })
          : await payload.find({ collection: first as CollectionSlug, limit: Number(query.get('limit') ?? 10), ...options })
    return { status: 200, body }
  } catch (error) {
    return { status: (error as { status?: number }).status ?? 500, body: { message: (error as Error).message } }
  }
}

/** An anonymous REST request through Payload's real handler (the same one /api/* uses). Every one of them is refused (ADR-0030). */
export async function anonymousRest(path: string): Promise<{ status: number; body: unknown }> {
  const response = await handleEndpoints({
    config: await loadConfig(),
    payloadInstanceCacheKey: testSchema(),
    request: new Request(`http://localhost:3000/api${path}`),
  })
  return { status: response.status, body: await response.json() }
}

/** An anonymous REST POST with a JSON body, through the same handler (P2-01: Inquiries refuse it). */
export async function anonymousRestPost(path: string, body: unknown): Promise<{ status: number; body: unknown }> {
  const response = await handleEndpoints({
    config: await loadConfig(),
    payloadInstanceCacheKey: testSchema(),
    request: new Request(`http://localhost:3000/api${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
  })
  return { status: response.status, body: await response.json() }
}

/** Skips the revalidation hooks for fixture writes. */
export const quiet = { context: { disableRevalidate: true } } as const
