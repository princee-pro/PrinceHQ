import AxeBuilder from '@axe-core/playwright'
import { type BrowserContext, expect, test } from '@playwright/test'

// What was public (ADR-0048), as he uses it. Synthetic database only.
test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
test.describe.configure({ mode: 'serial', timeout: 90_000 })

const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
let context: BrowserContext
let headers: { Origin: string }
let note: number

test.beforeAll(async ({ browser, baseURL }) => {
  headers = { Origin: baseURL ?? '' }
  context = await browser.newContext({ baseURL: headers.Origin, viewport: { width: 1440, height: 900 } })
  await context.request.post('/api/users/first-register', { data: owner, headers })
  expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
  const made = await context.request.post('/api/notes', { headers, data: { title: 'Note with a past', slug: 'note-with-a-past', summary: 'The first words of this note.', visibility: 'public', verification: 'unverified', _status: 'published' } })
  note = (await made.json()).doc.id
  await context.request.patch(`/api/notes/${note}`, { headers, data: { summary: 'Other words, written later.', _status: 'published' } })
})
test.afterAll(async () => {
  await context.request.delete(`/api/notes/${note}`, { headers })
  await context.close()
})

test('nobody else can read the past', async ({ page, request }) => {
  await page.goto('/admin/history')
  await expect(page).toHaveURL(/\/admin\/login/)
  expect((await request.get('/api/chronicle')).status()).toBe(403)
  expect(await (await request.get('/writing/note-with-a-past')).text()).not.toContain('The first words of this note.')
})

test('each change says what it was, and an earlier version comes back as a draft', async () => {
  const page = await context.newPage()
  await page.goto('/admin/history')
  await expect(page.getByRole('heading', { level: 1, name: 'What was public' })).toBeVisible()
  await page.goto(`/admin/history?record=notes%3A${note}`)
  await expect(page.getByRole('heading', { level: 1, name: 'Note with a past, over time' })).toBeVisible()
  await expect(page.getByRole('cell', { name: 'The first words of this note.' })).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Other words, written later.' })).toBeVisible()
  const back = page.getByRole('button', { name: /^Bring it back/ })
  await expect(back).toHaveCount(1)
  await back.click()
  await expect(page.getByText('Note with a past is back as a draft')).toBeVisible()
  // Visitors still read what was published last.
  expect(await (await context.request.get('/writing/note-with-a-past')).text()).toContain('Other words, written later.')
  expect(await (await context.request.get(`/api/notes/${note}?draft=true&depth=0`, { headers })).json()).toMatchObject({ summary: 'The first words of this note.', _status: 'draft' })
  await page.goto(`/admin/collections/notes/${note}`)
  await expect(page.getByRole('link', { name: 'What it said before' })).toHaveAttribute('href', `/admin/history?record=notes%3A${note}`)
  await page.close()
})

for (const width of [390, 1440]) {
  test(`the past can be read at ${width} px`, async () => {
    const page = await context.newPage()
    await page.setViewportSize({ width, height: 844 })
    for (const path of ['/admin/history', `/admin/history?record=notes%3A${note}`]) {
      await page.goto(path, { waitUntil: 'networkidle' })
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical').map(({ id, nodes }) => `${path}: ${id}: ${nodes[0].target}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
    }
    await page.close()
  })
}
