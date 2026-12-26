import { expect, test } from '@playwright/test'

import { isUncovered, MENU_DESTINATIONS, openPage, VIEWPORTS, type Width } from './support'

// The frame on every page: header, navigation, the mobile menu, back-to-top
// (S1-V findings 4 and 6, S1-C1 Part C.3), in its Studio II form (S2 part A).

const WIDTHS = Object.keys(VIEWPORTS).map(Number) as Width[]
/** --studio-header and --studio-header-narrow (tokens.css): 76 px, 64 px at 720 px and below. */
const headerHeight = (width: number) => (width <= 720 ? 64 : 76)
// SHORT_SITE_NAME in SiteHeader.tsx (that module imports CSS, so it is not imported here).
const SHORT_SITE_NAME = 'PrinceHQ'

test.describe('header', () => {
  for (const width of WIDTHS) {
    test(`at ${width} px: the name stays on one line and every control is at least 44 × 44`, async ({ browser }) => {
      const { page, close } = await openPage(browser, width)
      await page.waitForSelector('html[data-enhanced]')

      const name = await page.locator('[data-header] a[href="/"]').evaluate((brand) => {
        const shown = [...brand.querySelectorAll('span')].filter(
          (span) => getComputedStyle(span).display !== 'none' && (span.textContent ?? '').trim() !== '',
        )
        const span = shown[0]
        return {
          count: shown.length,
          text: span?.textContent ?? '',
          lines: span?.getClientRects().length ?? 0,
          overflowing: span ? span.scrollWidth > span.clientWidth + 1 : false,
        }
      })
      expect(name.count).toBe(1)
      expect(name.lines).toBe(1)
      if (width < 420) expect(name.text).toBe(SHORT_SITE_NAME)

      // Every visible control of the header, as the visitor can reach it now.
      const small = await page.locator('[data-header]').evaluate((header) =>
        [...header.querySelectorAll('a[href], summary, button')]
          .filter((element) => !element.closest('details:not([open]) > :not(summary)'))
          .map((element) => ({ label: (element.textContent ?? '').trim(), box: element.getBoundingClientRect() }))
          .filter(({ box }) => box.width > 0 && box.height > 0 && box.bottom > 0)
          .filter(({ box }) => box.width < 44 || box.height < 44)
          .map(({ label, box }) => `${label}: ${Math.round(box.width)} × ${Math.round(box.height)}`),
      )
      expect(small).toEqual([])

      // Search keeps its visible label in its accessible name (WCAG 2.5.3).
      const search = page.locator('[data-header] [data-palette-open]')
      await expect(search).toHaveAccessibleName('Search')
      await expect(search).toHaveAttribute('aria-keyshortcuts', 'Control+K Meta+K')
      await close()
    })
  }

  test('the frost has the page to blur: nothing between it and the page is a backdrop root', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    await page.waitForSelector('html[data-enhanced]')
    await page.evaluate(() => window.scrollTo(0, window.innerHeight))
    const frost = await page.locator('[data-header]').evaluate((header) => {
      const roots: string[] = []
      for (let element: Element | null = header; element && element !== document.documentElement; element = element.parentElement) {
        const style = getComputedStyle(element)
        const root =
          style.viewTransitionName !== 'none' ||
          style.filter !== 'none' ||
          style.opacity !== '1' ||
          style.backdropFilter !== 'none' ||
          style.mixBlendMode !== 'normal' ||
          style.clipPath !== 'none' ||
          style.maskImage !== 'none'
        if (root) roots.push(element.tagName.toLowerCase())
      }
      return { roots, blur: getComputedStyle(header, '::before').backdropFilter }
    })
    expect(frost.roots).toEqual([])
    expect(frost.blur).toContain('blur(')
    await close()
  })

  test('above 1080 px: the links, then Search and Contact; the current page is marked', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, '/projects')
    const nav = page.locator('[data-header] nav[aria-label="Main"]')
    const links = await nav.locator('[data-menu-hover] > a, li:not(details li) > a').evaluateAll((anchors) =>
      anchors.map((anchor) => [anchor.textContent?.trim(), anchor.getAttribute('href')]),
    )
    expect(links).toEqual([
      ['Projects', '/projects'],
      ['Research', '/research'],
      ['Experience', '/experience'],
      ['Education', '/education'],
      ['Writing', '/writing'],
      ['About', '/about'],
      ['CV', '/cv'],
    ])
    await expect(nav.locator('a[aria-current]')).toHaveText('Projects')
    await expect(page.locator('[data-header] [data-palette-open]')).toBeVisible()
    // getByRole leaves out the closed mobile menu's own Contact link.
    await expect(page.locator('[data-header]').getByRole('link', { name: 'Contact', exact: true })).toBeVisible()
    await close()
  })

  for (const javaScript of [true, false]) {
    test(`a panel opens from its arrow and closes ${javaScript ? 'with Escape, giving the focus back' : 'from the arrow'} (${javaScript ? 'with' : 'without'} JavaScript)`, async ({ browser }) => {
      const { page, close } = await openPage(browser, 1440, '/about', { javaScriptEnabled: javaScript })
      if (javaScript) await page.waitForSelector('html[data-enhanced]')
      const toggle = page.locator('summary[aria-label="More in Projects"]')
      const panel = page.locator('[data-menu-hover]', { has: toggle }).locator('details')
      await toggle.focus()
      await page.keyboard.press('Enter')
      await expect(panel).toHaveAttribute('open', '')
      const project = panel.getByRole('link', { name: /Demo Flagship/ }).first()
      await expect(project).toBeVisible()
      if (javaScript) {
        await page.keyboard.press('Escape')
        await expect(toggle).toBeFocused()
      } else {
        await page.keyboard.press('Enter')
      }
      await expect(panel).not.toHaveAttribute('open', '')
      await close()
    })
  }

  test('a panel opens under a resting mouse and closes after it has left', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, '/about')
    await page.waitForSelector('html[data-enhanced]')
    const entry = page.locator('[data-menu-hover]').first()
    await entry.locator('> a').hover()
    await expect(entry.locator('details')).toHaveAttribute('open', '')
    await page.mouse.move(700, 880)
    await expect(entry.locator('details')).not.toHaveAttribute('open', '')
    await close()
  })

  test('a page below a header link marks that link', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, '/skills')
    await expect(page.locator('[data-header] nav[aria-label="Main"] a[aria-current]')).toHaveText('Education')
    await close()
  })

  test('at 1080 px and below: only Search, Contact and the menu', async ({ browser }) => {
    const { page, close } = await openPage(browser, 768)
    await expect(page.locator('[data-header] nav[aria-label="Main"]')).toBeHidden()
    await expect(page.locator('[data-header] [data-palette-open]')).toBeVisible()
    await expect(page.locator('[data-header]').getByRole('link', { name: 'Contact', exact: true })).toBeVisible()
    await expect(page.locator('[data-header] details[data-menu-modal] summary')).toBeVisible()
    await close()
  })
})

