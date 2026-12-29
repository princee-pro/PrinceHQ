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

test('holding two entries shows only what connects both, and the address remembers them', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/education')
  await page.waitForSelector('html[data-enhanced]')
  const map = page.locator('[data-map-shell]')
  const pins = map.locator('[data-map-node^="s-"] [data-map-pin]')
  await pins.first().click()
  await expect(pins.first()).toHaveAttribute('aria-pressed', 'true')
  expect(new URL(page.url()).searchParams.get('hold')).toMatch(/^s-/)
  const status = map.locator('[data-map-status]')
  await expect(status).toContainText(/connects to|has no path/)
  await map.getByRole('button', { name: 'Show only the path' }).click()
  const visible = await map.locator('[data-map-node]:visible').count()
  expect(visible).toBe(await map.locator('[data-map-node][data-lit]').count())
  await page.reload()
  await page.waitForSelector('html[data-enhanced]')
  await expect(page.locator('[data-map-pin][aria-pressed="true"]')).toHaveCount(1)
  await page.getByRole('button', { name: 'Clear' }).click()
  expect(new URL(page.url()).search).toBe('')
  await close()
})

test('the months of the journey say what was going on', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/experience')
  await page.waitForSelector('html[data-enhanced]')
  const months = page.locator('[data-journey-range]')
  await months.focus()
  await months.press('Home')
  await expect(page.locator('[data-journey-output]')).toContainText(/January \d{4}: /)
  await close()
})

for (const path of ['/projects/no-such-page', '/work/no-such-page', '/education/no-such-school', '/skills/no-such-skill', '/education/demo-degree/no-such-subject']) {
  test(`${path} answers 404 with a page to read, without JavaScript`, async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, '/', { javaScriptEnabled: false })
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('link', { name: 'Go to the homepage' })).toBeVisible()
    await close()
  })
}

test('an old link to a school leads to its new page', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/experience/demo-degree')
  expect(new URL(page.url()).pathname).toBe('/education/demo-degree')
  await close()
})

test('the old project addresses lead to the new ones', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/work/demo-public-flagship')
  expect(new URL(page.url()).pathname).toBe('/projects/demo-public-flagship')
  for (const path of ['/work', '/collections', '/laboratory']) {
    await page.goto(path)
    expect(new URL(page.url()).pathname, path).toBe('/projects')
  }
  await close()
})

test('the library shows one field at a time, and its count is right, without JavaScript', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/projects', { javaScriptEnabled: false })
  // Every project once: the large ones and the others by their headings, the designs by the first cell of their row.
  const shown = page.locator('main :is(h3, tbody th[scope="row"]):visible a[href^="/projects/"]')
  const fields = page.getByRole('group', { name: 'Show one field' }).locator('label')
  expect(await fields.count()).toBeGreaterThan(2)
  for (const field of await fields.all()) {
    await field.click()
    await expect(shown).toHaveCount(Number(await field.locator('em').innerText()))
  }
  await close()
})

test('a choice in the library is in the address, and an address makes the choice', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/projects')
  await page.waitForSelector('html[data-enhanced]')
  const group = page.getByRole('group', { name: 'Show one field' })
  const second = group.getByRole('radio').nth(1)
  await group.locator('label').nth(1).click()
  const value = await second.getAttribute('value')
  expect(new URL(page.url()).searchParams.get('field')).toBe(value)
  await page.reload()
  await expect(second).toBeChecked()
  await group.locator('label').first().click()
  expect(new URL(page.url()).search).toBe('')
  await close()
})

