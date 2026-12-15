#!/usr/bin/env node
// The 360 px check (P2-04 section 6): no public page may scroll sideways at a
// phone width of 360 px. It only reads pages from a running server, through
// headless Edge; it opens no database and needs no environment file.
//
// Run (PowerShell, from apps/web), with the server already running:
//   node scripts/overflow-check.mjs http://localhost:3100 / /work /record
// smoke-test.ps1 calls it with its own list of public paths.
// Prints one PASS or FAIL line per path, in the smoke test's format.
// Exit codes: 0 every page fits, 1 a page overflows or a page failed, 2 usage.

import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { pause, startEdge } from './edge.mjs'

const WIDTH = 360
const CDP_PORT = 9334

// The elements that reach past the right edge, for the FAIL line: the first
// few, as tag.firstClass and their right edge in px.
const OFFENDERS = `JSON.stringify([...document.querySelectorAll('body *')]
  .filter((el) => { const box = el.getBoundingClientRect(); return box.width > 0 && box.right > ${WIDTH} + 1 })
  .slice(0, 4)
  .map((el) => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : '') + ' ' + Math.round(el.getBoundingClientRect().right)))`

const [baseArgument, ...paths] = process.argv.slice(2)
if (!baseArgument || paths.length === 0) {
  console.error('usage: node scripts/overflow-check.mjs <base-url> <path>...')
  process.exit(2)
}
const base = baseArgument.replace(/\/$/, '')

const profileDir = await mkdtemp(join(tmpdir(), 'phq-edge-'))
let edge
let cdp
let failures = 0
try {
  ;({ edge, cdp } = await startEdge(profileDir, CDP_PORT))
  await cdp.send('Page.enable')
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: 780, deviceScaleFactor: 1, mobile: true })
  for (const path of paths) {
    const loaded = cdp.next('Page.loadEventFired')
    await cdp.send('Page.navigate', { url: `${base}${path}` })
    await loaded
    await pause(300)
    const { result } = await cdp.send('Runtime.evaluate', {
      expression: 'document.documentElement.scrollWidth',
      returnByValue: true,
    })
    // Against the fixed width: a phone may zoom out to fit a wide page, which widens innerWidth too.
    const scrollWidth = result.value
    if (scrollWidth <= WIDTH) {
      console.log(`PASS  GET ${path} fits ${WIDTH} px`)
    } else {
      const offenders = await cdp.send('Runtime.evaluate', { expression: OFFENDERS, returnByValue: true })
      console.log(`FAIL  GET ${path} fits ${WIDTH} px (${scrollWidth} px wide: ${JSON.parse(offenders.result.value).join(', ')})`)
      failures++
    }
  }
} catch (error) {
  console.log(`FAIL  360 px check could not run: ${error instanceof Error ? error.message : String(error)}`)
  failures++
} finally {
  cdp?.close()
  edge?.kill()
  await pause(500)
  await rm(profileDir, { recursive: true, force: true }).catch(() => undefined)
}
process.exit(failures === 0 ? 0 : 1)
