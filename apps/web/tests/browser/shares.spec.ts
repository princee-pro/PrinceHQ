import AxeBuilder from '@axe-core/playwright'
import { type BrowserContext, expect, test } from '@playwright/test'

// The desk of a shared link (ADR-0045). Synthetic database only.
test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
test.describe.configure({ mode: 'serial', timeout: 60_000 })

const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
let context: BrowserContext

test.beforeAll(async ({ browser, baseURL }) => {
  context = await browser.newContext({ baseURL, viewport: { width: 1500, height: 950 } })
  const headers = { Origin: baseURL ?? '' }
  await context.request.post('/api/users/first-register', { data: owner, headers })
  expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
})
test.afterAll(() => context.close())

test('he sees a link as others do, while he writes other words for it', async () => {
  const page = await context.newPage()
  await page.goto('/admin/shares?page=/skills')
  await expect(page.locator('#phq-share-title')).toHaveText('Skills')
  // Read from the page itself.
  await expect(page.locator('.phq-place--search')).toContainText('Every skill with its evidence')
  await page.getByLabel('Another title for messages').fill('What I can do, and what shows it')
  await expect(page.locator('.phq-place--chat b')).toHaveText('What I can do, and what shows it')
  await expect(page.locator('.phq-place--search b')).toHaveText('Skills')
  expect((await new AxeBuilder({ page }).include('.phq-view').analyze()).violations).toEqual([])
  await page.getByRole('button', { name: 'Save as a draft' }).click()
  await expect(page.locator('.phq-shares').getByRole('status')).toContainText('Saved as a draft of the site settings')
  await expect(page.getByRole('link', { name: 'Read and publish' })).toBeVisible()
  await page.getByRole('button', { name: 'Let the page speak for itself' }).click()
  await expect(page.locator('.phq-place--chat b')).toHaveText('Skills')
  await page.close()
})