test.describe('mobile menu', () => {
  for (const width of [320, 390] as const) {
    for (const javaScript of [true, false]) {
      test(`at ${width} px ${javaScript ? 'with' : 'without'} JavaScript: the panel fills the screen and every destination is reachable`, async ({
        browser,
      }) => {
        const { page, close } = await openPage(browser, width, '/', { javaScriptEnabled: javaScript })
        if (javaScript) await page.waitForSelector('html[data-enhanced]')
        const menu = page.locator('[data-header] details[data-menu-modal]')
        await menu.locator('summary').click()
        await expect(menu).toHaveAttribute('open', '')

        const panel = menu.locator(':scope > :not(summary)')
        const box = await panel.boundingBox()
        expect(box).not.toBeNull()
        if (box) {
          expect(Math.abs(box.y - headerHeight(width))).toBeLessThanOrEqual(1)
          expect(Math.abs(box.height - (VIEWPORTS[width].height - headerHeight(width)))).toBeLessThanOrEqual(2)
        }

        for (const href of MENU_DESTINATIONS) {
          const link = panel.locator(`a[href="${href}"]`)
          await expect(link, href).toHaveCount(1)
          await link.scrollIntoViewIfNeeded()
          // Wholly inside the panel, to the pixel (scrolling snaps to whole pixels).
          const [inner, outer] = await Promise.all([link.boundingBox(), panel.boundingBox()])
          expect(inner && outer, href).toBeTruthy()
          if (inner && outer) {
            expect(inner.y, href).toBeGreaterThanOrEqual(outer.y - 1)
            expect(inner.y + inner.height, href).toBeLessThanOrEqual(outer.y + outer.height + 1)
          }
          expect(await isUncovered(page, `[data-header] details[data-menu-modal] a[href="${href}"]`), href).toBe(true)
        }

        // The last destination, at the bottom of the panel, works when chosen.
        const last = MENU_DESTINATIONS.at(-1) ?? '/'
        await panel.locator(`a[href="${last}"]`).click()
        await expect(page).toHaveURL(new RegExp(`${last}$`))
        await close()
      })
    }
  }
})

