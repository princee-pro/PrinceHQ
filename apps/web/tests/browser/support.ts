import { test, type Browser, type BrowserContextOptions, type Page } from '@playwright/test'

import { CONTACT_HREF, isNavGroup, PRIMARY_NAV, SEARCH_HREF } from '../../src/content/navigation'

// Shared pieces of the browser checks (ADR-0016, DESIGN.md §10).

/** The required viewports (DESIGN.md §10). */
export const VIEWPORTS = {
  320: { width: 320, height: 720 },
  390: { width: 390, height: 844 },
  768: { width: 768, height: 1024 },
  1440: { width: 1440, height: 900 },
  1920: { width: 1920, height: 1080 },
} as const

export type Width = keyof typeof VIEWPORTS

/** Every destination of the main navigation, as the mobile menu must offer it. */
export const MENU_DESTINATIONS: string[] = [
  ...PRIMARY_NAV.flatMap((entry) => (isNavGroup(entry) ? entry.links.map((link) => link.href) : [entry.href])),
  SEARCH_HREF,
  CONTACT_HREF,
]

export async function openPage(
  browser: Browser,
  width: Width,
  path = '/',
  options: BrowserContextOptions = {},
): Promise<{ page: Page; close: () => Promise<void> }> {
  const { baseURL } = test.info().project.use
  const context = await browser.newContext({ baseURL, viewport: VIEWPORTS[width], ...options })
  const page = await context.newPage()
  await page.goto(path)
  return { page, close: () => context.close() }
}

/** Whether the element's centre is the top-most thing there: nothing covers it. */
export function isUncovered(page: Page, selector: string, index = 0): Promise<boolean> {
  return page.evaluate(
    ({ selector, index }) => {
      const element = document.querySelectorAll(selector)[index]
      if (!element) return false
      const box = element.getBoundingClientRect()
      const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      return top !== null && (top === element || element.contains(top))
    },
    { selector, index },
  )
}

/** Scrolls through the page once, so every scroll reveal has run, then back to the top. */
export async function revealAll(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 60))
    }
    window.scrollTo(0, 0)
  })
  // The longest reveal is --dur-reveal-2 (500 ms) plus at most five staggers.
  await page.waitForTimeout(900)
}
