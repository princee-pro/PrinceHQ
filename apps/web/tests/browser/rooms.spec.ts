import { expect, test } from '@playwright/test'

import { openPage } from './support'

// The rooms (ADR-0021): their navigation, and each exhibit worked by keyboard
// or pointer, without a script, and on a phone.

const EXHIBITS = '/projects/demo-flagship-two/demo-exhibits'
const lab = (name: string) => `[data-lab="${name}"]`

test('a room has its own second level of navigation, and a way back', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/projects/demo-flagship-two')
  const tabs = page.getByRole('navigation', { name: /^Pages of/ }).first()
  await expect(tabs.getByRole('link', { name: 'Overview', exact: true })).toHaveAttribute('aria-current', 'page')
  await tabs.getByRole('link', { name: 'Blocks' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every block of a room (synthetic)')
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Demo Flagship Two (synthetic)' })).toHaveAttribute('href', '/projects/demo-flagship-two')
  await expect(page.getByRole('navigation', { name: 'The page before and the page after' }).getByRole('link').first()).toHaveAttribute('href', '/projects/demo-flagship-two/demo-exhibits')
  expect((await page.goto('/projects/demo-flagship-two/demo-private-room'))?.status()).toBe(404)
  await close()
})

test('the request: the gate waits for the visitor, a no is respected, and a payment never reaches it', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, EXHIBITS)
  const room = page.locator(`${lab('axiis-request')}[data-live]`)
  const says = room.getByRole('status')
  await room.getByRole('button', { name: 'Follow it' }).click()
  while (await room.getByRole('button', { name: 'Next step' }).isVisible()) await room.getByRole('button', { name: 'Next step' }).click()
  await expect(room.getByRole('button', { name: 'Approve' })).toBeVisible()
  await room.getByRole('button', { name: 'Decline' }).click()
  await expect(says).toContainText('Not sent')
  await room.getByRole('radio', { name: 'Pay this invoice' }).check()
  await room.getByRole('button', { name: 'Follow it' }).click()
  while (await room.getByRole('button', { name: 'Next step' }).isVisible()) await room.getByRole('button', { name: 'Next step' }).click()
  await expect(room.getByRole('button', { name: 'Approve' })).toBeHidden()
  await expect(says).toContainText('Refused')
  await close()
})

test('the sliders move by keyboard and say what changed', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, EXHIBITS)
  const fills = page.locator(`${lab('fxil-fills')}[data-live]`)
  await fills.getByRole('slider').focus()
  await page.keyboard.press('Home')
  await expect(fills.getByRole('status')).toContainText('This is the chart people show')
  await page.keyboard.press('End')
  await expect(fills.getByRole('status')).toContainText('lost')
  const weights = page.locator(`${lab('dhs-weights')}[data-live]`)
  await weights.getByRole('slider').focus()
  await page.keyboard.press('End')
  await expect(weights.getByRole('status')).toContainText('the town says 12%')
  await close()
})

test('the best of fifty: another can be chosen without a mouse, and the kept months open once', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, EXHIBITS)
  const room = page.locator(`${lab('fxil-overfit')}[data-live]`)
  await expect(room.getByRole('status')).toContainText('The best of 50')
  await room.getByRole('button', { name: 'Pick another' }).press('Enter')
  await expect(room.getByRole('status')).toContainText('Number 2 of 50')
  await room.locator('[data-plot]').click({ position: { x: 200, y: 60 } })
  await room.getByRole('button', { name: 'Trust the bright one' }).click()
  await expect(room.getByRole('status')).toContainText('Before:')
  await expect(room.getByRole('button', { name: 'Trust the bright one' })).toBeDisabled()
  await room.getByRole('button', { name: 'Draw new ones' }).click()
  await expect(room.getByRole('button', { name: 'Trust the bright one' })).toBeEnabled()
  await close()
})

test('the ledger refuses a second look, and shows a changed past', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, EXHIBITS)
  const room = page.locator(`${lab('fxil-ledger')}[data-live]`)
  await expect(room.getByRole('listitem')).toHaveCount(1)
  for (const name of ['Freeze it', 'Take the key', 'Look at the result']) await room.getByRole('button', { name }).click()
  await expect(room.getByRole('listitem')).toHaveCount(4)
  await room.getByRole('button', { name: 'Open the months again' }).click()
  await expect(room.getByRole('status')).toContainText('Refused')
  await room.getByRole('button', { name: 'Rewrite the past' }).click()
  await expect(room.locator('[data-broken]')).toHaveCount(4)
  await close()
})

