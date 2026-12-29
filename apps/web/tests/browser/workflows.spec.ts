import { type BrowserContext, expect, type Page, test } from '@playwright/test'

// The owner's jobs, done the way he does them (docs/engineering/review-process.md):
// close a contact channel, add a certificate, add a page to a project, go back
// to an earlier version, change the homepage. Each ends with what a visitor
// gets. Synthetic database only, like control-room.spec.ts.
test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
test.describe.configure({ mode: 'serial', timeout: 45_000 })

const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
const stamp = Date.now()
let context: BrowserContext
let origin = ''

test.beforeAll(async ({ browser, baseURL }) => {
  origin = baseURL ?? ''
  context = await browser.newContext({ baseURL: origin, viewport: { width: 1500, height: 950 } })
  const headers = { Origin: origin }
  await context.request.post('/api/users/first-register', { data: owner, headers })
  expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
})
test.afterAll(() => context.close())

const saved = (page: Page) => expect(page.getByText(/successfully/i).first()).toBeVisible()
const choose = async (page: Page, label: string, option: string) => {
  const field = page.locator('.field-type.select').filter({ has: page.locator('.field-label', { hasText: label }) }).first()
  await field.locator('.rs__control').click()
  await field.locator('.rs__option', { hasText: option }).first().click()
}

test('closing a contact channel closes it everywhere, and the page says so first', async ({ request }) => {
  const page = await context.newPage()
  await page.goto('/admin/globals/contact')
  const view = page.getByRole('complementary', { name: 'What a visitor gets' })
  await expect(view.getByText('Your email address is public.')).toBeVisible()

  await page.getByLabel('Offer my email address').click()
  await expect(view.getByText('Your email address is private.')).toBeVisible()
  await expect(page.getByText('You have changes that are not saved.')).toBeVisible()
  await page.getByRole('button', { name: 'Publish changes' }).click()
  await saved(page)
  const ask = () => request.post('/contact/email', { headers: { 'x-forwarded-for': `203.0.113.${Math.floor(Math.random() * 200)}` } })
  await expect.poll(async () => (await ask()).status()).toBe(404)

  await page.getByLabel('Offer my email address').click()
  await page.getByRole('button', { name: 'Publish changes' }).click()
  await expect.poll(async () => (await ask()).status()).toBe(200)
  await page.waitForLoadState('networkidle')

  // A switch with nothing behind it is never published.
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByLabel('The number the chat opens with').fill('')
  await expect(view.getByText('WhatsApp is on, and there is no number.')).toBeVisible()
  await page.getByRole('button', { name: 'Publish changes' }).click()
  await expect(page.getByText('Add the number below first.')).toBeVisible()
  await page.close()
})

test('a record is offered the skills its words name, and nothing is linked until it is saved', async ({ request }) => {
  const made = await context.request.post('/api/credentials?draft=true', { headers: { Origin: origin }, data: { title: `A course about Demo Skill: Pipelines ${stamp}`, slug: `synthetic-hint-${stamp}`, kind: 'single', status: 'completed', visibility: 'private', _status: 'draft' } })
  expect(made.status()).toBe(201)
  const { id } = (await made.json()).doc
  const stored = async () => ((await (await context.request.get(`/api/credentials/${id}?draft=true&depth=0`)).json()).skills ?? []).length

  const page = await context.newPage()
  await page.goto(`/admin/collections/credentials/${id}`)
  const desk = page.getByRole('complementary', { name: 'About this record' })
  await expect(desk.getByRole('heading', { name: 'Skills it mentions' })).toBeVisible()
  await desk.getByRole('button', { name: /^Add Demo Skill: Pipelines/ }).click()
  await expect(desk.getByText('is in the form. Save to keep it.')).toBeVisible()
  await expect(desk.getByText('You have changes that are not saved.')).toBeVisible()
  expect(await stored()).toBe(0)
  await page.getByRole('button', { name: 'Save draft' }).click()
  await saved(page)
  await expect.poll(stored).toBe(1)
  await expect(desk.getByRole('heading', { name: 'Skills it mentions' })).toHaveCount(0)
  expect((await request.get(`/credentials/synthetic-hint-${stamp}`)).status()).toBe(404)
  await context.request.delete(`/api/credentials/${id}`, { headers: { Origin: origin } })
  await page.close()
})

