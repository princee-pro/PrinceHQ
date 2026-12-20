import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { openPage, revealAll } from './support'

// axe on the homepage and the work index (ADR-0016): no serious or critical
// violation. And the AXIIS architecture's scroll region (S1-V finding 5).

for (const path of ['/', '/work']) {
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
    .locator('section[aria-labelledby="flagships-title"] article')
    .filter({ has: page.locator('figure figcaption', { hasText: 'AXIIS' }) })
    .locator('a[href^="/work/"]')
    .first()
    .getAttribute('href')
  expect(href).not.toBeNull()
  await page.goto(href ?? '/work')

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
