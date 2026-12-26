# S7-V independent review

| Field | Value |
| --- | --- |
| Verifier | Codex, GPT-6 |
| Date | 2026-12-26 |
| Commit reviewed | `40ff6b08639a8f58d0c8b158fcdb5c9a89dee544` |
| Branch | `task/S7-V` |
| Verdict | Changes required |
| Added when it was merged | The architect's answer to each finding: [S7-V response](S7-V-response.md). The eight screenshots that show a finding are in `docs/assets/S7-V/`; the other 31 stay on the owner's laptop. Nothing else in this report was changed |

## Findings

### The Control Room search opens an invisible dialog at 390 and 768 px

**Blocks a launch.** With the Control Room navigation closed at each width, click Search in the header or press Ctrl+K. Both actions set the dialog's `open` property. Its rendered box stayed at 0 × 0, and focus did not enter. Escape closed the invisible dialog. At 1440 px, both actions opened a 680 × 402 dialog and moved focus into it. The finder is mounted inside the responsive navigation aside, which has `display: none` while closed at those widths. Put the finder outside the collapsible navigation and verify opening, typing, selecting and returning focus at both smaller widths with navigation closed. [390 px attempt](../../assets/S7-V/control-search-attempt-390.png), [768 px attempt](../../assets/S7-V/control-search-attempt-768.png), [finder placement](../../../apps/web/src/admin/components/NavClient.tsx#L146), [responsive CSS](<../../../apps/web/src/app/(payload)/custom.scss#L276>).

### Control Room editing exposes unlabeled fields and buttons

