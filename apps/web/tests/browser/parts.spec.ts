import AxeBuilder from '@axe-core/playwright'
import { type BrowserContext, expect, type Page, test } from '@playwright/test'

// Parts to move, copy and keep (ADR-0040), worked on beside the real page.
// Synthetic database only, like control-room.spec.ts.
test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
test.describe.configure({ mode: 'serial', timeout: 90_000 })

const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
const stamp = Date.now()
let context: BrowserContext
let page: Page
let address = ''

test.beforeAll(async ({ browser, baseURL }) => {
  const origin = baseURL ?? ''
  context = await browser.newContext({ baseURL: origin, viewport: { width: 1600, height: 950 } })
  const headers = { Origin: origin }
  await context.request.post('/api/users/first-register', { data: owner, headers })
  expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
  const parts = ['Alpha', 'Beta', 'Gamma'].map((heading) => ({ blockType: 'principles', heading, items: [{ statement: `${heading} says something.` }] }))
  const made = await context.request.post('/api/pages', { headers, data: { title: `Parts ${stamp}`, slug: `parts-${stamp}`, visibility: 'public', verification: 'unverified', lede: 'Synthetic.', blocks: parts, _status: 'published' } })
  expect(made.status()).toBe(201)
  address = `/admin/collections/pages/${(await made.json()).doc.id}`
})
test.afterAll(() => context.close())

const shown = () => page.frameLocator('iframe[data-shown]').locator('[id^=exhibit-] > h2')
const inForm = () => page.locator('[id^=blocks-row-] .blocks-field__block-header')

test('a part chosen on the page moves, is copied and taken away, and undo brings it back', async () => {
  page = await context.newPage()
  await page.goto(address)
  await page.getByRole('button', { name: 'Edit beside the page' }).click()
  await expect(shown()).toHaveText(['Alpha', 'Beta', 'Gamma'])
  await page.frameLocator('iframe[data-shown]').getByRole('heading', { name: 'Beta' }).click()
  const tools = page.getByRole('toolbar', { name: 'The part you chose' })
  await expect(tools).toContainText('Beta 2 of 3')

  await tools.getByRole('button', { name: 'Move up: Beta' }).click()
  await expect(shown()).toHaveText(['Beta', 'Alpha', 'Gamma'], { timeout: 15_000 })
  await tools.getByRole('button', { name: 'Duplicate: Beta' }).click()
  await expect(shown()).toHaveText(['Beta', 'Beta', 'Alpha', 'Gamma'], { timeout: 15_000 })
  await tools.getByRole('button', { name: 'Take away: Beta' }).click()
  await expect(shown()).toHaveText(['Beta', 'Alpha', 'Gamma'], { timeout: 15_000 })

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(shown()).toHaveText(['Beta', 'Beta', 'Alpha', 'Gamma'], { timeout: 15_000 })
  await expect(inForm()).toContainText(['Beta', 'Beta', 'Alpha', 'Gamma'])
  await page.getByRole('button', { name: 'Undo' }).click()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(shown()).toHaveText(['Alpha', 'Beta', 'Gamma'], { timeout: 15_000 })
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled()
})

test('a template of his goes between two parts, and stands there in the form too', async () => {
  await page.frameLocator('iframe[data-shown]').getByRole('heading', { name: 'Gamma' }).click()
  await page.getByRole('button', { name: 'Keep as a template: Gamma' }).click()
  await page.getByLabel('Name', { exact: true }).fill(`Kept ${stamp}`)
  await page.getByRole('button', { name: 'Keep it' }).click()
  await expect(page.getByText(`Kept as “Kept ${stamp}”`)).toBeVisible()

  await page.frameLocator('iframe[data-shown]').getByRole('heading', { name: 'Alpha' }).click()
  await page.getByRole('button', { name: 'Add after it' }).click()
  const picker = page.getByRole('dialog', { name: 'Add to this page' })
  expect((await new AxeBuilder({ page }).include('.phq-choose').analyze()).violations.map(({ id }) => id)).toEqual([])
  await picker.getByRole('button', { name: `Kept ${stamp}` }).click()
  await expect(shown()).toHaveText(['Alpha', 'Gamma', 'Beta', 'Gamma'], { timeout: 15_000 })
  await expect(inForm()).toContainText(['Alpha', 'Gamma', 'Beta', 'Gamma'])
})

test('the questions of a ready-made template keep a page off the site until they are answered', async ({ request }) => {
  await page.getByRole('button', { name: 'Add from a template' }).click()
  await page.getByRole('dialog', { name: 'Begin with a template' }).getByRole('button', { name: /A decision, with its price/ }).click()
  await expect(shown()).toHaveCount(6, { timeout: 15_000 })
  await page.getByRole('button', { name: 'Publish changes' }).click()
  await expect(page.getByText(/still hold the words of the template/)).toBeVisible()
  expect(await (await request.get(`/parts-${stamp}`)).text()).not.toContain('⟦')

  await page.goto('/admin/publishing')
  await expect(page.locator('.phq-card', { hasText: `Parts ${stamp}` })).toContainText('questions of a template')
})

test('a look changes how a part stands, and not what it says', async ({ request }) => {
  await page.goto(address)
  await page.getByRole('button', { name: 'Undo' }).waitFor()
  const row = page.locator('#blocks-row-0')
  if (await row.locator('.collapsible--collapsed').count()) await row.locator('.collapsible__toggle').first().click()
  await row.getByRole('radio', { name: 'Its own ground, across' }).check()
  await expect(page.frameLocator('iframe[data-shown]').locator('#exhibit-1')).toHaveAttribute('data-look', 'apart across', { timeout: 15_000 })
  await expect(page.frameLocator('iframe[data-shown]').locator('#exhibit-1')).toHaveAttribute('data-surface', 'paper')
  // Visitors keep what was published.
  expect(await (await request.get(`/parts-${stamp}`)).text()).not.toContain('data-look')
  await page.close()
})

test('the library opens a picture with where it is used', async () => {
  page = await context.newPage()
  await page.goto('/admin/studio/library')
  const first = page.locator('.phq-library button').first()
  test.skip((await first.count()) === 0, 'no picture in this database')
  await first.click()
  const viewer = page.locator('.phq-viewer')
  await expect(viewer.getByRole('heading', { name: 'Used by' })).toBeVisible()
  expect((await new AxeBuilder({ page }).include('.phq-viewer').analyze()).violations.map(({ id }) => id)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
  await page.close()
})
