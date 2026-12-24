// Evidence set for a frontend task (ADR-0016, .agents/skills/princehq-design/
// references/evidence.md), in its S2 form: the homepage at the required
// widths, top and full page; its states (palette, menus, focus, reduced
// motion, no JavaScript); a credential page with its certificate; the
// homepage beside the architect's reference; axe results (violations of
// every impact and the "incomplete" items for manual review) and the
// keyboard Tab order. Public pages only, over HTTP: no database, no user.
//
// From apps/web, with the production server running on port 3100:
//   REFERENCE=<folder with home.html and fonts/> node scripts/capture-evidence.mjs ../../docs/assets/screenshots/S2
// REFERENCE must hold the public copy of docs/design/reference/home.html,
// with its neutral placeholder, never the local copy with the portrait.
// Without it the side-by-side images are skipped. Images are WebP; the axe
// results and the Tab order are printed as JSON. The installed Microsoft
// Edge is used (channel 'msedge').
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

import AxeBuilder from '@axe-core/playwright'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const BASE = process.env.BASE_URL ?? 'http://localhost:3100'
const REFERENCE = process.env.REFERENCE
const out = process.argv[2]
if (!out) throw new Error('usage: node scripts/capture-evidence.mjs <output folder>')

mkdirSync(out, { recursive: true })

const VIEWPORTS = { 320: 720, 390: 844, 768: 1024, 1440: 900, 1920: 1080 }
const CREDENTIAL = '/credentials/demo-course-one'
const PROGRAMME = '/credentials/demo-program'
const browser = await chromium.launch({ channel: 'msedge' })
const report = { axe: [], tabOrder: {} }

async function open(width, path = '/', options = {}) {
  const context = await browser.newContext({ viewport: { width, height: VIEWPORTS[width] }, ...options })
  const page = await context.newPage()
  await page.goto(path.startsWith('file:') ? path : BASE + path)
  if (options.javaScriptEnabled !== false && !path.startsWith('file:')) await page.waitForSelector('html[data-enhanced]')
  return { page, close: () => context.close() }
}

/** Scrolls through once, so every reveal has run, and back to the top. */
async function settle(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight * 0.6) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 80))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(900)
}

const webp = (buffer) => sharp(buffer).webp({ quality: 78 })
const shot = async (page, name, options = {}) => webp(await page.screenshot(options)).toFile(join(out, `${name}.webp`))

// The homepage: top and full page at the task's widths, the top at 320 px.
for (const width of Object.keys(VIEWPORTS).map(Number)) {
  const { page, close } = await open(width)
  await settle(page)
  await shot(page, `home-${width}-top`)
  if (width !== 320) await shot(page, `home-${width}-full`, { fullPage: true })
  await close()
}

// States: the frosted header, search with results and empty, the menus.
{
  const { page, close } = await open(1440)
  await settle(page)
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.2))
  await page.waitForTimeout(400)
  await shot(page, 'state-1440-header-frosted')
  const index = await (await page.request.get(`${BASE}/search-index.json`)).json()
  const word = index.entries.find((entry) => entry.title.length > 3).title.split(/\s+/)[0]
  await page.keyboard.press('Control+K')
  await page.locator('[data-palette-input]').fill(word)
  await page.locator('[data-option]').first().waitFor()
  await shot(page, 'state-1440-palette-results')
  await page.locator('[data-palette-input]').fill('qqqzzz')
  await page.waitForTimeout(200)
  await shot(page, 'state-1440-palette-empty')
  await close()
}
for (const width of [320, 390]) {
  const { page, close } = await open(width)
  await page.locator('[data-header] details[data-menu-modal] summary').click()
  await page.waitForTimeout(300)
  await shot(page, `state-${width}-menu-open`)
  await close()
}

