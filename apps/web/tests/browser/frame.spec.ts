import { expect, test } from '@playwright/test'

import { isUncovered, MENU_DESTINATIONS, openPage, VIEWPORTS, type Width } from './support'

// The frame on every page: header, menus, the mobile menu, back-to-top
// (S1-V findings 4 and 6, S1-C1 Part C.3).

const WIDTHS = Object.keys(VIEWPORTS).map(Number) as Width[]
const HEADER_HEIGHT = 72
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

  test('desktop menus: one open at a time, Escape closes and returns focus', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    await page.waitForSelector('html[data-enhanced]')
    const menus = page.locator('[data-header] nav[aria-label="Main"] details[data-menu]')
    const work = menus.nth(0)
    const record = menus.nth(1)

    await work.locator('summary').click()
    await expect(work).toHaveAttribute('open', '')
    await expect(work.locator('a[href="/work"]')).toBeVisible()

    await record.locator('summary').click()
    await expect(record).toHaveAttribute('open', '')
    await expect(work).not.toHaveAttribute('open', '')

    await page.keyboard.press('Escape')
    await expect(record).not.toHaveAttribute('open', '')
    await expect(record.locator('summary')).toBeFocused()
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
          expect(Math.abs(box.y - HEADER_HEIGHT)).toBeLessThanOrEqual(1)
          expect(Math.abs(box.height - (VIEWPORTS[width].height - HEADER_HEIGHT))).toBeLessThanOrEqual(2)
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
