import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { openPage, revealAll } from './support'

// axe on the homepage, the project index and pages, the record, a credential page with its certificate
// (ADR-0016, S2), the education and skills pages (S3) and the research publications (ADR-0051): no serious or
// critical violation. And the scroll region of a wide diagram (S1-V finding 5).

for (const path of [
  '/',
  '/projects',
  '/projects/demo-public-flagship',
  '/projects/demo-cabinet-data',
  '/projects/demo-flagship-two/demo-exhibits',
  '/projects/demo-flagship-two/demo-blocks',
  '/experience',
  '/experience/demo-engineer',
  '/about',
  '/research',
  '/research/demo-investigation',
  '/research/demo-long-title',
  '/research/demo-proposal',
  '/credentials',
  '/contact',
  '/search',
  '/search?q=demo',
  '/credentials/demo-course-one',
  '/education',
  '/education/demo-degree',
  '/education/demo-degree/demo-module-data-structures-synthetic',
  '/skills',
  '/skills/demo-skill-systems',
  '/exhibits',
  '/words',
  '/writing',
  '/writing/demo-note-one',
  '/colophon',
  '/demo-now',
  '/tours',
  '/tours/demo-hiring',
  '/projects/compare',
  '/projects/compare?a=demo-public-flagship&b=demo-flagship-two&c=demo-flagship-three',
]) {
  for (const width of [390, 1440] as const) {
    test(`axe: ${path} at ${width} px has no serious or critical violation`, async ({ browser }) => {
      const { page, close } = await openPage(browser, width, path)
      await page.waitForSelector('html[data-enhanced]')
      await revealAll(page)
      const results = await new AxeBuilder({ page }).analyze()
      const blocking = results.violations
        .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
        .map((violation) => ({
          rule: violation.id,
          impact: violation.impact,
          nodes: violation.nodes.map((node) => node.target.join(' ')),
        }))
      expect(blocking).toEqual([])
      await close()
    })
  }
}

// A frame that could scroll has to take the keyboard, whether the words in it are long enough today or not:
// the demonstration content is short, and a real formula or table was wider than a phone (2 January 2027).
test('every frame that can scroll sideways can be reached by keyboard', async ({ browser }) => {
  test.setTimeout(120_000)
  const found: string[] = []
  for (const path of ['/', '/projects', '/projects/demo-public-flagship', '/projects/demo-flagship-two/demo-exhibits', '/projects/demo-flagship-two/demo-blocks', '/research/demo-investigation', '/research/demo-long-title', '/cv', '/exhibits', '/colophon', '/search?q=demo', '/projects/compare']) {
    const { page, close } = await openPage(browser, 390, path)
    await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true }))
    const closed = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('body *')]
        .filter((element) => ['auto', 'scroll'].includes(getComputedStyle(element).overflowX) && element.getClientRects().length > 0)
        .filter((element) => element.tabIndex < 0 && !element.querySelector('a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex="0"]'))
        .map((element) => `${element.tagName.toLowerCase()}.${element.className}`),
    )
    found.push(...closed.map((name) => `${path} ${name}`))
    await close()
  }
  expect(found).toEqual([])
})

test('what scrolls inside the page can be reached by keyboard: a named region with a visible focus ring', async ({ browser }) => {
  const { page, close } = await openPage(browser, 390, '/projects/demo-public-flagship')
  const region = page.locator('[role="region"][tabindex="0"]').first()
  await expect(region).toHaveAccessibleName(/\S/)
  await page.keyboard.press('Tab')
  await region.focus()
  const ring = await region.evaluate((element) => {
    const style = getComputedStyle(element)
    return { matches: element.matches(':focus-visible'), style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
  })
  expect(ring.matches).toBe(true)
  expect(ring.style).not.toBe('none')
  expect(ring.width).toBeGreaterThanOrEqual(2)
  await close()
})