// Keyboard focus visible, and the Tab order through the header and the page.
for (const width of [1440, 390]) {
  const { page, close } = await open(width)
  const order = []
  for (let step = 0; step < 14; step += 1) {
    await page.keyboard.press('Tab')
    order.push(
      await page.evaluate(() => {
        const element = document.activeElement
        if (!element || element === document.body) return '(body)'
        const name = element.getAttribute('aria-label') ?? (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)
        const href = element.getAttribute('href')
        return `${element.tagName.toLowerCase()}${href ? `[${href}]` : ''} "${name}"`
      }),
    )
    if (width === 1440 && step === 9) await shot(page, 'state-1440-focus-visible')
  }
  report.tabOrder[width] = order
  await close()
}

// Reduced motion, and no JavaScript (the native menu).
{
  const { page, close } = await open(390, '/', { reducedMotion: 'reduce' })
  await shot(page, 'state-390-reduced-motion')
  await close()
}
{
  const { page, close } = await open(390, '/', { javaScriptEnabled: false })
  await page.locator('[data-header] details[data-menu-modal] summary').click()
  await shot(page, 'state-390-no-js-menu-open')
  await close()
}

// A credential page with its certificate, the full-size view, and a programme.
{
  const { page, close } = await open(1440, CREDENTIAL)
  await settle(page)
  await shot(page, 'credential-1440', { fullPage: true })
  await page.locator('a[data-lightbox]').click()
  await page.waitForTimeout(400)
  await shot(page, 'credential-1440-full-size')
  await close()
}
{
  const { page, close } = await open(390, CREDENTIAL)
  await settle(page)
  await shot(page, 'credential-390', { fullPage: true })
  await close()
}
{
  const { page, close } = await open(1440, PROGRAMME)
  await settle(page)
  await shot(page, 'programme-1440', { fullPage: true })
  await close()
}

// The homepage beside the reference (its placeholder copy), full page.
async function fullPage(path, width) {
  const { page, close } = await open(width, path)
  await settle(page)
  const buffer = await page.screenshot({ fullPage: true })
  await close()
  return buffer
}

async function label(text, width) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="44"><rect width="100%" height="100%" fill="#ffffff"/><text x="12" y="28" font-family="Segoe UI, sans-serif" font-size="18" fill="#111111">${text}</text></svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

if (REFERENCE) {
  for (const [width, scale] of [
    [1440, 0.5],
    [390, 1],
  ]) {
    const reference = pathToFileURL(join(REFERENCE, 'home.html')).href
    const columns = []
    for (const [title, buffer] of [
      ['Reference (placeholder copy)', await fullPage(reference, width)],
      ['S2 (synthetic dev data)', await fullPage('/', width)],
    ]) {
      const column = Math.round(width * scale)
      const image = await sharp(buffer).resize({ width: column }).png().toBuffer()
      const { height } = await sharp(image).metadata()
      columns.push({ title, image, column, height })
    }
    const gap = 24
    const height = Math.max(...columns.map((column) => column.height)) + 44
    const total = columns.reduce((sum, column) => sum + column.column, 0) + gap
    const composite = []
    let left = 0
    for (const column of columns) {
      composite.push({ input: await label(column.title, column.column), left, top: 0 })
      composite.push({ input: column.image, left, top: 44 })
      left += column.column + gap
    }
    await webp(
      await sharp({ create: { width: total, height, channels: 3, background: '#ffffff' } })
        .composite(composite)
        .png()
        .toBuffer(),
    ).toFile(join(out, `compare-${width}.webp`))
  }
}

// axe on /, /work and a credential page at 390 and 1440 px: every violation and every "incomplete" item.
for (const path of ['/', '/projects', CREDENTIAL]) {
  for (const width of [390, 1440]) {
    const { page, close } = await open(width, path)
    await settle(page)
    const results = await new AxeBuilder({ page }).analyze()
    const summarise = (items) =>
      items.map((item) => ({ rule: item.id, impact: item.impact, nodes: item.nodes.length, first: item.nodes[0]?.target.join(' ') }))
    report.axe.push({ path, width, violations: summarise(results.violations), incomplete: summarise(results.incomplete) })
    await close()
  }
}

await browser.close()
console.log(JSON.stringify(report, null, 2))