test('a new certificate is on the site when it is published, and not before', async ({ request }) => {
  const name = `Synthetic certificate ${stamp}`
  const listed = async () => (await (await request.get('/credentials')).text()).includes(name)
  const page = await context.newPage()
  await page.goto('/admin/collections/credentials/create')
  await page.getByLabel('Name').first().fill(name)
  await choose(page, 'How it stands', 'Completed')
  await choose(page, 'Who can see it', 'Everyone')
  await page.getByRole('button', { name: 'Save Draft' }).click()
  await expect(page.getByText('A draft. Visitors see it once you publish it.')).toBeVisible()
  expect(await listed()).toBe(false)

  await page.getByRole('button', { name: 'Publish changes' }).click()
  await expect(page.getByText(/^On the site/)).toBeVisible()
  await expect.poll(listed).toBe(true)
  const id = /credentials\/(\d+)/.exec(page.url())?.[1]
  expect((await context.request.delete(`/api/credentials/${id}`, { headers: { Origin: origin } })).ok()).toBe(true)
  await expect.poll(listed).toBe(false)
  await page.close()
})

test('a page is added to a project from the project, with the project filled in', async () => {
  const { docs } = await (await context.request.get('/api/projects?where[slug][equals]=demo-flagship-two&depth=0')).json()
  const page = await context.newPage()
  await page.goto(`/admin/collections/projects/${docs[0].id}`)
  await page.getByRole('button', { name: 'Add a page' }).click()
  const drawer = page.locator('.doc-drawer.drawer')
  await drawer.locator('input[name="title"]').fill(`A synthetic page ${stamp}`)
  // No address: it is made from the name.
  await expect(drawer.getByText(docs[0].title).first()).toBeVisible()
  await drawer.getByRole('button', { name: 'Save Draft' }).click()
  await saved(page)
  await page.goto(`/admin/collections/projects/${docs[0].id}`)
  const link = page.getByRole('complementary', { name: 'About this record' }).getByRole('link', { name: `A synthetic page ${stamp}` })
  if (!(await link.isVisible().catch(() => false))) await page.getByRole('button', { name: /^Show all/ }).first().click({ timeout: 10_000 }).catch(() => undefined)
  await expect(link).toBeVisible()
  const id = /rooms\/(\d+)/.exec((await link.getAttribute('href')) ?? '')?.[1]
  expect((await (await context.request.get(`/api/rooms/${id}?draft=true&depth=0`)).json()).slug).toBe(`a-synthetic-page-${stamp}`)
  expect((await context.request.delete(`/api/rooms/${id}`, { headers: { Origin: origin } })).ok()).toBe(true)
  await page.close()
})

test('an earlier version comes back as a draft, and visitors keep what they have until it is published', async ({ request }) => {
  const { docs } = await (await context.request.get('/api/projects?where[slug][equals]=demo-flagship-two&depth=0')).json()
  const { id } = docs[0]
  const say = (question: string) => context.request.patch(`/api/projects/${id}`, { data: { question, _status: 'published' }, headers: { Origin: origin } })
  await say(`The first question ${stamp}`)
  await say(`The second question ${stamp}`)
  const page = await context.newPage()
  await page.goto(`/admin/collections/projects/${id}/versions`)
  await page.locator('table tbody tr').nth(1).getByRole('link').first().click()
  await expect(page.getByText(`The first question ${stamp}`).first()).toBeVisible()
  await page.getByRole('button', { name: 'Bring this version back' }).click()
  await expect(page.getByText('Visitors keep what they see now until you publish it.')).toBeVisible()
  await page.getByRole('button', { name: 'Confirm' }).click()
  await expect(page).toHaveURL(new RegExp(`/projects/${id}$`))
  await expect(page.getByLabel('The question it answers')).toHaveValue(`The first question ${stamp}`)
  const visitor = async () => (await request.get('/projects/compare?a=demo-flagship-two&b=demo-public-flagship')).text()
  expect(await visitor()).toContain(`The second question ${stamp}`)
  await page.getByRole('button', { name: 'Publish changes' }).click()
  await expect.poll(async () => (await visitor()).includes(`The first question ${stamp}`)).toBe(true)
  await page.close()
})