test('back to top: appears after one screen, returns to the top and moves focus to the content', async ({ browser }) => {
  const { page, close } = await openPage(browser, 390)
  await page.waitForSelector('html[data-enhanced]')
  const button = page.locator('[data-back-to-top]')
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2))
  await expect(button).toHaveAttribute('data-visible', '')
  await expect(button).toBeVisible()
  await button.click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('main')
  await close()
})

test('the section tabs stay under the header and mark the part being read', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/experience')
  await page.waitForSelector('html[data-enhanced]')
  const tabs = page.locator('nav[data-tabs="spy"]')
  await tabs.getByRole('link', { name: 'The journey' }).click()
  await expect(page).toHaveURL(/#journey$/)
  await expect(tabs.locator('[aria-current="location"]')).toHaveText('The journey')
  // The heading is not under the bars, and the bar sits right below the header.
  const [heading, bar] = await Promise.all([page.locator('#journey').boundingBox(), tabs.boundingBox()])
  expect(bar?.y).toBe(headerHeight(1440))
  expect(heading?.y ?? 0).toBeGreaterThanOrEqual((bar?.y ?? 0) + (bar?.height ?? 0))
  await close()
})

test('the old addresses lead to the new ones, with their query', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/ask?q=demo')
  expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe('/search?q=demo')
  for (const [from, to] of [
    ['/record', '/experience'],
    ['/record/demo-engineer', '/experience/demo-engineer'],
    ['/archive', '/credentials'],
    ['/correspondence', '/contact'],
  ]) {
    await page.goto(from)
    expect(new URL(page.url()).pathname, from).toBe(to)
  }
  await close()
})

test('until the site has an address it asks not to be listed, and every page has its card', async ({ page, request }) => {
  // The browser tests run without SITE_URL; what changes with one is in tests/unit/share.test.ts.
  expect(await (await request.get('/robots.txt')).text()).toBe('User-agent: *\nDisallow: /\n')
  expect((await request.get('/sitemap.xml')).status()).toBe(404)
  const home = await page.goto('/')
  expect(home?.headers()['x-robots-tag']).toBe('noindex')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
  const card = await request.get('/share/projects/demo-public-flagship.png')
  expect([card.status(), card.headers()['content-type']]).toEqual([200, 'image/png'])
  // A private page has no card, and neither has an address that is no page.
  for (const path of ['projects/demo-private-flagship', 'projects/nothing-here', 'admin']) expect((await request.get(`/share/${path}.png`)).status(), path).toBe(404)
})