**Blocks a launch.** Open Certificates → New certificate, the saved Demo Course One edit screen, the sample flagship editor and Contact settings. At 390 px, axe reported critical `label` violations on the Started and Completed date inputs in both certificate forms and critical `button-name` violations on edit menus and the saved date's clear control. The saved certificate and Contact forms also reported unnamed row reorder controls and small control targets. Contact's add-row label triggered a serious contrast violation. Label the actual inputs and icon controls, give the row actions an accessible name and sufficient target area, and verify those surfaces on the integrated Payload pages. Check the visible Versions/count labelling and tab-list semantics in the same pass. [Certificate fields](../../../apps/web/src/collections/Credentials.ts#L40), [Contact fields](../../../apps/web/src/globals/Contact.ts#L85), [editor integration](../../../apps/web/src/admin/edit-view.ts#L8).

### The certificate and project edit forms overflow the phone viewport

**Blocks a launch.** At 390 × 844, open the edit record for Demo Course One and then the public flagship. The document scroll widths were 442 px and 400 px respectively. In a separate credential trial with the navigation overlay open, the document width measured 390 px and bounding boxes still put the submit control's right edge at x=451 and a tab at x=400. The matching public pages fit the same viewport. Let the action bar and remaining form columns wrap or shrink, then recheck focus and every primary action in the edit forms at the narrow widths. [Control Room stylesheet](<../../../apps/web/src/app/(payload)/custom.scss#L276>), [editor integration](../../../apps/web/src/admin/edit-view.ts#L8).

### Payload's media API exposes images attached only to draft or private pages on the admin address

**Should be fixed.** On the synthetic site, add a media item marked public and attach it only to a draft article. Repeat with a published private article. In a fresh client on the admin address, the media collection returned the synthetic alt text and its file response returned 200 with 270 image bytes in both cases. The dedicated `/media/<id>/original` route returned 404 with `no-store`. The public-host probe of the Payload media collection returned 404. The raw collection rule checks the image's own visibility. The dedicated route also checks for an eligible public reference. Apply the reference rule to anonymous media access or require authentication on the raw Payload media endpoints while preserving the public projection and the supported public media route. [Media collection access](../../../apps/web/src/collections/Media.ts#L20), [public media reference guard](../../../apps/web/src/server/public-data/media.ts#L45), [host boundary](../../../apps/web/src/server/host-boundary.ts#L64).

### A picture in a saved draft appears broken in the owner's Preview

**Should be fixed.** Preview the draft article with a public media item whose only reference is in that draft. The Preview page returned 200 with its preview banner and an image pointing at `/media/5/original`. The image request returned 404 even with the owner's browser session. The public route correctly excluded the unattached image. Give Preview an authenticated, non-cacheable image URL tied to the preview and its saved content. [Synthetic preview screenshot](../../assets/S7-V/picture-in-private-preview.png), [figure renderer](../../../apps/web/src/components/blocks/Figure.tsx#L18), [draft-cookie rules for media](../../../apps/web/src/server/host-boundary.ts#L44).

### The search palette can reuse results before the server confirms them

**Blocks a launch.** Open public search while a synthetic project is published. Close search, make the project private, then reopen search in the same tab with the local index response taking about two seconds. Edge still displayed the withdrawn title and summary 159 ms after the successful withdrawal response. The result disappeared after the index answered. The next fresh HTTP responses already omitted the marker from JSON search, full-page search, the menu and project list. The detail page redirected to `/not-found`. A recently loaded index suppresses a new fetch for four seconds, and a pending fetch can leave the previous index visible. Require a current server confirmation on each opening before showing record-backed entries. Keep stable site destinations and the loading state available during confirmation, and keep conditional requests. [Screenshot](../../assets/S7-V/search-after-withdrawal.png), [fetch and render](../../../apps/web/public/enhance/palette.js#L165), [opening the palette](../../../apps/web/public/enhance/palette.js#L401), [ADR-0027](../../decisions/0027-search-that-is-ready.md).

### Payload REST serves a published project page whose parent is private on the admin address

**Should be fixed.** Create a published synthetic room under a private project. The rendered room returned a 307 to the generic missing page. The ordinary unauthenticated room read on the admin address returned 200 and included the room title, while the same API route on the public address returned 404. The room collection applies its own publication state. The public projection enforces the parent condition separately. Enforce both states at the anonymous read boundary and verify the same eligibility through the room view, REST, media and search. [Rooms collection](../../../apps/web/src/collections/Rooms.ts#L25), [public room parent check](../../../apps/web/src/server/public-data/rooms.ts#L36), [ADR-0021](../../decisions/0021-project-rooms.md).

### Preview pages enter the browser's public reading history

**Blocks a launch.** Open a never-published private synthetic project in Preview. Sign out and reopen public search in the same browser profile while the index is still loading. The observed browser stored the private title and path in `princehq.recent` and displayed the title in a search option after logout. A separate anonymous context and the public index omitted the title. Skip history writes on Preview pages. Validate record URLs against the public index before displaying their prior titles, and prune entries omitted by that index. [Logged-out search screenshot](../../assets/S7-V/preview-title-in-visitor-search.png), [enhancement entry](../../../apps/web/public/enhance/index.js#L583), [history recorder](../../../apps/web/public/enhance/palette.js#L24), [first-frame history](../../../apps/web/public/enhance/palette.js#L313).

### A preview grant remains usable with a different valid Control Room account

**Should be fixed.** In a synthetic session rotation, open a private record in Preview with the first account, remove that temporary account and sign in through a different temporary account at the same owner permission level. With the first preview state carried into the second valid session, the same path returned 200 and contained the private draft. With the earlier session alone after logout or account removal, the same path returned 307 and omitted the draft. The current reader checks for some valid user on each request. Bind a preview grant to the account or session that opened it and invalidate the grant on logout or account change. [Preview authentication](../../../apps/web/src/server/preview.ts#L32), [preview cookie issuance](<../../../apps/web/src/app/(payload)/api/preview/route.ts#L25>).

### The primary restore action can change the live site

**Should be fixed.** Publish two versions of a synthetic project. Choose the earlier published version under Versions, click **Restore this version**, then confirm. The confirmation named the version and date. The earlier question immediately appeared in both the published REST record and a separate visitor page. Recovery says that Restore stages a draft. The adjacent submenu offers **Restore as draft**. The checked-in workflow test's title promises a draft while its public-page assertion expects the earlier text immediately. Make the editor's primary recovery path stage a draft. Name the consequences in any separate action that publishes a restore immediately, and assert that the draft path needs a separate publication. [Version screen](../../assets/S7-V/earlier-version-mouse.png), [confirmation](../../assets/S7-V/restore-confirmation-mouse.png), [Recovery instructions](../../../apps/web/src/admin/components/RecoveryView.tsx#L18), [existing workflow test](../../../apps/web/tests/browser/workflows.spec.ts#L121).

### The comparison form loses the difference between choices

**Should be fixed.** At 768 × 1024, choose Demo Flagship and Demo Flagship Two. Both selected controls display `Demo Flags...`. Select the same project twice and submit. The second control resets to blank, the result is absent, and the page has no alert explaining the outcome. The form switches to four columns at 760 px, and the server silently deduplicates the chosen slugs. Keep the full names distinguishable before submission and give the second control an explicit message when the chosen projects match. [Tablet screenshot](../../assets/S7-V/compare-768.png), [form breakpoint](<../../../apps/web/src/app/(frontend)/projects/compare/compare.module.css#L114>), [deduplication](../../../apps/web/src/content/compare.ts#L13).

### Went live lately includes records that were published privately

**Could be better.** Open the Control Room overview at 768 px. The batch under Went live lately named `Private room (synthetic)`, which the seed publishes with private visibility. The batch builder uses the saved live record even when its visitor visibility is private. Filter the list to visitor-visible records, or name it for publication activity and show the visibility beside each record. [Overview screenshot](../../assets/S7-V/control-search-attempt-768.png), [batch builder](../../../apps/web/src/admin/overview.ts#L48), [synthetic room fixture](../../../apps/web/src/seed/index.ts#L1045).

## Checked and found sound

### Gates

Commands ran one after another from the S7-V worktree root unless the row names another directory.

| Check | Outcome |
| --- | --- |
| `node apps/web/scripts/check-env.mjs` | Exit 0. Both database URLs reported the assigned Neon dev endpoint and the same endpoint ID. The required secret reported present. |
| `pnpm install --frozen-lockfile` | The PowerShell shim was blocked by execution policy. The first `pnpm.cmd` attempt hit `ERR_PNPM_STORE_DIR_OPEN_OPERATION_LOCK`. The approved retry exited 0. The lockfile passed its supply-chain policies, resolution was skipped, and pnpm 12.29.0 completed in 2.4 s. |
| `pnpm.cmd typecheck` | Exit 0. `✓ Types generated successfully`. Both TypeScript checks completed. |
| `pnpm.cmd lint` | Exit 0. `45 problems (0 errors, 45 warnings)`. One warning in `study-models.js` and 44 unused-parameter warnings in generated migrations. |
| `pnpm.cmd test` | Exit 0. `Test Files 51 passed (51)` and `Tests 683 passed \| 4 skipped (687)`. Vitest reported 6,874.28 s. The lifecycle fixture logged its deliberately simulated revalidation failure during the passing run. |
| `pnpm.cmd build` | Exit 0. Turbopack compiled in 47 s, TypeScript finished in 32.8 s and Next.js generated 41 of 41 static pages in 28.5 s. The route table identified comparison, search, search index, media, downloads, preview and the Control Room APIs as dynamic. |
| `pnpm.cmd start --hostname 127.0.0.1` with `PORT=3200` | Next.js 16.5.1 reported `Ready in 501ms`. `ADMIN_HOSTS=localhost:3200` enabled an admin-host test address and left `127.0.0.1:3200` as the public-host test address. |

The worktree-local configuration was checked via the project's reporting script. The synthetic branch preflight returned Boolean results only for the prepared demo globals, the article and flagship, and the absence of admin accounts or a pending contact draft. The review uses the assigned synthetic branch. The integration suite creates a throwaway schema per file.

### Public workflows on Microsoft Edge 159.0.4402.78

| Job | Observed behavior |
| --- | --- |
| Check a project claim | Search for `demo flagship`, open Demo Flagship, and read the metrics block. `Demo count (synthetic)` showed 42 with `Seed data, src/seed/index.ts` beside it. The automated clicks and keyboard navigation reached the evidence in 1.27 s and 2.78 s respectively on loopback. These durations measure the scripted interaction, and the source identifies the value as a fixture. Project screenshot. |
| Read with the largest settings | The four settings survived clean navigations to the essay, comparison and Contact at each assigned width. The browser held one `princehq-comfort` storage entry and zero cookies. Selecting the contents entry jumped to `#what-was-found-synthetic`. Its heading landed 16 px below the fixed header in both measured paths. Escape returned visible keyboard focus to Reading comfort. Keyboard reading screenshot. |
| Compare two projects | Submitted the form with the mouse and with keyboard-only navigation. Both produced the same result and URL. With JavaScript disabled, the 390 px form submitted and produced the same finding. Desktop comparison, no-script comparison. |
| Keep reading and searching with scripts disabled | The essay, project comparison, exhibit room and full search returned 200 at the sampled 768 and 1440 px widths. The 390 px essay and its image rendered. The native menu reached the search form, which returned four links to the sampled project. Print and Reading comfort controls were hidden in that configuration. |
| Ride out a failed index request | With the local JSON request blocked, the search kept the page destination, exposed `Try again`, and pointed the full-page fallback to `/search?q=projects`. Failure state. |
| Try the eight design studies | The server-rendered first state of each study matched its initial enhanced state. Using the input on each enhanced study produced the expected changed sentence. |

The baseline homepage, essay, comparison, exhibit room and search had document width equal to the viewport at 390, 768 and 1440 px with reduced motion requested. The essay, comparison and Contact also fit the assigned widths with all four Reading comfort settings active. Mobile menus exposed all 14 local destinations at 390 and 768 px. 390 px menu, 768 px menu.

### Initial privacy checks

- All 47 sampled privileged requests returned a 404 with `no-store` on the public loopback address. On the admin address, anonymous requests to `records`, `about` and both forms of `copy` returned 404 with `private, no-store`. Preview entry returned 404. Preview exit cleared state and redirected with 307. Both sampled GraphQL addresses returned 404. Payload's project version list and version record returned 403. Sampled project, note and version queries omitted the private and draft fixture markers.
- An offered synthetic download returned 200 and 55 bytes with `no-store`. A missing download, the unchecked material, a deliberately draft or private offered material, and a previously offered material on the first request after withdrawal all returned 404 without file bytes. An anonymous direct File-record read on the admin address returned 403.
- With contact choices switched off, the full and narrowly projected REST replies and the Contact HTML omitted the synthetic contact values. POST to either closed contact channel returned 404. Confidential employer fields were absent both in the full REST response and a projection that asked for only those fields. The same public organization name appeared separately in the education menu as the published demo programme's issuer. The role response did not disclose that relationship. The original synthetic contact switches were restored.
- The normal initial index returned 200 and 22,602 bytes with `private, no-cache`. Repeating the request with its current ETag returned 304 and zero bytes. The public flagship appeared and the seeded private flagship, draft project and private article did not appear.

| Synthetic transition | Next server request | Later server request |
| --- | --- | --- |
| Save a project draft | Marker absent in index, full search, menu, lists and detail. Direct REST returned 404. | Covered by the separate published and withdrawn states below. |
| Publish the draft | Marker present in index, full search, home menu, project list, detail and REST. | Same after 61 s. |
| Publish a private version of a public project | Marker absent in all six surfaces. Detail returned a 307 to `/not-found` and REST returned 404. | Same at 69 s in the first run and 80 s in the focused retry. The browser palette exception is recorded in Findings. |
| Delete an already published project | Marker absent in all six surfaces. Detail returned a 307 to `/not-found` and REST returned 404. | Same at 67 s. |
| Make the page holding a public picture private | `/media/<id>/original` went from a 270-byte 200 to 404 with `no-store`. The page redirected to `/not-found`. | Immediate origin behavior observed. |

### Control Room workflows

| Job | Mouse | Keyboard | Point of hesitation |
| --- | --- | --- | --- |
| Find the half-remembered project | `flagship two` opened Demo Flagship Two. | The same query opened the same record using the shortcut, result arrows and Enter. | Two initial dashboard navigations crossed the harness's 8 s cutoff. With a 30 s navigation allowance, the retry reached the dashboard in 12.67 s with the mouse run and 2.39 s with the keyboard run. These are browser navigation timings on the review laptop. |
| Add a certificate | Used `New certificate`, entered its synthetic name and saved a private draft. | Saved a private draft as well. The path from the Name field to Save Draft took 43 tabs in the observed form state. | The draft needed only its name and defaults. The distance to the save control made the keyboard path much longer. Certificate edit screenshot. |
| Edit, preview and publish a project | Saved the new question, opened Preview and published from Publishing. The server action returned HTTP 200 and the visitor got the new text. | Reopened the editor after saving. Preview was reached in 17 tabs. The keyboard-only queue publication returned HTTP 200 and the visitor got the new text. | The first keyboard attempt after saving did not reach Preview within the harness's tab limit. The first mouse publication poll timed out at 10 s. The retry captured the queue confirmation, the published REST value and the separate visitor result. Keyboard preview. |
| Go back to an earlier version | The primary restore action put the earlier question live. | Opened the adjacent menu, chose **Restore as draft**, and confirmed. The public page retained the newer question and the draft read returned the earlier one. | The confirmation omitted the difference in publication effect. [Mouse confirmation](../../assets/S7-V/restore-confirmation-mouse.png), keyboard confirmation. |
| Turn the email channel off | The live editor simulation changed to private. Published REST reflected the switch and the public email POST returned 404. | Reached the switch with 17 tabs, used Space, then reached Publish Changes with 36 more tabs. The published switch was off and the public email POST returned 404. | The simulation states the consequence clearly. The primary action was distant by keyboard. The original synthetic flag was restored after both trials. Keyboard switch. |

The sampled public HTML used the external enhancement module and a script policy without `unsafe-inline`. The admin login returned a nonce-bearing script policy and `no-store`. The enhancement entry was 22,484 decoded bytes, served with gzip. The checked HTTP response did not measure total script transfer or layout stability.

### Accessibility evidence

Playwright ran axe-core 4.14.1 with WCAG 2.0 A/AA, 2.1 A/AA and 2.2 AA tags on the production server. A scan can contain multiple findings of the same rule. The count below is by cases, and the repeated findings point to the shared components shown.

| Viewport | Public pages and search dialog | Control Room pages and finder |
| --- | --- | --- |
| 390 px | 17 scans and zero automated violations. Reading comfort passed a separate dialog scan. | 14 page scans. Four editor screens had violations. The finder could not be scanned because its open dialog had no rendered box. |
| 1440 px | 17 scans and zero automated violations. Reading comfort passed a separate dialog scan. | 15 scans including the finder. Four editor screens had critical violations. The header Search name mismatch appeared on all 14 page scans. The open finder had zero automated violations. |

Public coverage included the homepage, project index, flagship, exhibit room, Credentials and certificate detail, Exhibits, both forms of full search, Writing and essay, Colophon, comparison with and without selections, Contact and the confidential role. Control Room coverage included the overview, Publishing, Website health, Recovery, all six workspace pages, certificate creation and editing, project editing and Contact editing.

- The desktop header's `.phq-search-button` triggered `label-content-name-mismatch`. It shows Search and a visible shortcut while explicitly setting its accessible name. Treat the shortcut badge as a visual hint excluded from accessible naming and retain `aria-keyshortcuts`. The project edit sidebar also triggered `scrollable-region-focusable` at 1440 px. Make the available scroll area reachable and identifiable by keyboard. [Header action](../../../apps/web/src/admin/components/HeaderActions.tsx#L11), [editor stylesheet](<../../../apps/web/src/app/(payload)/custom.scss>).
- Axe's incomplete `label-content-name-mismatch` on `.app-header__account` is separate from those violations. The project supplies the visible avatar as a decorative monogram with `aria-hidden`. Deciding how voice control interprets the account control needs assistive-technology verification. [Avatar](../../../apps/web/src/admin/components/Avatar.tsx#L6).
- The other incomplete groups were `color-contrast` on public art and diagram text, header or tab text over composed surfaces, search filters and parts of the editor chrome, plus `aria-valid-attr-value` on switches and drag controls, `aria-prohibited-attr` on active editor tabs, and `scrollable-region-focusable` on the public palette's side panel. In the 390 px palette, 15 ArrowDown presses changed the selected item and scrolled the 2,271 px region by 910 px. The contact switch responded to Space, and the state feedback and published result both changed. The two certificate date inputs had zero associated labels and no `aria-label` in the manual inspection. The remaining incomplete contrast and ARIA groups require manual verification before a conformance claim.

Authenticated Control Room tests also returned a 47-record index with `private, no-store`. The copy response used the same caching policy and omitted accounts. The default copy omitted inquiries. The explicit synthetic inquiries option included that collection.

### Preview session evidence

| Context for the same synthetic private draft | Observed result |
| --- | --- |
| Account that opened Preview | 200, title visible, response included `private` and `no-store`. |
| Preview state with no Control Room session on the admin address | The page redirected with 307 and omitted the title. Preview entry returned 404. |
| Fresh visitor on the public address | The page redirected with 307 and omitted the title. |
| Public JSON index requested while Preview was active | 200 and no private title. |
| Earlier session after logout and after removing the account | 307 in each case, and no private title in the page response. The same browser profile's reading-history exception is recorded in Findings. |
| First preview state presented by a different valid synthetic account | 200, private title visible, `no-store`. This checked a rotation between two temporary accounts at the same permission level. |

## Design review

The visitor action for this review is reaching the evidence behind a project claim. Linear's dense-preview example supplied one principle for judging it. Keep the summary readable and preserve a direct path to complete detail when space tightens. [PrinceHQ reference library](../../design/research/reference-library.md).

### Five changes I would make first

1. Confirm the current index before showing record results on each opening. A withdrawn project still appeared in a visitor's palette after the origin had dropped it.
2. Keep preview content out of public browser history and bind the preview grant to the current authenticated session. This protects private titles across a transition back to the public site.
3. Restore keyboard and small-screen access throughout the Control Room. Move the finder outside the responsive navigation, name editor controls and make the narrow editors fit.
4. Enforce parent and image-reference requirements at the anonymous read boundary. Give the owner a separate, authenticated way to see draft images in Preview.
5. Make the main Restore action save a draft and name any live effect in its confirmation. An owner following the Recovery instructions should have a review step before historical content goes live.

Remove the palette's `Opens` panel when all it can show is the result's raw URL. The observed single-result panel spent an entire column repeating that destination. Tighten the mobile article opening. The first prose paragraph began at y=1081 on the 844 px screen, and at y=1173 with the largest text. A shallower drawing strip or an earlier contents link would put a way into the text in reach. Keep the paragraph-derived drawing. [Single-result palette](../../assets/S7-V/search-after-withdrawal.png), article opening, [palette fallback](../../../apps/web/public/enhance/palette.js#L226).

| Critic | Score | Evidence |
| --- | --- | --- |
| Composition | 3.0 | Paper comparison rows have a strong hierarchy. The phone article opening and single-result palette reserve more vertical space than their content needs. |
| Typography | 3.5 | The 390 px article prose measured 19 px and 24.7 px at Largest. Reset returned it to 19 px. The 768 px comparison cropped two distinct project titles to the same prefix. |
| Motion | 3.0 | The reduced-motion article reported zero running animations at the sample and `scroll-behavior: auto`. The Movement setting applied `data-motion=off` across the sampled pages. |
| Originality | 3.5 | The article's paragraph drawing and the two project-specific figures convey structure in the site's own visual language. |
| Usability | 2.5 | Both comparison and article jobs completed. Search freshness, the mobile finder and the restore consequence each interrupted a primary job. |
| Mobile | 2.5 | The sampled public layouts fit the assigned widths. The Control Room finder and the comparison selector need corrections. |
| Accessibility | 2.0 | Keyboard access to the public reading controls worked. Search in the small Control Room viewport opened a dialog with zero visible area and failed to move focus into it. |
| Performance | 2.5 | The local dashboard navigation took 12.67 s in the cold retry and 2.39 s in the later trial. The enhancement entry had 22,484 decoded bytes. These are bounded observations on the review laptop. |
| Engineering | 2.5 | All five gates passed. The public, raw Payload and preview media reads disagreed on the draft and private reference cases. |
| Honesty | 3.0 | The sample labels and the claim's own source identified the values as synthetic. The comparison rendered absent information as `Nothing on record`. |

Critical review failures include stalled withdrawal in an open palette, a private Preview title in public browser history, an unusable mobile Control Room search, critical editor accessibility violations and mobile editor overflow. The Preview picture also had a broken image. All five commands passed. The sampled public states fit the tested widths.

### Screenshot index

The 39 PNG files total 3,669,633 bytes and show synthetic content. They are local to `docs/reports/assets/S7-V/`. The repository guard permits committed binary documentation assets under `docs/assets/`, and S7-V assigns a different path. The report is the only file intended for the commit.

| State | Viewport | Evidence |
| --- | --- | --- |
| Article opening | 390, 768, 1440 | 390, 768, 1440 |
| Largest-text reading and dialog | 390, 1440 | Keyboard reading, mouse reading, phone dialog, desktop dialog |
| Comparison and no-script form | 390, 768, 1440 | 390, [768](../../assets/S7-V/compare-768.png), 1440, without scripts |
| Menus, search, failed index and withdrawal | 390, 768, 1440 | Menu at 390, menu at 768, search at 390, search at 1440, index failure, [after withdrawal](../../assets/S7-V/search-after-withdrawal.png) |
| Control Room overview and finder | 390, 768, 1440 | Overview at 390, overview at 1440, [mobile search attempt](../../assets/S7-V/control-search-attempt-390.png), [tablet search attempt](../../assets/S7-V/control-search-attempt-768.png), open desktop finder, mobile navigation overlay |
| Editor and recovery paths | 390, 1440 | Publishing at 390, certificate, closed email, [version](../../assets/S7-V/earlier-version-mouse.png), [restore confirmation](../../assets/S7-V/restore-confirmation-mouse.png) |
| Preview boundaries | 1440 | Private synthetic preview, [draft picture](../../assets/S7-V/picture-in-private-preview.png), [title in public recents after logout](../../assets/S7-V/preview-title-in-visitor-search.png) |

### Environment and cleanup

Browser passes ran one after another from `apps/web` as inline Node scripts driving the installed headless Edge. The production server used the supplied synthetic fixtures. A final read-only check from `apps/web` on the designated Neon branch counted zero temporary accounts and zero remaining review-created projects, certificates, articles, rooms, pictures and materials. All four original synthetic Contact switches were on. The Contact edits created synthetic version-history entries during the workflow checks. The production server was stopped and a loopback TCP probe from the worktree root returned `ECONNREFUSED` on port 3200.

## Unverified

- Natural two-hour cookie expiry, cross-device behavior and production routing, authentication and cache purges. The stale-session probes used actual logout and temporary-account removal on loopback.
- A full contrast, screen-reader and voice-control audit of the axe incomplete items. The public automated scans and the observed keyboard tasks cover only their recorded states.
- Browser engines beyond Edge, widths outside the task's 390, 768 and 1440 px set, and Lighthouse or a representative performance benchmark.
- Real owner content, local copies and backup restoration. The server was started with its backup-directory configuration blank for this review. The only database was the designated synthetic Neon dev branch.
