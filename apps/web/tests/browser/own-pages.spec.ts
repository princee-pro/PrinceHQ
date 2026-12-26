import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Pages the owner makes himself (ADR-0035), on the synthetic content of the
// seed, and made in the Control Room when the owner tests are asked for.

test('a page of his own is a page like the others, and what is below it is reached from it', async ({ page }) => {
  const answer = await page.goto('/demo-now')
  expect(answer?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Now (synthetic)')
  await expect(page.locator('time').first()).toBeVisible()
  await page.getByRole('link', { name: 'Before (synthetic)' }).click()
  await expect(page).toHaveURL(/\/demo-now\/demo-before$/)
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Notice (synthetic)' })).toBeVisible()
})

test('it stands in the menu where he put it', async ({ page, isMobile }) => {
  await page.goto('/')
  if (isMobile || (page.viewportSize()?.width ?? 0) < 1080) {
    await page.locator('summary', { hasText: 'Menu' }).click()
    await expect(page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: 'Demo now' })).toBeVisible()
  } else {
    await page.getByLabel('More in About').click()
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Demo now/ })).toBeVisible()
  }
})

test('one address for each page, and "not found" for everything else', async ({ request }) => {
  const moved = await request.get('/site-pages/demo-now', { maxRedirects: 0 })
  expect([moved.status(), new URL(moved.headers().location, 'http://x').pathname]).toEqual([308, '/demo-now'])
  for (const path of ['/demo-hidden', '/demo-before', '/no-such-page', '/no-such/page', '/not-found', '/wp-login.php', '/a/b/c']) expect((await request.get(path)).status(), path).toBe(404)
})

test.describe('made in the Control Room', () => {
  test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
  test.describe.configure({ timeout: 60_000 })

  test('a new page is on the site after publishing, and in the tree of all pages', async ({ browser, baseURL }) => {
    const headers = { Origin: baseURL ?? '' }
    const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
    const context = await browser.newContext({ baseURL, viewport: { width: 1500, height: 950 } })
    await context.request.post('/api/users/first-register', { data: owner, headers })
    expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
    const [page, stamp] = [await context.newPage(), Date.now()]

    await page.goto('/admin/collections/pages/create')
    await page.locator('#field-title').fill(`Made ${stamp}`)
    await page.locator('#field-slug').fill('projects')
    const seen = page.locator('.field-type.select').filter({ has: page.locator('.field-label', { hasText: 'Who can see it' }) })
    await seen.locator('.rs__control').click()
    await seen.locator('.rs__option', { hasText: 'Everyone' }).click()
    await page.getByRole('button', { name: 'Publish changes' }).click()
    // The reason stands at the field (its words: tests/unit/own-pages.test.ts). A late answer of Payload's
    // form state can wipe it, so this asks for what always holds: refused, named, and nothing saved.
    await expect(page.getByText('The following field is invalid: Address').first()).toBeVisible()
    expect((await (await context.request.get('/api/pages?where[slug][equals]=projects&draft=true&depth=0')).json()).totalDocs).toBe(0)
    await page.locator('#field-slug').fill(`made-${stamp}`)
    await page.getByRole('button', { name: 'Publish changes' }).click()
    await expect(page.getByText(/successfully/i).first()).toBeVisible()

    const visitor = await browser.newContext({ baseURL })
    expect((await visitor.request.get(`/made-${stamp}`)).status()).toBe(200)
    await page.goto('/admin/map')
    await page.locator('summary', { hasText: 'below About' }).click()
    const line = page.locator('.phq-tree__line', { hasText: `Made ${stamp}` })
    await expect(line).toContainText('Live')
    await expect(line.getByRole('link', { name: `/made-${stamp}` })).toBeVisible()
    const { violations } = await new AxeBuilder({ page }).include('.phq-view').analyze()
    expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])

    const { docs } = await (await context.request.get(`/api/pages?where[slug][equals]=made-${stamp}&depth=0`)).json()
    await context.request.delete(`/api/pages/${docs[0].id}`, { headers })
    expect((await visitor.request.get(`/made-${stamp}`)).status()).toBe(404)
    await context.close()
  })
})
