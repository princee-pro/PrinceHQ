# S2 report (partial): the Studio II homepage and the certificates

| Field | Value |
| --- | --- |
| Agent (tool and model) | Claude Code, Claude Opus 5.5 (`claude-opus-5-5`) |
| Phase | Wave 11, Studio II (ADR-0017) |
| Date | 2026-12-20 |
| Starting state | `task/S2-studio-ii`, from `main` at `33e964d` |
| Ending state | `task/S2-studio-ii`, draft pull request #13 (this commit) |
| Overall status | Partially implemented: stopped by the session's usage limit before the last gates |

## Summary
Parts A, B and C are implemented and pushed. Part D's tests are written; the gates are not finished. Still to run: seven integration files, the build, the production server with its smoke test and `test:browser`, Lighthouse, the screenshots and the full report.

## Done, with evidence
- **Typecheck:** `pnpm typecheck` (repository root) passed after one fix, exit 0. The fix was TS8030 in `public/enhance/index.js`: the lightbox had been inserted between the controller map and its `@type` note.
- **Lint:** `pnpm lint` passed with 0 errors and 20 warnings, all unused arguments in migration files, as before S2.
- **Unit and exhibits:** `vitest run --project unit --project exhibits` (`apps/web`) passed 18 files: 332 tests passed and 4 were skipped. The skips are the existing file-link cases, which need symbolic-link rights. One failure came first and was fixed: `home-read.test.ts` lacked the new `full` image field.
- **Integration, one file per run:**
  - `studio-ii`: 13 passed (282 s);
  - `access`: 9 passed (3 min 51 s);
  - `correspondence`: 11 passed (3 min 37 s).
- **Browser checks, on the dev server:** after selector fixes, every check that ran passed. They found one real bug, a 4 px overflow at 320 px, which is fixed.
- **Contrast over the real portrait:** measured on the architect's local render, with the text hidden and only numbers read out:
  - name: 7.17:1 or more;
  - lede: 15.84:1 or more;
  - role line: 7.19:1 or more;
  - header links: 4.61:1 or more with S2's top fade. The reference's own link colour would fall to 2.29:1 behind "Record".

## Not done (Unverified)
- **Full `pnpm test`:** Claude Code stopped it in the background because the 8 GB machine ran low on memory. It was then run in pieces. Not yet run: `dates`, `import`, `lifecycle`, `museum`, `review`, `studio`.
- **Remaining gates and evidence:**
  - the build;
  - `pnpm start` on 3100, the smoke test and `test:browser` on the production build;
  - Lighthouse (three runs; 13.5.0 is installed globally);
  - `REFERENCE=<folder> node scripts/capture-evidence.mjs ../../docs/assets/screenshots/S2`;
  - the full report: deviations, rubric self-scores, design review.

## Deviations recorded so far (to be completed)
- **Header:**
  - a top fade under the header links (measured above);
  - the search box and menu button are 44 px tall;
  - the links keep a 44 px target through padding, with the same text position.
- **Control outlines** are raised to 3:1: `--control-line-dark` and `--control-line-paper`.
- **Method kicker:** `--stone-650` on linen, because `--stone-600` measures 4.43:1.
- **Newsreader** uses static 400 files with no optical-size axis, to avoid a new dependency.
- **Hero copy column** is narrower between 721 and about 1,300 px, so it stays inside the side fade.
- **AXIIS diagram** drops the default figure margin below 420 px; the reference has no render that small.
- **Links:**
  - desk entries link to the project pages;
  - the method link goes to `/colophon` instead of a GitHub address.
- **Credentials wording:** "Programme and its N courses", because no field holds "Professional certificate".
- **Rem values:** the reference's rem measures are given in pixels.
- **Inner pages:** the middle dots between label parts and the museum wording stay, for S3.
- **Deleted S1 components:** Hero, FocusStrip, Showcase, CapabilityMap, RecordPreview, ContactBlock, previews, ArrowLink, Button and their CSS.
- **Attach command:** each image is created as public Media, and the credential change is a draft. Nothing shows until the owner publishes the credential, as the integration test checks.
