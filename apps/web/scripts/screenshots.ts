import type { ChildProcess } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import { refuseNonSyntheticDatabase, SeedRefused } from '../src/seed/guard'
import { endpointId, PRODUCTION_ENDPOINT_ID } from './check-env.mjs'
import { type Cdp, pause, startEdge } from './edge.mjs'

// `pnpm --filter web screenshots <base-url> <folder>` (repository root).
// Screenshots of the Control Room and of public pages, through headless
// Edge and the DevTools protocol (the P2-01 method: Edge's --screenshot flag
// cannot emulate a phone width; the client is shared in edge.mjs). P2-03
// section 4: on the dev branch only, it creates a throwaway user
// screenshot@example.invalid through the Local API, with a random password
// held only in memory, and deletes it afterwards.
// It refuses the production endpoint and any database that fails the seed's
// synthetic-content check, so it never runs against the owner's content.
//
// The server must answer /admin on the base URL's host: start it with
// ADMIN_HOSTS including that host, for example
//   $env:PORT = 3100; $env:ADMIN_HOSTS = 'localhost:3100'; pnpm start

const EMAIL = 'screenshot@example.invalid'
const CDP_PORT = 9333
const MAX_HEIGHT = 16000
// A page taller than this many pixels at its width is captured at a reduced
// scale, so the files stay a reviewable size.
const MAX_PIXELS = 6_000_000
const DESKTOP = { width: 1440, height: 900, mobile: false }
const PHONE = { width: 390, height: 844, mobile: true }
type Viewport = typeof DESKTOP

// ---------------------------------------------------------------------------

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
    const height = Math.min(Math.ceil(metrics.cssContentSize.height), MAX_HEIGHT)
    const scale = Math.min(1, Math.floor(Math.sqrt(MAX_PIXELS / (viewport.width * height)) * 100) / 100)
    clip = { x: 0, y: 0, width: viewport.width, height, scale }
    // The whole page: the viewport is made as tall as the page and captured as
    // it stands. captureBeyondViewport came back as repeated tiles on some
    // public galleries (P2-04), even at under two million pixels.
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: viewport.width,
      height,
      deviceScaleFactor: 1,
      mobile: viewport.mobile,
    })
    await pause(800)
  }
  const { data } = (await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: Boolean(clipSelector),
    clip,
  })) as { data: string }
  await writeFile(file, Buffer.from(data, 'base64'))
  const { result } = (await cdp.send('Runtime.evaluate', {
    expression: 'document.documentElement.scrollWidth',
    returnByValue: true,
  })) as { result: { value: number } }
  const overflow = result.value > viewport.width ? `, OVERFLOW: ${result.value} px wide` : ''
  const scaled = clip.scale < 1 ? `, scale ${clip.scale}` : ''
  console.log(`${file} (${viewport.width} px${scaled}${overflow})`)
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
  ;({ edge, cdp } = await startEdge(profileDir, CDP_PORT))
  await cdp.send('Page.enable')
  await cdp.send('Network.enable')
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })

  // Public pages first, without any cookie (P2-04 section 7): the Atrium, a
  // flagship in each climate, and the Record, Archive, About and Correspondence.
  for (const [path, name] of [
    ['/', 'public-atrium'],
    ['/work/demo-public-flagship', 'public-flagship-axiis'],
    ['/work/demo-flagship-two', 'public-flagship-fxil'],
    ['/work/demo-flagship-three', 'public-flagship-princehq'],
    ['/record', 'public-record'],
    ['/archive', 'public-archive'],
    ['/about', 'public-about'],
    ['/correspondence', 'public-correspondence'],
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
  await shoot(cdp, `${base}/admin/review`, join(folder, 'admin-review.png'), DESKTOP)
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