test('choices and bars answer without a script', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, EXHIBITS, { javaScriptEnabled: false })
  const timing = page.locator(lab('dhs-timing'))
  await expect(timing.getByText('That school alone would have done it')).toBeVisible()
  await expect(timing.getByText('no model can tell them apart')).toBeHidden()
  await timing.getByRole('radio', { name: /only knows today/ }).check()
  await expect(timing.getByText('no model can tell them apart')).toBeVisible()
  await expect(timing.getByText('That school alone would have done it')).toBeHidden()
  const gate = page.locator(lab('dhs-gate'))
  for (const box of await gate.getByRole('checkbox').all()) await box.check()
  await expect(gate.getByText('All four bars are up')).toBeVisible()
  const models = page.locator(lab('axiis-models'))
  for (const box of await models.getByRole('checkbox').all()) await box.uncheck()
  await expect(models.getByText('No model is left')).toBeVisible()
  // A control that needs the script is not offered.
  await expect(page.getByRole('slider')).toHaveCount(0)
  await close()
})

for (const width of [320, 390, 768] as const) {
  for (const path of ['demo-exhibits', 'demo-blocks']) {
    test(`the ${path} page fits ${width} px`, async ({ browser }) => {
      const { page, close } = await openPage(browser, width, `/projects/demo-flagship-two/${path}`)
      await page.waitForSelector('html[data-enhanced]')
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      await close()
    })
  }
}

test('the last one on the shelf: sold twice, then never again with the rule', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, EXHIBITS)
  const room = page.locator(`${lab('realmall-last-one')}[data-live]`)
  await expect(room.getByRole('status')).toContainText('sold two of the only one')
  await room.getByRole('slider').focus()
  await page.keyboard.press('End')
  await expect(room.getByRole('status')).toContainText('This time it works')
  await page.keyboard.press('Home')
  await room.getByRole('checkbox', { name: 'Look and take in one move' }).check()
  await expect(room.getByRole('status')).toContainText('One object, one owner')
  await close()
})

test('publishing and reading: the first no ends the questions, and skipping the screen changes nothing', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, EXHIBITS)
  const desk = page.locator(`${lab('renz-desk')}[data-live]`)
  await desk.getByRole('radio', { name: 'Someone who may publish them' }).check()
  await expect(desk.getByRole('status')).toContainText('can never stand in for finished work')
  await desk.getByRole('radio', { name: 'A photograph, rights written down' }).check()
  await expect(desk.getByRole('status')).toContainText('Published.')
  await desk.getByRole('checkbox', { name: /second factor/ }).uncheck()
  await desk.getByRole('checkbox', { name: /skip the screen/ }).check()
  await expect(desk.getByRole('status')).toContainText('Skipping the screen made no difference')
  await expect(desk.locator('[data-answer="unasked"]')).toHaveCount(3)
  const reader = page.locator(`${lab('princehq-reader')}[data-live]`)
  await expect(reader.getByRole('status')).toContainText('Page not found')
  await reader.getByRole('radio', { name: 'published and public' }).check()
  await expect(reader.getByRole('status')).toContainText('Here it is')
  await close()
})

test('the scale weighs what this page really sent, and finds no cookie', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, EXHIBITS)
  const scale = page.locator(`${lab('princehq-scale')}[data-live]`)
  await scale.getByRole('button', { name: 'Weigh it' }).click()
  await expect(scale.getByRole('status')).toContainText('Everything came from this address, and this page has set no cookie')
  for (const kind of ['page', 'style', 'script', 'font']) await expect(scale.locator(`[data-kind="${kind}"] b`), kind).toHaveText(/^\d+ KB$/)
  await close()
})

test('things to try leads to each exhibit where it stands', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/exhibits')
  await page.getByRole('link', { name: 'One key, used once' }).click()
  await expect(page).toHaveURL(new RegExp(`${EXHIBITS}#`))
  const target = await page.evaluate(() => document.querySelector(location.hash)?.querySelector('[data-lab]')?.getAttribute('data-lab'))
  expect(target).toBe('fxil-ledger')
  await close()
})

test('a page explains the technical words it uses, and no others', async ({ browser }) => {
  const { page, close } = await openPage(browser, 390, '/projects/demo-flagship-two/demo-blocks')
  await page.getByText('One technical word on this page, explained').click()
  await expect(page.locator('details', { hasText: 'technical word on this page' }).locator('dl')).toContainText('A synthetic word with a synthetic meaning.')
  await expect(page.locator('main')).not.toContainText('Unused word')
  await page.getByRole('link', { name: 'Every word I explain' }).click()
  await expect(page.locator('#example-term')).toContainText('Used in Demo Flagship Two (synthetic): Every block of a room (synthetic)')
  await expect(page.locator('#unused-word')).not.toContainText('Used in')
  await close()
})
