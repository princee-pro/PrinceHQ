// Evidence set for a frontend task (ADR-0016, .agents/skills/princehq-design/
// references/evidence.md): screenshots at the five viewports and in the
// required states, axe results (violations of every impact and the
// "incomplete" items for manual review) and the keyboard Tab order through
// the header and the homepage. Public pages only, over HTTP: no database, no
// user. (scripts/screenshots.ts is the older DevTools-protocol method, kept
// for the Control Room.)
//
// From apps/web, with the production server running on port 3100:
//   node scripts/capture-evidence.mjs ../../docs/assets/screenshots/S1-C1
// Screenshots go to the folder given; the axe results and the Tab order are
// printed as JSON. The installed Microsoft Edge is used (channel 'msedge').
import AxeBuilder from '@axe-core/playwright'
import { chromium } from '@playwright/test'

const BASE = process.env.BASE_URL ?? 'http://localhost:3100'
const out = process.argv[2]
if (!out) throw new Error('usage: node scripts/capture-evidence.mjs <output folder>')

const VIEWPORTS = { 320: 720, 390: 844, 768: 1024, 1440: 900, 1920: 1080 }
const HEADER = 72
const browser = await chromium.launch({ channel: 'msedge' })
const report = { axe: [], tabOrder: {} }

async function open(width, path = '/', options = {}) {
  const context = await browser.newContext({ viewport: { width, height: VIEWPORTS[width] }, ...options })
  const page = await context.newPage()
  await page.goto(BASE + path)
  if (options.javaScriptEnabled !== false) await page.waitForSelector('html[data-enhanced]')
  return { page, close: () => context.close() }
}

/** Scrolls through once, so every reveal has run, and back to the top. */
async function settle(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight * 0.8) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 60))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(900)
}

/** Puts the element's top `offset` px below the viewport's top. */
async function scrollTo(page, selector, offset = HEADER) {
  await page
    .locator(selector)
    .first()
    .evaluate((element, offset) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - offset), offset)
  await page.waitForTimeout(300)
}

const shot = (page, name) => page.screenshot({ path: `${out}/${name}.png` })
const FLAGSHIPS = 'section[aria-labelledby="flagships-title"]'
const panel = (identity) => `${FLAGSHIPS} article:has(figcaption:has-text("${identity}"))`

// Viewports: top and below the fold (the flagships), the two showcases, the surfaces.
for (const width of Object.keys(VIEWPORTS).map(Number)) {
  const { page, close } = await open(width)
  await settle(page)
  await shot(page, `${width}-top`)
  await scrollTo(page, FLAGSHIPS)
  await shot(page, `${width}-below`)
  if (width === 1440 || width === 390) {
    for (const identity of ['AXIIS', 'FXIL']) {
      await scrollTo(page, panel(identity), width === 1440 ? 157 : HEADER + 16)
      await shot(page, `${width}-flagship-${identity.toLowerCase()}-after`)
    }
  }
  if (width === 1440) {
    for (const id of ['feature', 'capabilities', 'record', 'credentials', 'contact']) {
      await scrollTo(page, `section[aria-labelledby="${id}-title"]`)
      await shot(page, `1440-surface-${id}`)
    }
  }
  await close()
}

// States: menus open (desktop and mobile), search with results and empty.
{
  const { page, close } = await open(1440)
  await settle(page)
  await page.locator('[data-header] nav[aria-label="Main"] details[data-menu] summary').first().click()
  await shot(page, '1440-menu-open')
  await page.keyboard.press('Escape')
  const index = await (await page.request.get(`${BASE}/search-index.json`)).json()
  const word = index.entries.find((entry) => entry.title.length > 3).title.split(/\s+/)[0]
  await page.keyboard.press('Control+K')
  await page.locator('[data-palette-input]').fill(word)
  await page.locator('[data-option]').first().waitFor()
  await shot(page, '1440-palette-results')
  await page.locator('[data-palette-input]').fill('qqqzzz')
  await page.waitForTimeout(200)
  await shot(page, '1440-palette-empty')
  await close()
}
for (const width of [320, 390]) {
  const { page, close } = await open(width)
  await page.locator('[data-header] details[data-menu-modal] summary').click()
  await page.waitForTimeout(300)
  await shot(page, width === 390 ? '390-menu-open-after' : '320-menu-open')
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
    if (width === 1440 && step === 7) await shot(page, '1440-focus-visible')
  }
  report.tabOrder[width] = order
  await close()
}

// The AXIIS architecture's scroll region, focused by keyboard (S1-V finding 5).
{
  const { page, close } = await open(1440)
  const href = await page.locator(`${panel('AXIIS')} a[href^="/work/"]`).getAttribute('href')
  await page.goto(BASE + href)
  await page.keyboard.press('Tab')
  const region = page.locator('[role="region"][tabindex="0"]').first()
  await region.focus()
  await region.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 200))
  await page.waitForTimeout(300)
  await shot(page, '1440-axiis-region-focus')
  await close()
}

// Reduced motion, and no JavaScript (the native menu).
{
  const { page, close } = await open(390, '/', { reducedMotion: 'reduce' })
  await shot(page, '390-reduced-motion')
  await close()
}
{
  const { page, close } = await open(390, '/', { javaScriptEnabled: false })
  await page.locator('[data-header] details[data-menu-modal] summary').click()
  await shot(page, '390-no-js-menu-open')
  await close()
}

// axe on / and /work at 390 and 1440 px: every violation and every "incomplete" item.
for (const path of ['/', '/work']) {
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
