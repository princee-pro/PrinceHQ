import AxeBuilder from '@axe-core/playwright'
import { type BrowserContext, expect, test } from '@playwright/test'

// The page where he confirms what only he can say (ADR-0039). Synthetic
// database only, like control-room.spec.ts.
test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
test.describe.configure({ mode: 'serial', timeout: 45_000 })

const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
let context: BrowserContext

test.beforeAll(async ({ browser, baseURL }) => {
  context = await browser.newContext({ baseURL, viewport: { width: 1500, height: 950 } })
  const headers = { Origin: baseURL ?? '' }
  await context.request.post('/api/users/first-register', { data: owner, headers })
  expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
})
test.afterAll(() => context.close())

test('one record at a time: tick, confirm, and the next one is there', async () => {
  const page = await context.newPage()
  await page.goto('/admin/confirm?part=skills')
  const title = page.locator('#phq-confirm-title')
  const first = await title.textContent()
  await page.getByPlaceholder('Find a skill').fill('demo')
  // Whatever an earlier run left: one click is one change.
  await page.locator('.phq-confirm__card input[type=checkbox]').first().click()
  await page.getByRole('button', { name: 'Save these and go on' }).click()
  await expect(page.locator('.phq-view').getByRole('status')).toContainText('Saved as a draft')
  await expect(title).not.toHaveText(first ?? '')
  await expect(title).toBeFocused()

  // It stays confirmed after a reload, and can be put back on the list.
  await page.reload()
  await page.locator('.phq-confirm__list button[data-done]', { hasText: first ?? '' }).click()
  await expect(title).toHaveText(first ?? '')
  await page.getByRole('button', { name: 'Put it back on the list' }).click()
  await expect(page.locator('.phq-view').getByRole('status')).toContainText('on the list again')
  await page.close()
})

test('his own year is saved as a draft, beside what the records say', async () => {
  const page = await context.newPage()
  await page.goto('/admin/confirm?part=dates')
  const row = page.locator('.phq-times tbody tr').first()
  await row.getByPlaceholder('Year').fill('2019')
  await row.getByPlaceholder('Where or how, if you like').fill('A synthetic memory')
  await page.getByRole('button', { name: 'Save 1 as a draft' }).click()
  await expect(page.locator('.phq-view').getByRole('status')).toContainText('saved as a draft')
  await page.reload()
  await expect(row.getByPlaceholder('Year')).toHaveValue('2019')
  await row.getByPlaceholder('Year').fill('')
  await page.getByRole('button', { name: 'Save 1 as a draft' }).click()
  await expect(page.locator('.phq-view').getByRole('status')).toContainText('saved as a draft')
  await page.close()
})

test('each part is usable by keyboard and screen reader', async () => {
  const page = await context.newPage()
  for (const part of ['', '?part=skills', '?part=dates', '?part=texts']) {
    await page.goto(`/admin/confirm${part}`)
    await page.waitForLoadState('networkidle')
    const { violations } = await new AxeBuilder({ page }).include('.phq-view').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([])
  }
  await page.close()
})

test('what is prepared is settled with a word, and asked again when he wants it', async () => {
  const page = await context.newPage()
  await page.goto('/admin/confirm')
  const status = page.locator('.phq-view').getByRole('status')
  const count = page.locator('#phq-unknown .phq-count')
  const before = Number(await count.textContent())
  expect(before).toBeGreaterThan(0)
  await page.getByRole('button', { name: /^Leave it as it is/ }).first().click()
  await expect(status).toContainText('Nothing on the site has changed')
  await expect(count).toHaveText(String(before - 1))
  await page.getByRole('button', { name: /^Ask me again/ }).click()
  await expect(status).toContainText('on the list again')
  await expect(count).toHaveText(String(before))
  await page.close()
})
