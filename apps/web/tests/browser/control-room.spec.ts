import AxeBuilder from '@axe-core/playwright'
import { type BrowserContext, expect, test } from '@playwright/test'

// The Control Room as its owner uses it (ADR-0025). Like preview.spec.ts it
// needs an owner account, so it runs only against a synthetic database:
//   the server with ADMIN_HOSTS=localhost:3100
//   PREVIEW_TEST=1 pnpm test:browser control-room.spec.ts
test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
test.describe.configure({ mode: 'serial' })

const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
let context: BrowserContext

test.beforeAll(async ({ browser, baseURL }) => {
  const origin = baseURL ?? ''
  context = await browser.newContext({ baseURL: origin, viewport: { width: 1500, height: 900 } })
  const headers = { Origin: origin }
  await context.request.post('/api/users/first-register', { data: owner, headers })
  expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
})
test.afterAll(() => context.close())

test('a visitor gets none of it', async ({ page, request }) => {
  for (const path of ['/api/control/records', '/api/control/copy']) {
    const answer = await request.get(path)
    expect([path, answer.status()]).toEqual([path, 404])
    expect(answer.headers()['cache-control']).toContain('no-store')
  }
  for (const path of ['/admin/publishing', '/admin/health', '/admin/recovery', '/admin/studio/work']) {
    expect([path, /demo|flagship/i.test(await (await request.get(path)).text())]).toEqual([path, false])
    await page.goto(path)
    await expect(page).toHaveURL(new RegExp(`/admin/login\\?redirect=${encodeURIComponent(path)}`))
  }
})

test('the overview leads to what waits, and publishing it settles it', async ({ baseURL }) => {
  const page = await context.newPage()
  const { docs } = await (await context.request.get('/api/projects?where[slug][equals]=demo-flagship-two&depth=0')).json()
  await context.request.patch(`/api/projects/${docs[0].id}?draft=true`, { data: { question: `A synthetic question ${Date.now()}`, _status: 'draft' }, headers: { Origin: baseURL ?? '' } })

  await page.goto('/admin')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('not on the site yet')
  await page.getByRole('listitem').filter({ hasText: docs[0].title }).getByRole('link', { name: 'Review', exact: true }).click()
  await expect(page).toHaveURL(/\/admin\/publishing#projects:/)
  const card = page.getByRole('article').filter({ hasText: docs[0].title })
  await expect(card.getByRole('rowheader', { name: 'The question it answers' })).toBeVisible()
  await card.getByRole('button', { name: 'Publish the changes' }).click()
  await expect(page.getByText(`Published: ${docs[0].title}.`)).toBeVisible()
  await expect(page.getByRole('article').filter({ hasText: docs[0].title })).toHaveCount(0)
  await page.close()
})

test('the search opens from the keyboard, finds a record, a setting and an action, and gives the focus back', async () => {
  const page = await context.newPage()
  await page.goto('/admin')
  const button = page.getByRole('button', { name: 'Search the Control Room' })
  await button.focus()
  await page.keyboard.press('Control+k')
  const box = page.getByRole('combobox', { name: 'Find a record, a setting or an action' })
  await expect(box).toBeFocused()
  await box.fill('demo flagship two')
  await expect(page.getByRole('option', { name: /Demo Flagship Two/i }).first()).toHaveAttribute('aria-selected', 'true')
  await box.fill('whatsapp')
  await expect(page.getByRole('group', { name: 'Settings' }).getByRole('option').first()).toContainText('Contact page')
  await page.keyboard.press('Escape')
  await expect(box).toBeHidden()
  await expect(button).toBeFocused()
  await page.keyboard.press('Control+k')
  await box.fill('new certificate')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/admin\/collections\/credentials\/create$/)
  await page.close()
})

test('a workspace finds, filters and leads on', async () => {
  const page = await context.newPage()
  await page.goto('/admin/studio/work')
  const rows = page.locator('.phq-rows--studio > li')
  const all = await rows.count()
  await page.getByRole('button', { name: /^Projects/ }).click()
  expect(await rows.count()).toBeLessThan(all)
  await page.getByPlaceholder('Find in this list').fill('flagship two')
  await expect(rows).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Projects as a table' })).toHaveAttribute('href', '/admin/collections/projects')
  await page.close()
})

test('the old address of the review queue leads to publishing', async () => {
  const page = await context.newPage()
  await page.goto('/admin/review')
  await expect(page).toHaveURL(/\/admin\/publishing$/)
  await page.close()
})

for (const [name, viewport] of [['a desktop', { width: 1500, height: 900 }], ['a phone', { width: 390, height: 844 }]] as const) {
  test(`its own pages pass the accessibility rules on ${name}`, async () => {
    const page = await context.newPage()
    await page.setViewportSize(viewport)
    for (const path of ['/admin', '/admin/publishing', '/admin/health', '/admin/recovery', '/admin/studio/work', '/admin/studio/library', '/admin/studio/site', '/admin/studio/people']) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByText('Checking the site…')).toHaveCount(0)
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      expect([path, violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html.slice(0, 160)}`)]).toEqual([path, []])
      expect([path, await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)]).toEqual([path, false])
    }
    await page.close()
  })
}
