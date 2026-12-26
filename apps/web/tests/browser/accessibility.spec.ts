import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { openPage, revealAll } from './support'

// axe on the homepage, the project index and pages, the record, a credential page with its certificate
// (ADR-0016, S2) and the education and skills pages (S3): no serious or critical violation. And the AXIIS
// architecture's scroll region (S1-V finding 5).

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

test('the AXIIS architecture scrolls by keyboard: a named, focusable region with a visible focus ring', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  const href = await page
    .locator('section[aria-labelledby="axiis-title"]')
    .getByRole('link', { name: 'Explore the architecture' })
    .getAttribute('href')
  expect(href).not.toBeNull()
  await page.goto(href ?? '/projects')

  const region = page.locator('[role="region"][tabindex="0"]').first()
  await expect(region).toHaveCount(1)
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
