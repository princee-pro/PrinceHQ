import AxeBuilder from '@axe-core/playwright'
import { type BrowserContext, expect, test } from '@playwright/test'

// One change to many records (ADR-0044). Synthetic database only, like
// control-room.spec.ts.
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

test('he chooses, sees what would change, saves drafts and takes them back', async () => {
  const page = await context.newPage()
  await page.goto('/admin/studio/record?kind=credentials')
  await page.getByRole('button', { name: 'Choose several' }).click()
  const boxes = page.locator('.phq-pick')
  await boxes.nth(0).click()
  // With Shift, everything in between.
  await boxes.nth(2).click({ modifiers: ['Shift'] })
  await expect(page.locator('.phq-picked')).toContainText('3 records chosen')
  await page.getByRole('button', { name: 'Change them' }).click()
  await expect(page.getByRole('heading', { name: 'Change 3 records' })).toBeFocused()
  await page.getByLabel('What to change').selectOption('searchTerms')
  await page.getByLabel('Words, with commas between them').fill('a synthetic word')
  await page.getByRole('button', { name: 'Show me what would change' }).click()
  await expect(page.locator('.phq-plan')).toContainText('3 records would change.')
  await expect(page.locator('.phq-plan tbody tr')).toHaveCount(3)
  await page.waitForTimeout(400)
  expect((await new AxeBuilder({ page }).include('.phq-many').analyze()).violations).toEqual([])
  await page.getByRole('button', { name: 'Save 3 drafts' }).click()
  await expect(page.locator('.phq-many__done')).toContainText('Saved as drafts in 3 records. Visitors see no change until you publish.')
  await page.getByRole('button', { name: 'Take it back' }).click()
  await expect(page.locator('.phq-many__done')).toContainText('Taken back in 3 records.')

  await page.goto('/admin/many')
  await expect(page.locator('.phq-rows > li').first()).toContainText('Taken back')
  expect((await new AxeBuilder({ page }).include('.phq-view').analyze()).violations).toEqual([])
  await page.close()
})

test('a filter and a selection can be kept under a name', async () => {
  const page = await context.newPage()
  await page.goto('/admin/studio/record')
  await page.getByPlaceholder('Find in this list').fill('demo')
  await page.getByRole('button', { name: 'Keep this filter' }).click()
  await page.getByLabel('Name of this filter').fill('Demo records')
  await page.getByRole('button', { name: 'Keep', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Demo records', exact: true })).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Demo records', exact: true }).click()
  await expect(page.getByPlaceholder('Find in this list')).toHaveValue('demo')
  await page.getByRole('button', { name: 'Forget the list Demo records' }).click()
  await expect(page.getByRole('button', { name: 'Demo records', exact: true })).toHaveCount(0)
  await page.close()
})