for (const width of [320, 390, 768, 1440] as const) {
  test(`no horizontal overflow at ${width} px`, async ({ browser }) => {
    const { page, close } = await openPage(browser, width, '/education')
    for (const path of ['/education', '/education/demo-degree', '/research', '/search', '/search?q=demo', '/credentials', '/contact', '/skills', '/skills/demo-skill-systems', '/credentials/demo-course-one', '/projects', '/projects/demo-public-flagship', '/experience', '/experience/demo-engineer', '/cv', '/about', '/exhibits', '/words']) {
      await page.goto(path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
      // Every page stands in the frame of the site: one main, the header and the footer.
      expect(await page.evaluate(() => [document.querySelectorAll('main').length, document.querySelectorAll('header[data-header]').length, document.querySelectorAll('body footer').length > 0]), path).toEqual([1, 1, true])
    }
    await close()
  })
}

test('a skill says in words what stands behind it, and keeps designs apart from built projects', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/skills')
  const row = page.locator('li', { has: page.getByRole('link', { name: 'Demo Skill: Systems (synthetic)' }) }).first()
  await expect(row).toContainText(/\d+ (?:course|role|project|proposed design)/)
  await expect(row.locator('svg')).toHaveCount(0)
  await close()
})

test('things to try: one exhibit of each question works on the spot', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/exhibits')
  await page.waitForSelector('html[data-enhanced]')
  const labs = page.locator('main [data-lab]')
  expect(await labs.count()).toBeGreaterThan(0)
  await expect(labs.first()).toHaveAttribute('data-live', '')
  await expect(page.locator('main section h2')).toHaveCount(await labs.count())
  await close()
})

test('the months of the staircase cover what came later', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/skills')
  await page.waitForSelector('html[data-enhanced]')
  const [months, output, rows] = [page.locator('[data-met-range]'), page.locator('[data-met-output]'), page.locator('[data-met-at]')]
  const all = await rows.count()
  expect(all).toBeGreaterThan(1)
  await months.fill('0')
  await expect(output).toContainText(/^[A-Z][a-z]+ \d{4}: \d+ skills?, the newest from /)
  await expect(page.locator('[data-met-at][data-later]')).toHaveCount(all - (await page.locator('[data-met-at="0"]').count()))
  await months.fill((await months.getAttribute('max')) ?? '')
  await expect(page.locator('[data-later]')).toHaveCount(0)
  await close()
})

test('the journey keeps lit what ran at the same time as the focused entry', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/experience')
  await page.waitForSelector('html[data-enhanced]')
  const role = page.locator('[data-map-node="w-demo-engineer"]')
  await role.locator('a').focus()
  await expect(role).toHaveAttribute('data-lit', 'self')
  // The seeded degree began while that role was running; the school had ended.
  await expect(page.locator('[data-map-node="s-demo-degree"]')).toHaveAttribute('data-lit', '')
  await expect(page.locator('[data-map-node="s-demo-school"]')).not.toHaveAttribute('data-lit', /.*/)
  await close()
})

test('a role page: its dates, what ran beside it, and the way to its project', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/experience/demo-engineer')
  await expect(page.locator('dl').first()).toContainText('January 2023 to June 2024')
  await expect(page.locator('section[aria-labelledby="beside-title"]')).toContainText('Demo Degree (synthetic)')
  await expect(page.locator('section[aria-labelledby="connected-title"] li a')).toHaveAttribute('href', '/projects/demo-public-flagship')
  await close()
})

test('the list beside a text marks the part being read', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/research/demo-investigation')
  await page.waitForSelector('html[data-enhanced]')
  const list = page.locator('nav ul[data-spy]:visible').first()
  const last = list.locator('a').last()
  await last.click()
  await expect(list.locator('[aria-current="location"]')).toHaveCount(1)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(last).not.toHaveAttribute('aria-current', 'location')
  await close()
})

test('a programme: what each course added, and designs apart from what exists', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/credentials/demo-program')
  await expect(page.getByRole('list', { name: 'What Demo Course One (synthetic) added' }).getByRole('link')).toHaveCount(1)
  const used = page.locator('section[aria-labelledby="projects-title"]')
  await expect(used.locator('h3').first()).toContainText('Demo')
  const designs = used.locator('div', { has: page.getByRole('heading', { name: /designs that are not built yet/ }) }).last()
  await expect(designs.getByRole('link').first()).toBeVisible()
  // A programme's own courses are its steps, not another place where the skill was learned.
  await expect(page.locator('section[aria-labelledby="skills-title"]')).not.toContainText('Demo Course One')
  await close()
})
