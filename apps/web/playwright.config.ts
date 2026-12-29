import { defineConfig } from '@playwright/test'

// Browser checks (ADR-0016). They drive the laptop's installed Microsoft Edge
// (channel 'msedge'), so no browser is downloaded, against a server that is
// already running. CI does not run them yet: the site needs a database.
//
//   From apps/web, with the production server on port 3100:
//   BASE_URL=http://localhost:3100 pnpm test:browser
const baseURL = process.env.BASE_URL ?? 'http://localhost:3100'

export default defineConfig({
  testDir: './tests/browser',
  // One page at a time: the checks share one local server and its database.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  outputDir: 'test-results',
  // The pictures each kind of page is compared with (pictures.spec.ts), where all synthetic evidence is kept.
  snapshotPathTemplate: '{testDir}/../../../../docs/assets/screenshots/design/reference/{arg}{ext}',
  use: {
    baseURL,
    channel: 'msedge',
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
})
