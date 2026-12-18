# S1 report: Strata / Studio foundation and homepage (S1, with the S1-C1 corrections)

| Field | Value |
| --- | --- |
| Agent (tool and model) | Claude Code, Claude Opus 5.5 (`claude-opus-5-5`), for S1-C1. S1's three commits (`53cf2ab`, `38334e3`, `733da8e`, 2026-12-17) came from an earlier session that wrote no report; this report describes S1 from those commits and the S1-V review. |
| Phase | T2, Experience: wave S1 (ADR-0015), correction round 1 of at most 3 (design-loop.md §1) |
| Date | 2026-12-18 |
| Starting state | `task/S1-C1` at `6bb08cd` (S1's commits and the S1-V review, with `main` at `309c670` merged in) |
| Ending state | `task/S1-C1`: the commit that adds this report, on top of `5a248fd`; draft pull request #10 |
| Overall status | **Implemented.** Every S1-V finding (F1 to F7) has a fix and a test. Acceptance is for S1-C1-V and the architect. |

## Summary

S1 built the Strata / Studio foundation:
- the design tokens and a contrast test;
- the `home` global the owner controls;
- the public media route and the search index;
- the site frame (header, menus, footer, search palette, back-to-top);
- the homepage;
- one external enhancement module, `/enhance/index.js`.

S1-V found seven problems, and the full gate failed on a database without S1's schema. S1-C1:
- gave the Neon `dev` branch S1's schema, with the owner's authorization for the data loss;
- fixed F1 to F6 (search freshness, physical media containment, missing tests, the mobile menu, the AXIIS scroll region, the Search control's name and target sizes);
- redesigned the homepage showcases as copy-first panels with compact, labelled previews (F7);
- applied the DESIGN.md §3.2 surface sequence;
- kept the header name to one line;
- made the hero's synthetic stand-in visible.

It added Playwright and axe browser checks, unit and integration regressions, and the S1 §8 smoke checks, which run under Windows PowerShell 5.1. It also fixed one defect S1-V did not record: the header's frost never blurred.

Visitor action and reference (`.agents/skills/princehq-design/SKILL.md`):
- **Visitor action:** open a flagship project from the homepage.
- **Reference:** Awwwards, "give a flagship room to breathe": the project's name and action come before a distinct visual preview.

## Part A: a database the build can use

Run one step after another, from the worktree root:

1. **`pnpm install --frozen-lockfile`:** exit 0, 1m 18s.
2. **`PORT=3100 pnpm dev`, then `/` opened once.** Payload's schema push first stopped at drizzle-kit's question "Is enum_home_focus_items_target enum created or renamed from another enum?". It offered `enum__projects_v_version_climate` and `enum_projects_climate` as rename sources. These are leftovers of the archived P2-04 branch: `climate` appears nowhere in `apps/web/src` (`git grep -i climate` finds nothing).
   - A background process cannot take keyboard input, so a small relay script, kept in the session's scratch folder and not committed, passed the answers through.
   - I answered "create" for each new S1 enum and table.
   - Payload then asked, verbatim:

```
Warnings detected during schema push:
· You're about to delete projects_blocks_lineage_stages table with 3 items
· You're about to delete projects_blocks_lineage table with 1 items
· You're about to delete _projects_v_blocks_lineage table with 1 items
· You're about to delete _projects_v_blocks_lineage_stages table with 3 items
· You're about to delete climate column in projects table with 9 items
· You're about to delete version_climate column in _projects_v table with 39 items
DATA LOSS WARNING: Possible data loss detected if schema is pushed.
Accept warnings and push schema to database? » (y/N)
```

   - As the task requires, I answered **no**: Payload exited with nothing pushed, and I reported the exact text to the owner.
   - **The owner chose "Accept the deletion".** Only these P2-04 leftovers on Neon `dev` were affected; production was not touched.
   - On the third run, with the same "create" answers, the same six warnings appeared and I answered yes. The log then shows `GET / 200 in 4.7min`.
3. **`pnpm seed`:** "seed: synthetic demo content is in place (organizations=4 skills=5 projects=9 credentials=13 education=2 experience=3 notes=3 decision-records=3)", 3m 23s.
4. **`pnpm build`:** exit 0, "Compiled successfully in 35.9s". Free memory, sampled every 15 s, was 1.37, 0.34, 0.52, 0.81, 1.16 and 1.1 GB: one dip below 0.5 GB, where the stop condition needs two.

`payload migrate` was not run against `dev`.

## S1-V findings: fix, evidence, test

| # | Finding | Fix | Evidence | Test |
| --- | --- | --- | --- | --- |
| F1 | Search could serve withdrawn entries (ADR-0008 R3) | The [route](../../apps/web/src/app/(frontend)/search-index.json/route.ts) is `force-dynamic` and answers `Cache-Control: no-store`, so the index is built from the currently eligible records on every request. The palette in [`index.js`](../../apps/web/public/enhance/index.js) fetches the index again on every open, one request at a time, and keeps the previous results while the new ones load. | The build lists `ƒ /search-index.json`. Smoke: "GET /search-index.json is no-store", "GET /search-index.json contains no private seed value". | Integration `studio.int.test.ts`: "lists published, public records only, as four fields each, never stored", "drops a record from the very next response once it is made private", "… once it is unpublished". Browser `palette.spec.ts`: each open fetches again, one request at a time, and the previous results stay while it loads. |
| F2 | Media containment was only lexical | `readContainedFile` in [`media.ts`](../../apps/web/src/server/public-data/media.ts): `lstat` refuses a symbolic link, a junction or anything that is not a regular file; then the `realpath` of the file must lie inside the `realpath` of the media folder. | The 404s for every refusal are identical. | Unit `media-containment.test.ts`: 7 passed, 3 skipped. The skipped cases need file symbolic links, which this Windows account may not create (see Known limitations). |
| F3 | Missing S1 tests | Added; listed in the Test column of every row. | — | Unit `home-read.test.ts` (9): the Home projection's explicit select, `overrideAccess: false` and `draft: false`; no private markers or file names; the portrait rules; eligible featured projects only. Integration `studio.int.test.ts` (13): the media eligibility matrix through the route, `getHome()` published against draft, and search eligibility and withdrawal. Browser suite: 42 tests. |
| F4 | Mobile menu panel 129 px high | The header's `backdrop-filter` made the header the containing block of the fixed panel. The frost moved to `.header::before`. The panel is `100dvh` (with a `100vh` fallback) minus the header, and scrolls within itself (`overflow-y: auto`, `overscroll-behavior: contain`). | [390 before](../assets/screenshots/S1-C1/390-menu-open-before.png), [390 after](../assets/screenshots/S1-C1/390-menu-open-after.png), [320](../assets/screenshots/S1-C1/320-menu-open.png), [without JavaScript](../assets/screenshots/S1-C1/390-no-js-menu-open.png) | `frame.spec.ts`, at 320 and 390 px, with and without JavaScript: the panel starts at the header's foot and fills the viewport below it; every destination lies inside the panel and is uncovered; the last destination works. |
| F5 | AXIIS scroll region not keyboard-focusable | [`AxiisArchitecture.tsx`](../../apps/web/src/exhibits/axiis-architecture/AxiisArchitecture.tsx): `role="region"`, `aria-labelledby` the exhibit's heading, `tabIndex={0}`; a `:focus-visible` outline in `architecture.module.css`. | [Focused region](../assets/screenshots/S1-C1/1440-axiis-region-focus.png) | `accessibility.spec.ts`: a named region that takes focus, with an outline of at least 2 px. axe: no violation. |
| F6 | Search's name did not contain its visible label; targets under 44 px | [`SiteHeader.tsx`](../../apps/web/src/components/studio/SiteHeader.tsx): no `aria-label`, so the visible "Search" is the name; the shortcut hint is hidden from assistive technology, and the enhancement layer sets `aria-keyshortcuts="Control+K Meta+K"`. Header controls are at least 44 × 44 px, and the palette's fallback link at least 44 px high. | [Header at 390](../assets/screenshots/S1-C1/390-top.png) | `frame.spec.ts`, at 320, 390, 768, 1440 and 1920 px: the accessible name "Search", `aria-keyshortcuts`, and every visible header control at least 44 × 44. `palette.spec.ts`: the fallback link is at least 44 px high. |
| F7 | Showcase copy sat low beside tall exhibits | Part C: copy-first panels with compact previews (below). | AXIIS at 1440, [before](../assets/screenshots/S1-C1/1440-flagship-axiis-before.png) and [after](../assets/screenshots/S1-C1/1440-flagship-axiis-after.png); FXIL at 1440, [before](../assets/screenshots/S1-C1/1440-flagship-fxil-before.png) and [after](../assets/screenshots/S1-C1/1440-flagship-fxil-after.png); AXIIS at 390, [before](../assets/screenshots/S1-C1/390-flagship-axiis-before.png) and [after](../assets/screenshots/S1-C1/390-flagship-axiis-after.png); FXIL at 390, [before](../assets/screenshots/S1-C1/390-flagship-fxil-before.png) and [after](../assets/screenshots/S1-C1/390-flagship-fxil-after.png) | `homepage.spec.ts`: at 1440 × 900 the copy starts at most 64 px below the panel's top, title and action are in view together, and the preview is labelled and at most 560 px high; on a phone the copy and action come before the preview; previews keep their proportion at five widths; no homepage band holds an exhibit. |

## Part C: design corrections

1. **Previews, not exhibits (DESIGN.md §3.1).**
   - [`AxiisPreview`](../../apps/web/src/components/studio/previews/AxiisPreview.tsx): the real layers as stacked bands, up to three modules each, and the approval gate.
   - [`FxilPreview`](../../apps/web/src/components/studio/previews/FxilPreview.tsx): the seven research stages on one rail, each with its status, and no chart.
   - [`PrinceHqPreview`](../../apps/web/src/components/studio/previews/PrinceHqPreview.tsx): for the paper feature band, the review-and-merge workflow on one rail, with the owner's two steps filled. From 640 px the workflow's rule stands beside the rail, quoted from the ledger's data.
   - Each draws from its exhibit's own data, has no heading, does not scroll, and is labelled "Illustration", with a fuller description for screen readers.
   - Each keeps a fixed proportion, 3:4 on a phone and 5:4 from 640 px, never above 560 CSS pixels high. Its content is drawn to fit, which the browser checks measure.
   - On a phone, the AXIIS modules and the FXIL status words are read by screen readers but not drawn. Begun stages are filled and gated ones dashed, so the markers do not rely on colour alone.
   - The full exhibits stay on `/work/[slug]`. The panels' facts (role, status, main stack) come from the project's public fields; `role` and `stack` were added to the showcase projection's explicit select.
2. **Surfaces (§3.2).** Hero and focus dark; flagships dark; the PrinceHQ feature paper; capabilities paper; record dark; credentials dark; contact paper; footer dark. A browser test asserts the order.
3. **The header's name (§3.3).** It never wraps (`white-space: nowrap`, with an ellipsis as the last resort). Below 420 px the header shows the mark and "PrinceHQ"; the full name stays in the title and the footer. Browser check at five widths.
4. **The hero stand-in.** The seed now draws a light field with dark contour lines round the focal point, and chooses the soft scrim. The dimming and scrim tokens are unchanged. `contrast.test.ts` already assumes a white pixel behind the hero text at every scrim strength (DESIGN.md §2.2), so a lighter stand-in cannot lower the text's contrast. [Before](../assets/screenshots/S1-C1/1440-top-before.png) and [after](../assets/screenshots/S1-C1/1440-top.png).
5. **The header frost** (found during S1-C1). The header carried the page transition's `view-transition-name`, and an element with one is a backdrop root. Its frost therefore dimmed the page but never blurred it; S1-V's own screenshots show sharp text under the header. The name moved to the inner bar, which still holds still across page transitions. `frame.spec.ts` fails if anything between the frost and the page becomes a backdrop root.

## Gates

Each gate ran on its own, never two at once, from the worktree root unless stated. They ran in the order below, except that typecheck and lint ran again last, on `5a248fd`, after the final preview changes. Those results are the ones given here.

1. **`pnpm typecheck`** (`next typegen`, `tsc --noEmit`, and `tsc` for the enhancement module), on `5a248fd`: exit 0, "✓ Types generated successfully".
2. **`pnpm lint`**, on `5a248fd`: exit 0, "✖ 16 problems (0 errors, 16 warnings)". The warnings are in the migrations, as before: 8 × "'payload' is defined but never used" and 8 × "'req' is defined but never used".
3. **`pnpm test`** (unit and integration, against Neon `dev`), started 15:24:43 on `6720142`:

   ```
    Test Files  25 passed (25)
         Tests  366 passed | 4 skipped (370)
      Duration  1964.93s (tests 98%, import 2%)
   ```

   - Exit 0, with no dropped-connection failure, so no isolated rerun was needed.
   - The 4 skipped tests need file symbolic links, which this Windows account may not create: the 3 in `media-containment.test.ts` and "refuses a linked media file" in `content-package.test.ts`.
   - The log has three "ERROR: revalidatePath failed" lines. They come from `src/hooks/revalidate.ts`, which logs and carries on: outside a Next.js request, `revalidatePath` throws. They are not test failures.
   - The commits after `6720142` change only homepage components, their CSS, the browser tests and the evidence. No unit or integration test imports any of them (checked with `grep`).
4. **`pnpm build`:** exit 0 in 29 s, "✓ Compiled successfully in 3.9s", "✓ Generating static pages using 7 workers (29/29) in 7.0s", `ƒ /search-index.json`. Free memory was 1.28 and 1.14 GB. This is the second gate build: the first (exit 0 in 28 s; 1.25 and 1.22 GB free) came before the preview-cap fix (see Problems encountered).
5. **`PORT=3100 pnpm start`**, from `apps/web`: "✓ Ready in 827ms".
6. **Smoke test**, under Windows PowerShell 5.1.26100.10248: `powershell -ExecutionPolicy Bypass -File apps/web/scripts/smoke-test.ps1 -BaseUrl http://localhost:3100`. Exit 0, 263 PASS, 0 FAIL, "all checks passed". The S1 §8 checks among them:
   - "has no inline script of its own" on 29 pages;
   - "navigation link … -> 200" for all 12 links in the header and footer;
   - "GET /enhance/index.js is JavaScript", "the homepage loads /enhance/index.js as a module";
   - "GET / renders without JavaScript: has …", for 7 markers;
   - "GET /search-index.json is no-store", "… lists entries", "… contains no private seed value";
   - "GET /media/1/hero-1920 -> 200 image/webp".
7. **`BASE_URL=http://localhost:3100 pnpm test:browser`**, from `apps/web`, in Microsoft Edge: exit 0, "42 passed (1.4m)".

After the gates, `node scripts/capture-evidence.mjs ../../docs/assets/screenshots/S1-C1` (from `apps/web`) exited 0. Claude Code then stopped the server because the machine was running low on memory (see Known limitations).

## Measured sizes

| What | Measured | Budget (DESIGN.md) |
| --- | --- | --- |
| `/enhance/index.js` | 23,680 B raw; 6,821 B gzip -9; 5,814 B brotli; served gzip-encoded | At most 25 KB compressed for the enhancement layer |
| Hero image (synthetic stand-in, WebP) | `hero-390` 10,764 B; `hero-768` 22,124 B; `hero-1440` 44,688 B; `hero-1920` 60,188 B | At most 90 KB at 390 px and 180 KB at 1440 px |
| Lighthouse, mobile, `/`, three runs (**lab**) | Median of three runs: score 89; FCP 2,155 ms; **LCP 3,375 ms**; TBT 0 ms; CLS 0; Speed Index 2,598 ms. The runs scored 88, 90 and 89, with LCP 3,496, 3,345 and 3,375 ms. Settings: Lighthouse 13.5.0 in Edge 158 headless; mobile; simulated throttling (150 ms RTT, 1.6 Mbps, 4× CPU). Measured on the application code of `eed7c41`, before the header-frost fix and the feature-preview change (see Known limitations). | LCP at most 2.5 s and CLS at most 0.1, at the field's 75th percentile |

## Commands executed

The directory is stated for each; outputs are quoted in the sections above and in Gates.

- Worktree root:
  - `pnpm install --frozen-lockfile`;
  - `PORT=3100 pnpm dev`, three times (Part A);
  - `pnpm seed`, three times: Part A, then twice for the redrawn stand-in, each "synthetic demo content is in place" with exit 0;
  - `pnpm build`, five times, every one exit 0;
  - `pnpm typecheck`, `pnpm lint`, `pnpm test`.
- `apps/web`:
  - `pnpm add -D` of the three browser-test dependencies at exact versions. The output included "Lockfile passes supply-chain policies" and deprecation notices for packages already in the tree;
  - `pnpm exec vitest run <file>` on each new unit and integration file while it was written;
  - `PORT=3100 pnpm start`;
  - `BASE_URL=http://localhost:3100 pnpm test:browser`;
  - `node scripts/capture-evidence.mjs ../../docs/assets/screenshots/S1-C1`.
- Worktree root, under Windows PowerShell 5.1.26100: `powershell -ExecutionPolicy Bypass -File apps/web/scripts/smoke-test.ps1 -BaseUrl http://localhost:3100`.
- Scratch folder, three times: `lighthouse http://localhost:3100/ --only-categories=performance --form-factor=mobile --chrome-path="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --chrome-flags="--headless=new" --no-enable-error-reporting --output=json --output-path=<scratch>/lh/run<i>.json --quiet`. Lighthouse 13.5.0 was already installed globally.

## Dependencies added (development only)

| Package | Version | Licence | Published | Note |
| --- | --- | --- | --- | --- |
| `@playwright/test` | 1.66.0 | Apache-2.0 | 2026-12-10 | 1.66.1 (2026-12-17) was still inside pnpm's cooling period |
| `@axe-core/playwright` | 4.14.1 | MPL-2.0 | 2026-11-24 | |
| `axe-core` | 4.14.1 | MPL-2.0 | 2026-11-16 | |

They pull in `playwright` and `playwright-core` 1.66.0 (Apache-2.0). There are no runtime dependencies. The browser is the installed Microsoft Edge (`channel: 'msedge'`); no browser was downloaded.

## Tests

| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Typecheck (`pnpm typecheck`) | Yes | exit 0 | 0 | — |
| Lint (`pnpm lint`) | Yes | 0 errors | 0 | 16 warnings, all in the migrations |
| Unit and integration (`pnpm test`) | Yes | 366 | 0 | 4 skipped: they need file symbolic links, which this Windows account may not create |
| Build (`pnpm build`) | Yes | exit 0 | — | — |
| Smoke (`smoke-test.ps1`, PowerShell 5.1) | Yes | 263 | 0 | — |
| Browser (`pnpm test:browser`, Edge) | Yes | 42 | 0 | — |
| axe (`capture-evidence.mjs`), `/` and `/work` at 390 and 1440 px | Yes | 0 violations | 0 | colour-contrast items axe could not decide, judged by hand under Design review |
| Lighthouse, mobile, lab | Yes, on `eed7c41` | — | — | Not run on the final build (Known limitations) |
| Field performance (LCP and CLS at p75) | No | — | — | Not executed: nothing is deployed |
| Screen reader, by hand | No | — | — | Not executed: no screen reader was driven in this session. axe and the browser checks cover names, roles and focus. |

## Files

From `git diff --name-status 6bb08cd..HEAD`.
- **Created:**
  - `apps/web/src/components/studio/previews/AxiisPreview.tsx`, `FxilPreview.tsx`, `PrinceHqPreview.tsx`, `previews.module.css`
  - `apps/web/tests/unit/media-containment.test.ts`, `home-read.test.ts`
  - `apps/web/tests/integration/studio.int.test.ts`
  - `apps/web/playwright.config.ts`
  - `apps/web/tests/browser/support.ts`, `frame.spec.ts`, `palette.spec.ts`, `homepage.spec.ts`, `accessibility.spec.ts`
  - `apps/web/scripts/capture-evidence.mjs`
  - `docs/assets/screenshots/S1-C1/` (36 files)
  - `docs/reports/S1-report.md`
- **Modified:**
  - `apps/web/src/app/(frontend)/search-index.json/route.ts`, `apps/web/src/app/(frontend)/page.tsx`
  - `apps/web/public/enhance/index.js`
  - `apps/web/src/components/studio/SiteHeader.tsx`, `frame.module.css`, `palette.module.css`, `Showcase.tsx`, `showcase.module.css`
  - `apps/web/src/exhibits/axiis-architecture/AxiisArchitecture.tsx`, `architecture.module.css`
  - `apps/web/src/server/public-data/media.ts`, `projects.ts`
  - `apps/web/src/seed/index.ts`
  - `apps/web/scripts/smoke-test.ps1`
  - `apps/web/package.json`, `pnpm-lock.yaml`
- **Removed:** no file. In `Showcase.tsx` and `showcase.module.css`, the homepage's `ExhibitArt` wrapper and its `.exhibit` and `.featureArt` styles went once nothing used them.
- **S1's own files** (71 under `apps/web`, from `git show --name-status 53cf2ab 38334e3 733da8e`):
  - the tokens and fonts;
  - the `home` global, its migration and the generated types;
  - the media and search-index routes and the public-data modules;
  - the `studio` components and the enhancement module;
  - the layouts of the public sections.

## Decisions made without explicit instruction

- **The PrinceHQ feature band shows a compact preview** (the workflow rail, with the workflow's rule beside it from 640 px), not the full ledger exhibit. DESIGN.md §3.3 lists "a full exhibit … inside a homepage panel" as an anti-pattern that fails review. §3.1 names previews for AXIIS and FXIL only, so this one is my design (see Deviations from DESIGN.md).
- **Phone previews are 3:4.** At 5:4 a phone-width box is too short to hold the bands or the seven stages legibly without clipping or scrolling. DESIGN.md asks for a fixed proportion, not a particular one.
- **The seed's stand-in and scrim.** The drawing is new and carries a new file name, so existing databases upload it on their next seed. The seed now chooses the soft scrim; the CSS tokens are unchanged.
- **`view-transition-name` moved from the header to its bar** (Part C, item 5).
- **`role` and `stack` added to the showcase projection** (public fields, in the explicit select) for the facts line.
- **The smoke test's inline-script check** (S1 §8, "unchanged from `main`"). It checks that every inline script on a page is Next.js's own (its chunk loader and its payload pushes, `self.__next_f`). It does not compare counts with `main`, because the number of payload pushes follows the page's content. A search of `apps/web/src` on `main` and on this branch finds no inline script written by the app. This branch adds only the external module.
- **A new evidence script,** `scripts/capture-evidence.mjs` (Playwright, Edge and axe; public pages only). `scripts/screenshots.ts` was left as it is: it drives Edge over the DevTools protocol for the Control Room and needs `/admin` reachable.
- **One-line disable of jsx-a11y's `no-noninteractive-tabindex`** on the AXIIS scroll region, with the reason inline. A scrollable region needs a focus stop to be panned by keyboard, which is S1-V's own fix for F5.

## Deviations from the task

- **Lighthouse ran from the Lighthouse 13.5.0 CLI driving Microsoft Edge 158 headless, not from the Edge DevTools panel,** which I cannot operate from this session. The mobile form factor and the simulated throttling are Lighthouse's defaults, as in DevTools. The owner can repeat the three runs in DevTools to confirm.
- **S1 §9's side-by-side comparisons with the prototype do not exist.** S1 did not produce them, and the prototype is outside this repository. S1-C1's evidence uses the S1-V images as "before", as S1-C1 directs.

## Security and privacy notes

- Nothing in `../owner-resources/`, `../content-workbench/` or `../secrets/`, and no `.env*` file, was opened.
- Outside this worktree, only the S1-V screenshots the task names (`platform\.scratch\reports\S1-V\`, synthetic) were read and copied.
- Every screenshot shows synthetic seed data and a generated texture: no photograph and no owner content.
- The CSP and its tests are unchanged. No inline script was added, and the enhancement layer is still one external module.
- The search index is `no-store`, built per request from eligible records only. The smoke and integration tests check that it carries no private or draft value.
- Media reads refuse links and any file whose real path leaves the media folder.
- The data loss on Neon `dev` was authorized by the owner before it happened (Part A).
- Lighthouse ran with error reporting off, against `localhost` only.
- The pre-commit guard (`core.hooksPath` = `.githooks`) ran on every commit.

## Problems encountered

- **drizzle-kit's interactive schema questions** could not be answered from a background process; a stdin relay answered them (Part A).
- **Windows PowerShell 5.1 and the smoke test.**
  - It cannot parse `??`.
  - It reads a script without a byte-order mark in the ANSI code page, so `©`, `·` and `–` are now built from `[char]` codes.
  - It drops an empty-string argument to a native program. curl's `--data ''` therefore lost its value, and the POST checks failed with an `[int]` cast error. The POSTs now send `Content-Length: 0` instead.
- **The first previews grew with their content.** At 320 px the measured width-to-height ratios ran from 0.27 to 1.17. The fixed-proportion test caught it, and the content was redrawn to fit.
- **The preview cap was in `rem`.** I wrote the 560 px limit as `35rem`, but the root font size is fluid (17 to 19 px). The flagship columns kept their previews under it; the wide feature column did not, and its preview measured 648 px at 1440 px. Measuring the new feature band before the browser run found it. The cap is now `560px`, and the proportion check covers the feature's preview, so a repeat fails the suite.
- **The feature preview's first draft left most of its box empty** at 1440 px: six short steps in the left quarter. The workflow's rule now fills the second column (Part C, item 1).
- **Sub-pixel scrolling in the mobile menu.** One link's visible share measured 0.9915 at 390 px, so the menu check now allows 1 px.
- **The header frost never blurred** (Part C, item 5).

## Known limitations

- **Lighthouse was not re-run on the final build.** After the gates and the evidence capture, Claude Code stopped the server because the machine was running low on memory, and its notice advised against restarting it. The three runs measured `eed7c41`. The later changes neither touch the hero nor add a script: the frost's `view-transition-name`, and a smaller preview in place of the ledger exhibit. Even so, Lighthouse on the final build is Unverified.
- **Lab LCP is above the 2.5 s field target** (see Measured sizes). The LCP element is the hero image: `hero-768`, a 22 KB WebP, discoverable in the HTML, `fetchpriority="high"` and not lazy. Lighthouse's breakdown is time to first byte 20 ms, load delay 12 ms, load duration 1,348 ms and render delay 74 ms. At the simulated 1.6 Mbps, 22 KB alone takes about 0.1 s, so the image most likely shares the link with the stylesheets, fonts and scripts. No field data exists yet: Unverified.
- **Link cases on this Windows account.** The three file-symbolic-link cases of `media-containment.test.ts` are skipped here, because creating a file link needs a privilege this account lacks. They run where links are permitted, for example on Linux.
- **A hard link inside the media folder is not detected.** It is a regular file whose real path lies inside the folder. Only someone with write access to the media folder could create one.
- **The smoke test's POST checks use the rate limit** of their synthetic clients for 10 minutes. A second smoke run against the same server inside that window fails those checks.
- **The browser checks do not run in CI;** they need a database and a running server.
- **The frost's blur is checked structurally**, not by pixel: no backdrop root, and a `blur()` backdrop filter.
- **Unchanged from S1, and noted by S1-V:** the mobile hero is `92svh` (desktop `100svh`), and Record → Skills links to `/about#skills-title`, as the S2 sequencing has it.

## Remaining work

- Measure LCP in the field once the site is deployed. If the field confirms the lab, lighten the hero's first paint (for example an AVIF variant, or a smaller first variant for phones).
- Run the browser checks in CI once CI has a database.

## What the verifier should check first

1. Search withdrawal end to end: the search cases in `studio.int.test.ts` and the refetch test in `palette.spec.ts`.
2. The mobile menu at 320 and 390 px, with and without JavaScript, by hand as well as through `frame.spec.ts`.
3. The three previews at 320, 390 and 1440 px against DESIGN.md §3.1, and that no homepage band holds an exhibit.
4. The data-loss authorization in Part A, and that `payload migrate` was not run against `dev`.
5. On a machine that may create file symbolic links: `pnpm exec vitest run tests/unit/media-containment.test.ts`, from `apps/web`, with no skipped cases.

## Recommended next actions

- S1-C1-V: re-verify, writing the independent scorecard before reading the self-scores below.
- Decide whether the PrinceHQ workflow preview belongs in DESIGN.md §3.1.

## Design review

These self-scores (design-loop.md §2–§3) were written after the browser checks and the evidence capture. The fresh-context reviewer should score before reading them.

| Critic | Score | Evidence |
| --- | ---: | --- |
| Composition | 3 | The panels lead with copy, title and action, and the previews keep one proportion ([AXIIS](../assets/screenshots/S1-C1/1440-flagship-axiis-after.png), [FXIL](../assets/screenshots/S1-C1/1440-flagship-fxil-after.png)). The surfaces alternate in the §3.2 order ([feature](../assets/screenshots/S1-C1/1440-surface-feature.png), [capabilities](../assets/screenshots/S1-C1/1440-surface-capabilities.png), [record](../assets/screenshots/S1-C1/1440-surface-record.png), [contact](../assets/screenshots/S1-C1/1440-surface-contact.png)). The panels are orderly rather than distinctive, and the previews' nested frames (plate, figure, band) are busier than they need to be. |
| Typography | 3 | One serif accent (the surname); mono for metadata and labels; the header name on one line at every width ([320](../assets/screenshots/S1-C1/320-top.png); [390 before](../assets/screenshots/S1-C1/390-top-before.png) and [after](../assets/screenshots/S1-C1/390-top.png)). Preview text steps down to the xs size on phones. |
| Motion | 3 | With reduced motion, nothing moves on scroll or under the pointer, and no transform animation runs (`homepage.spec.ts`; [390, reduced](../assets/screenshots/S1-C1/390-reduced-motion.png)). The header frost now blurs. |
| Originality | 3 | The previews draw each project's real structure (the AXIIS layers and gate, the FXIL stages, the PrinceHQ review workflow) in their own palettes, not as generic cards. The stand-in is plainly synthetic. Nothing here is exemplary yet. |
| Usability | 3 | Every menu destination is reachable at 320 and 390 px, with and without JavaScript. Search is fresh on every open, with an [empty state](../assets/screenshots/S1-C1/1440-palette-empty.png), [results](../assets/screenshots/S1-C1/1440-palette-results.png), and `/ask` when there is no JavaScript. |
| Mobile | 3 | The menu panel fills the viewport below the header ([390](../assets/screenshots/S1-C1/390-menu-open-after.png), [320](../assets/screenshots/S1-C1/320-menu-open.png)), and header targets are at least 44 × 44. On a phone the copy and action come first, then a 3:4 preview ([AXIIS, 390](../assets/screenshots/S1-C1/390-flagship-axiis-after.png)). |
| Accessibility | 3 | axe found no violation of any impact on `/` and `/work` at 390 and 1440 px. The colour-contrast items axe left for review were judged by hand (below). The AXIIS region takes focus with a visible ring ([focus](../assets/screenshots/S1-C1/1440-axiis-region-focus.png)), and the Tab order is logical (below). |
| Performance | 3 | The enhancement layer is 6.8 KB gzip, the hero variants 11–60 KB, and CLS and TBT are 0 in the lab. Lab LCP is above the field target (Known limitations), so this score is provisional. |
| Engineering | 3 | The new CSS uses tokens only; components are reused; there is no inline script; the CSP is unchanged; the privacy boundary is untouched. Every finding has regressions at unit, integration or browser level, and the smoke test runs under PowerShell 5.1. |
| Honesty | 3 | The previews are labelled "Illustration"; every record is synthetic and says so; there are no metrics, no live indicators, and no chart that could read as returns (FXIL shows stages only). |

By these self-scores, composition and originality average 3.0. The rubric needs at least 3.5, so **by my own scores the homepage does not yet meet the acceptance bar on those two critics**. A second correction round on composition and originality is the architect's call.

### Critical-failure checklist

| Critical failure | Result | Evidence |
| --- | --- | --- |
| Private data, a draft or a secret on a public page, in a public response or in the repository | None found | Smoke: "contains no private seed value" on every page checked and on `/search-index.json`. Integration: the draft, private and withdrawn cases. The pre-commit guard ran on every commit. |
| An invented fact, a metric without a source, a chart that reads as financial performance | None found | The previews draw their exhibits' own data; the synthetic content says so; FXIL shows stages and statuses only. |
| A feature that does not work without JavaScript and has no fallback | None found | `homepage.spec.ts` and `frame.spec.ts` without JavaScript. Without JavaScript, Search is a link to `/ask`. |
| An inline script, or a weakened CSP | None found | Smoke: "has no inline script of its own" for each page; "public CSP: script-src 'self', no unsafe-inline or unsafe-eval". |
| A keyboard trap, an invisible focus, or text below 4.5:1 (3:1 for large text) | None found | axe: no violation. Escape closes the menus and the palette and returns focus (`frame.spec.ts`, `palette.spec.ts`). Manual contrast judgements below. |
| Horizontal overflow from 320 to 1920 px | None found | `homepage.spec.ts`: `/` and `/work` at 320, 390, 768, 1440 and 1920 px, on the page and inside every panel. |
| Motion that ignores `prefers-reduced-motion` | None found | `homepage.spec.ts`, "reduced motion". |
| A broken link, a link to `#`, or a control that does nothing | None found | Smoke: every header and footer link answers 200; the mobile menu's last destination works (`frame.spec.ts`). |
| A failing typecheck, lint, test or build | None: every gate exit 0 | See Gates. |

**axe's "needs review" items, judged by hand.** All are `color-contrast` items whose background axe could not determine (`/`: 53 nodes at 390 px and 77 at 1440 px; `/work`: 1 node at each width). They fall into four groups:
- **The hero text, over the scrim's pseudo-elements.** `contrast.test.ts` covers it: with a white pixel behind the scrim, every scrim strength keeps `--paper-100` at 7:1 and stone and brass at 4.5:1.
- **The header, over the frost (the brand mark is an image).** With a white pixel behind the frost (`rgb(11 12 12 / 0.86)`), `--paper-100` is at 11.15:1 and `--stone-400` at 4.99:1.
- **The flagship panels, over the spotlight's pseudo-element.** The spotlight is the panel's accent at 0.1 opacity at most. At its peak, AXIIS text stays at 7.04:1 (accent), 7.40:1 (muted), 9.89:1 (amber) and 14.29:1 (fg). FXIL text stays at 6.65:1 (brass), 6.60:1 (muted) and 12.25:1 (fg). Preview text sits on the preview's own opaque background. The filled markers set `--bg` on `--accent`, the tested text pair reversed.
- **ArrowLink labels, whose underline is a background gradient.** The text is the band's tested `fg`-on-`bg` pair.

**Keyboard Tab order** (`capture-evidence.mjs`).
- **1440 px:** skip link, brand, Work, Writing, Record, About, Search, Contact, "Explore the work", "Read the record", the three focus items, then the first flagship's action.
- **390 px:** skip link, brand, Search, Menu, then the same page order through the flagship actions and "All flagships".

### Screenshot index

All are in `docs/assets/screenshots/S1-C1/`: 36 files, 5,158,955 bytes, synthetic data only. The "before" images are S1-V's.

| File | Viewport | State |
| --- | --- | --- |
| `1440-top-before.png` / `1440-top.png` | 1440 × 900 | Hero: S1's stand-in, then the redrawn one |
| `1440-below-before.png` / `1440-below.png` | 1440 × 900 | The flagships below the fold |
| `1440-flagship-axiis-before.png` / `-after.png` | 1440 × 900 | AXIIS showcase |
| `1440-flagship-fxil-before.png` / `-after.png` | 1440 × 900 | FXIL showcase |
| `390-top-before.png` / `390-top.png` | 390 × 844 | Hero and header |
| `390-flagship-axiis-before.png` / `-after.png` | 390 × 844 | AXIIS showcase |
| `390-flagship-fxil-before.png` / `-after.png` | 390 × 844 | FXIL showcase |
| `390-menu-open-before.png` / `-after.png` | 390 × 844 | Mobile menu open |
| `320-top.png`, `320-below.png` | 320 × 720 | Top and below the fold |
| `390-below.png` | 390 × 844 | Below the fold |
| `768-top.png`, `768-below.png` | 768 × 1024 | Top and below the fold |
| `1920-top.png`, `1920-below.png` | 1920 × 1080 | Top and below the fold |
| `320-menu-open.png` | 320 × 720 | Mobile menu open |
| `390-no-js-menu-open.png` | 390 × 844 | JavaScript off, menu open |
| `390-reduced-motion.png` | 390 × 844 | Reduced motion |
| `1440-menu-open.png` | 1440 × 900 | Desktop Work menu open |
| `1440-palette-results.png` | 1440 × 900 | Search palette with results |
| `1440-palette-empty.png` | 1440 × 900 | Search palette with no match |
| `1440-focus-visible.png` | 1440 × 900 | Keyboard focus on Contact |
| `1440-axiis-region-focus.png` | 1440 × 900 | AXIIS project page, scroll region focused |
| `1440-surface-feature.png` | 1440 × 900 | PrinceHQ feature on paper, with its preview |
| `1440-surface-capabilities.png` | 1440 × 900 | Capabilities on paper |
| `1440-surface-record.png` | 1440 × 900 | Record, dark |
| `1440-surface-credentials.png` | 1440 × 900 | Credentials, dark |
| `1440-surface-contact.png` | 1440 × 900 | Contact on paper, above the dark footer |

### Deviations from DESIGN.md

- **§3.1, AXIIS on a phone:** the bands show their names and the gate. Below 640 px the "two or three named modules per band" are read by screen readers but not drawn, because they do not fit a fixed-proportion box there. From 640 px they are drawn.
- **§3.1, FXIL on a phone:** each stage shows its name and a marker (filled, outlined or dashed). Below 640 px the status words are read but not drawn; from 640 px they are written beside each stage.
- **§3.1, PrinceHQ:** a workflow preview of my own design; §3.1 names previews for AXIIS and FXIL only.
- **§5.2, page transitions:** the bar, not the whole header, carries `view-transition-name`, so the header can be frosted.
- **Unchanged from S1:** the mobile hero is `92svh` (desktop `100svh`), and Record → Skills points to `/about#skills-title`.
