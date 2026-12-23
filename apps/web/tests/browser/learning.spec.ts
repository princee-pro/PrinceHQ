import { expect, test } from '@playwright/test'

import { openPage } from './support'

// The education section (S3): the map, the missing-record answer, no overflow.

test('the map lights the path of the focused entry, and clears when focus leaves', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/education')
  await page.waitForSelector('html[data-enhanced]')
  const skill = page.locator('[data-map-node="s-demo-skill-systems"]')
  await skill.locator('a').focus()
  await expect(skill).toHaveAttribute('data-lit', 'self')
  expect(await page.locator('path[data-lit]').count()).toBeGreaterThan(0)
  await page.locator('header a').first().focus()
  await expect(page.locator('[data-map]')).not.toHaveAttribute('data-map-active')
  await expect(page.locator('[data-lit]')).toHaveCount(0)
  await close()
})

for (const path of ['/work/no-such-page', '/education/no-such-school', '/skills/no-such-skill', '/education/demo-degree/no-such-subject']) {
  test(`${path} answers 404 with a page to read, without JavaScript`, async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, '/', { javaScriptEnabled: false })
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('link', { name: 'Go to the homepage' })).toBeVisible()
    await close()
  })
}

test('an old link to a school leads to its new page', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/record/demo-degree')
  expect(new URL(page.url()).pathname).toBe('/education/demo-degree')
  await close()
})

for (const width of [320, 390, 768, 1440] as const) {
  test(`no horizontal overflow at ${width} px`, async ({ browser }) => {
    const { page, close } = await openPage(browser, width, '/education')
    for (const path of ['/education', '/education/demo-degree', '/skills', '/skills/demo-skill-systems', '/archive/demo-course-one']) {
      await page.goto(path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
    }
    await close()
  })
}
