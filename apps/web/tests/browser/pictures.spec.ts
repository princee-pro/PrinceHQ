import { expect, test } from '@playwright/test'

// How each kind of page looks, compared with the last approved picture
// (DESIGN.md §8). The pictures are made from the synthetic seed only. Letters
// are drawn a little differently on every system, so they are compared where
// they were made: on Linux, against a freshly seeded database.
//
//   After an approved change of the design:  pnpm test:browser pictures --update-snapshots
test.skip(process.platform !== 'linux', 'the approved pictures were made on Linux')

const KINDS: [name: string, path: string][] = [
  ['home', '/'],
  ['library', '/projects'],
  ['project', '/projects/demo-public-flagship'],
  ['project-page', '/projects/demo-flagship-two/demo-blocks'],
  ['research', '/research'],
  ['publication', '/research/demo-investigation'],
  ['long-title', '/research/demo-long-title'],
  ['cv', '/cv'],
  ['experience', '/experience'],
  ['certificate', '/credentials/demo-course-one'],
  ['skills', '/skills'],
  ['article', '/writing/demo-note-one'],
]

for (const [width, height] of [[1366, 1300], [390, 1500]] as const) {
  for (const [name, path] of KINDS) {
    test(`${name} at ${width} px looks as approved`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(path, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      await expect(page).toHaveScreenshot(`${name}-${width}.png`, { maxDiffPixelRatio: 0.004, animations: 'disabled' })
    })
  }
}
