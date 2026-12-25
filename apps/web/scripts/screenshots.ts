import { type ChildProcess, spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import { refuseNonSyntheticDatabase, SeedRefused } from '../src/seed/guard'
import { endpointId, PRODUCTION_ENDPOINT_ID } from './check-env.mjs'

// `pnpm --filter web screenshots <base-url> <folder>` (repository root).
// Screenshots of the Control Room and of public pages, through headless
// Edge and the DevTools protocol (the P2-01 method: Edge's --screenshot flag
// cannot emulate a phone width). P2-03 section 4: on the dev branch only, it
// creates a throwaway user screenshot@example.invalid through the Local API,
// with a random password held only in memory, and deletes it afterwards.
// It refuses the production endpoint and any database that fails the seed's
// synthetic-content check, so it never runs against the owner's content.
//
// The server must answer /admin on the base URL's host: start it with
// ADMIN_HOSTS including that host, for example
//   $env:PORT = 3100; $env:ADMIN_HOSTS = 'localhost:3100'; pnpm start

const EMAIL = 'screenshot@example.invalid'
const CDP_PORT = 9333
const MAX_HEIGHT = 7000
const DESKTOP = { width: 1440, height: 900, mobile: false }
const PHONE = { width: 390, height: 844, mobile: true }
type Viewport = typeof DESKTOP

const EDGE_CANDIDATES = [
  process.env.EDGE_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter((path): path is string => Boolean(path))

// ---------------------------------------------------------------------------
// A minimal DevTools-protocol client over the WebSocket built into Node.

type Message = { id?: number; method?: string; params?: Record<string, unknown>; result?: Record<string, unknown>; error?: { message: string } }

class Cdp {
  private nextId = 0
  private readonly pending = new Map<number, { resolve: (value: Record<string, unknown>) => void; reject: (error: Error) => void }>()
  private readonly waiters = new Map<string, Array<() => void>>()

  private constructor(private readonly socket: WebSocket) {
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data)) as Message
      if (message.id !== undefined) {
        const entry = this.pending.get(message.id)
        this.pending.delete(message.id)
        if (message.error) entry?.reject(new Error(message.error.message))
        else entry?.resolve(message.result ?? {})
      } else if (message.method) {
        for (const wake of this.waiters.get(message.method) ?? []) wake()
        this.waiters.delete(message.method)
      }
    })
  }

  static connect(url: string): Promise<Cdp> {
    return new Promise((resolveConnection, reject) => {
      const socket = new WebSocket(url)
      socket.addEventListener('open', () => resolveConnection(new Cdp(socket)), { once: true })
      socket.addEventListener('error', () => reject(new Error('could not connect to Edge')), { once: true })
    })
  }

  send(method: string, params: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
    const id = ++this.nextId
    return new Promise((resolveCall, reject) => {
      this.pending.set(id, { resolve: resolveCall, reject })
      this.socket.send(JSON.stringify({ id, method, params }))
    })
  }

  next(event: string, timeoutMs = 60_000): Promise<void> {
    return new Promise((resolveEvent, reject) => {
      const timer = setTimeout(() => reject(new Error(`timed out waiting for ${event}`)), timeoutMs)
      const list = this.waiters.get(event) ?? []
      list.push(() => {
        clearTimeout(timer)
        resolveEvent()
      })
      this.waiters.set(event, list)
    })
  }

  close(): void {
    this.socket.close()
  }
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

async function startEdge(profileDir: string): Promise<{ edge: ChildProcess; cdp: Cdp }> {
  const edgePath = EDGE_CANDIDATES.find((path) => existsSync(path))
  if (!edgePath) throw new Error('Microsoft Edge was not found: set EDGE_PATH')
  const edge = spawn(
    edgePath,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--hide-scrollbars',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const targets = (await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json()) as Array<{ type: string; webSocketDebuggerUrl: string }>
      const page = targets.find((target) => target.type === 'page')
      if (page) return { edge, cdp: await Cdp.connect(page.webSocketDebuggerUrl) }
    } catch {
      // Edge is still starting.
    }
    await pause(250)
  }
  edge.kill()
  throw new Error('Edge did not open its DevTools port')
}

/** `before`: a script run after load, such as opening the admin navigation. */
async function shoot(cdp: Cdp, url: string, file: string, viewport: Viewport, clipSelector?: string, before?: string): Promise<void> {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.mobile,
  })
  const loaded = cdp.next('Page.loadEventFired')
  await cdp.send('Page.navigate', { url })
  await loaded
  await pause(1500) // the admin hydrates after load
  if (before) {
    await cdp.send('Runtime.evaluate', { expression: before })
    await pause(800)
  }
  let clip: { x: number; y: number; width: number; height: number; scale: number }
  if (clipSelector) {
    const { result } = (await cdp.send('Runtime.evaluate', {
      expression: `JSON.stringify(document.querySelector(${JSON.stringify(clipSelector)})?.getBoundingClientRect() ?? null)`,
      returnByValue: true,
    })) as { result: { value: string } }
    const box = JSON.parse(result.value) as { x: number; y: number; width: number; height: number } | null
    if (!box) throw new Error(`${url}: nothing matches ${clipSelector}`)
    clip = { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, MAX_HEIGHT), scale: 1 }
  } else {
    const metrics = (await cdp.send('Page.getLayoutMetrics')) as { cssContentSize: { height: number } }
    clip = { x: 0, y: 0, width: viewport.width, height: Math.min(Math.ceil(metrics.cssContentSize.height), MAX_HEIGHT), scale: 1 }
  }
  const { data } = (await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip })) as { data: string }
  await writeFile(file, Buffer.from(data, 'base64'))
  const { result } = (await cdp.send('Runtime.evaluate', {
    expression: 'document.documentElement.scrollWidth',
    returnByValue: true,
  })) as { result: { value: number } }
  const overflow = result.value > viewport.width ? `, OVERFLOW: ${result.value} px wide` : ''
  console.log(`${file} (${viewport.width} px${overflow})`)
}

async function removeUser(payload: Payload): Promise<void> {
  await payload.delete({ collection: 'users', where: { email: { equals: EMAIL } }, overrideAccess: true })
}

// ---------------------------------------------------------------------------

const [baseArgument, folderArgument] = process.argv.slice(2)
if (!baseArgument || !folderArgument) {
  console.error('usage: pnpm --filter web screenshots <base-url> <folder>')
  process.exit(2)
}
const base = baseArgument.replace(/\/$/, '')
const folder = resolve(process.env.INIT_CWD ?? process.cwd(), folderArgument)

for (const name of ['DATABASE_URL', 'DATABASE_URL_UNPOOLED']) {
  if (endpointId(process.env[name]) === PRODUCTION_ENDPOINT_ID) {
    console.error(`${name} points at the production branch: refusing`)
    process.exit(1)
  }
}

const payload = await getPayload({ config })
let edge: ChildProcess | undefined
let cdp: Cdp | undefined
const profileDir = await mkdtemp(join(tmpdir(), 'phq-edge-'))
let exitCode = 0
try {
  await refuseNonSyntheticDatabase(payload)
  await mkdir(folder, { recursive: true })
  ;({ edge, cdp } = await startEdge(profileDir))
  await cdp.send('Page.enable')
  await cdp.send('Network.enable')
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })

  // Public pages first, without any cookie.
  for (const [path, name] of [
    ['/experience', 'public-record'],
    ['/about', 'public-about'],
  ] as const) {
    await shoot(cdp, `${base}${path}`, join(folder, `${name}-desktop.png`), DESKTOP)
    await shoot(cdp, `${base}${path}`, join(folder, `${name}-mobile.png`), PHONE)
  }
  await shoot(cdp, `${base}/admin/login`, join(folder, 'admin-login.png'), DESKTOP)

  // Then the Control Room, as the throwaway user.
  await removeUser(payload)
  const password = randomBytes(24).toString('base64url')
  await payload.create({ collection: 'users', data: { email: EMAIL, password }, overrideAccess: true })
  const { token } = await payload.login({ collection: 'users', data: { email: EMAIL, password } })
  if (!token) throw new Error('login returned no token')
  await cdp.send('Network.setCookie', {
    name: `${payload.config.cookiePrefix}-token`,
    value: token,
    url: base,
    httpOnly: true,
    sameSite: 'Lax',
  })
  const project = await payload.find({
    collection: 'projects',
    where: { slug: { equals: 'demo-public-flagship' } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const projectId = project.docs[0]?.id
  await shoot(cdp, `${base}/admin`, join(folder, 'admin-dashboard.png'), DESKTOP)
  // The navigation starts closed for a new user: open it, then capture only it.
  const openNav = "document.querySelector('.nav--nav-open') || document.querySelector('.nav-toggler')?.click()"
  await shoot(cdp, `${base}/admin`, join(folder, 'admin-navigation.png'), DESKTOP, '.nav', openNav)
  await shoot(cdp, `${base}/admin/publishing`, join(folder, 'admin-publishing.png'), DESKTOP)
  if (projectId !== undefined) {
    await shoot(cdp, `${base}/admin/collections/projects/${projectId}`, join(folder, 'admin-project-edit.png'), DESKTOP)
  } else {
    console.error('demo-public-flagship not found: run pnpm seed for the project edit view')
    exitCode = 1
  }
} catch (error) {
  if (!(error instanceof SeedRefused)) console.error(error)
  else console.error(error.message)
  exitCode = 1
} finally {
  await removeUser(payload).catch((error: unknown) => {
    console.error('could not delete the screenshot user: delete screenshot@example.invalid in the admin', error)
    exitCode = 1
  })
  cdp?.close()
  edge?.kill()
  await pause(500)
  await rm(profileDir, { recursive: true, force: true }).catch(() => undefined)
  await payload.destroy()
}
process.exit(exitCode)
