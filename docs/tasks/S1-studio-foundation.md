# S1: Strata / Studio foundation, and the homepage vertical slice

| Field | Value |
| --- | --- |
| Phase | T2, Experience: wave S1 of the redesign (ADR-0015) |
| Implementer | Claude Code |
| Review | Codex verifies design, browser behaviour and the media route in S1-V (fresh context). The lead architect reviews the pull request. The owner approves the direction from the screenshots before S2. |
| Branch / worktree | `task/S1-studio-foundation` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\S1`. The owner's wave script creates it from `main` and copies `apps\web\.env.local` (the Neon `dev` branch). Start with `pnpm install --frozen-lockfile`. |
| Heavy | Yes. You are the only agent that builds or runs a server. Use port **3100**. |
| Expected duration | 4 to 6 hours. The laptop must stay awake and online. |
| Runs alongside | Codex D0, a read-only research task in `worktrees\D0`. It runs no installs, builds, servers or tests. |

## Purpose
The owner has revised the direction: Strata / Studio replaces the museum presentation. This task builds:
- the system's foundation: tokens, components, the enhancement layer and the configuration;
- one complete, working page with it, the homepage.

The owner judges the direction from your screenshots before it is rolled out to every page (S2).

## Read first (in this order)
1. `docs/design/DESIGN.md`: the binding standard.
2. `docs/design/design-loop.md` and `docs/design/gap-matrix.md`.
3. ADR-0015, ADR-0010 (D3 and D9), ADR-0013, ADR-0014.
4. The owner's brief: `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-9\owner-brief.md`.
5. The prototype:
   - **Experience** `...\wave-9\prototype\PrinceHQ_Strata_Studio.html` in a browser, at 1440 and 390 px wide. It contains the owner's photograph: look at it in the browser only, and never read that file as text.
   - **Read** `...\wave-9\prototype\PrinceHQ_Strata_Studio.source.html` for its code. It is the same page with the photograph removed.
   - It is a reference for the language and behaviour. Copy none of its text, numbers or claims, and none of its code verbatim.

## Binding rules
- **Public-data boundary.** Every public read goes through `src/server/public-data/`: anonymous, explicit `select`, eligibility checked.
- **No inline script, no hydration, no weaker CSP.** The public CSP stays `script-src 'self'`. Interaction comes from one first-party external module (DESIGN.md §5.1). Every feature works without it.
- **No invented facts or numbers.** The seed stays synthetic. Illustrations are labelled. FXIL never gets a returns-like chart.
- **No dates or age** anywhere on public pages (ADR-0013).
- **Secrets.** Never read or print `.env*` files. Never open `owner-resources`, `content-workbench` or `secrets`.
- **Dependencies.** No new runtime dependency.
  - Allowed dev dependency: `axe-core` (MIT, no network, no telemetry), for the accessibility checks, at a version that passes pnpm's cooling period. Record it in the report.
  - Anything else needs a stop and a report.
- **Commits.** Commit in milestones, Conventional Commits with `S1`.

## 1. Tokens and base styles
- **`apps/web/src/styles/tokens.css`**, exactly as DESIGN.md §2:
  - the core palette;
  - the semantic tokens per surface (`[data-surface="dark"]`, `[data-surface="paper"]`);
  - the project identities;
  - the type scale with `clamp()`;
  - space, radii, the shadow, and the motion tokens.
- **Contrast unit test.** Reuse the contrast test from `archive/P2-04-strata-ii` (`git show archive/P2-04-strata-ii:<path>`). Make it read `tokens.css` and assert every pair in DESIGN.md §2.2: the allowed pairs pass, and the forbidden pairs (brass and stone on paper) are not used as text tokens on paper.
- **Fonts.** Keep the existing `fonts.ts`. Preload only Geist 400 and 600.

## 2. Components (`apps/web/src/components/studio/`)
- **Build** what the slice needs, from DESIGN.md §4:
  - `SkipLink`, `SiteHeader` (with `NavMenu` and `MobileMenu`), `SiteFooter`, `BackToTop`;
  - `Button`, `ArrowLink`;
  - `Section`, `SectionHead`, `Split`, `Measure`;
  - `Hero`, `FocusStrip`, `Showcase`, `FeatureEntry`, `CapabilityMap`, `RecordPreview`, `ContactBlock`, `EmptyState`;
  - `SearchPalette`.
- **Server components only.** Styles in CSS modules using tokens.
- **Navigation** (DESIGN.md and the brief; URLs unchanged):

  | Label | Target |
  | --- | --- |
  | Work ▾ | Flagships `/work`, Other projects `/collections`, Lab `/laboratory` |
  | Writing | `/writing` |
  | Record ▾ | Experience, Education and Skills: the matching sections of `/record` (real anchors), Credentials `/archive`, CV `/cv` |
  | About | `/about` |
  | Search | Opens the palette; without JavaScript it is a link to `/ask` |
  | Contact | `/correspondence` |

  Research gets its route in S2; do not add a dead item now.
- **Dropdowns** are `<details>`/`<summary>` without JavaScript; the enhancement layer upgrades them (DESIGN.md §6). `aria-current` marks the active route.
- **The new frame** (header, footer, skip link, back-to-top) applies to every public route. The inner content of pages other than the homepage stays as it is until S2.

## 3. The enhancement layer
- **One module**, served from `apps/web/public/enhance/`, loaded by the root frontend layout as `<script type="module" src="/enhance/index.js">`.
  - **Preferred:** plain ES modules with `// @ts-check` and JSDoc types, typechecked by `pnpm typecheck` (add them to a `tsconfig` include with `checkJs`).
  - **Alternative:** if you find this unworkable, compile TypeScript from `src/enhance/` with esbuild, which is already in the lockfile, and record why.
- **Controllers**, each opted into by `data-` attributes, each with a teardown:
  - `header`: scrolled state after 24 px, the progress line on long pages;
  - `menus`: disclosure, Escape, outside click, focus return, route-aware close;
  - `palette`: Ctrl/Cmd+K and the visible button, grouped results, arrows, Enter, Escape, focus trap and return;
  - `backToTop`;
  - `reveal`: IntersectionObserver; content is visible by default and is hidden only after the module has loaded;
  - `magnetic`, `spotlight`, `tilt`, `cursor`, `drift`.
- **Each effect** follows DESIGN.md §5.2 exactly: placement, strength and `(pointer: fine)` where stated. Pointer work is coalesced in `requestAnimationFrame` and paused when the page is hidden.
- **Motion levels.** The server writes `data-motion="full|calm|off"` and `data-effects` on `<html>` from the `home` global. `prefers-reduced-motion: reduce` always wins (DESIGN.md §5.3).
- **Page transitions.** Add `@view-transition { navigation: auto; }` with token durations, disabled under reduced motion.
- **Budget.** At most 25 KB compressed in total; report the measured size.

## 4. The `home` global (owner control)
A new global, in the admin's Site group, with drafts like the other globals. It should appear wherever the other globals appear in the review queue. Fields, all typed:
- **Hero text:**
  - `positioning` (text; when empty, the profile's positioning line is used);
  - `description` (textarea);
  - `primaryAction` and `secondaryAction`, each a label plus a target chosen from a fixed list of internal routes.
- **Portrait:**
  - `portrait` (upload to media);
  - `portraitFocusX` and `portraitFocusY` (numbers, 0 to 100, default 50);
  - `showPortrait` (checkbox, **default false**);
  - `scrim` (select: soft, standard, strong; default strong).
- **Focus strip:** `focusItems`, an array of a label, a short line and a target route.
- **Flagships:** `featuredProjects` (relationship to projects, ordered). When empty, the flagship-tier projects are used.
- **Sections:** `sections`, an array of a section (select from hero, focus, flagships, feature, capabilities, record, credentials, contact) and a visibility checkbox. The array's order is the page's order.
- **Motion:**
  - `motionLevel` (select: full, calm, off; default calm);
  - `effects` (checkboxes: magnetic, spotlight, tilt, cursor, drift, reveal).

**Public read.** Add `getHome()` to the public-data module, with an explicit `select`. The portrait reference is returned only when `showPortrait` is true and the media item is eligible.

**Seed.** Add synthetic values for `dev`, including a **synthetic abstract image** (a generated texture, never a photograph of a person) standing in for the portrait, so the composition can be judged. The seed guard stays as it is.

## 5. Public media route (P1-05, ADR-0010 D9). Privacy-sensitive.
- **Route.** A frontend route handler, for example `GET /media/[id]/[variant]`. It serves an image only when it is referenced by an eligible, published, public field:
  - the `home` portrait while `showPortrait` is true;
  - the cover of a published, public project;
  - the published About portrait.

  Anything else returns 404, with no difference between "does not exist" and "not allowed".
- **Lookup.**
  - The file is found from the database record, never from a path in the URL.
  - The resolved path must stay inside the media directory.
  - Allowed types: AVIF, WebP, JPEG, PNG.
  - Headers: the correct `Content-Type`, `X-Content-Type-Options: nosniff`, and the same cache ceiling as pages (300 s).
- **Sizes.** Add `imageSizes` to Media for the hero: 390, 768, 1440 and 1920 wide, in WebP, so the hero meets DESIGN.md §7.
- **Unchanged:** `/api` stays closed on the public host.

## 6. Search index
- **Route.** `GET /search-index.json`, built only from published, public records through a new public-data function.
- **Fields:** title, kind, URL and a one-line summary only.
- **Caching:** revalidated like the pages.
- **The palette** loads it on first open. When it fails to load, the palette offers the `/ask` search.

## 7. The homepage slice
Build `/` with the components, in the order and visibility of `home.sections`:
- **Hero**, on a dark surface:
  - **Background.** The portrait, when it is published: full-bleed, low visibility, desaturated, with the scrim, the focal point and a responsive crop (vertical on mobile). Without it, a fully designed typographic hero.
  - **Name** as the focal point: the surname in Newsreader italic brass.
  - **Text and actions:** the positioning line, the description and the two actions, with magnetic pull on the primary only.
  - **Motion:** the entrance reveal once; drift only at `full`.
  - **Excluded:** no loader, no fake availability.
- **Focus strip:** from `focusItems`. When empty, it hides.
- **Flagship showcases:**
  - AXIIS and FXIL as two large, differentiated panels, each in its own identity palette. Reuse the P2-02 exhibits (`axiis-architecture`, `fxil-pipeline`) as their honest visuals, with their labels kept. Each panel links to its `/work/[slug]`. Spotlight and tilt are as DESIGN.md §5.2 allows.
  - Then **PrinceHQ** as a `FeatureEntry`, using the `princehq-ledger` exhibit.
- **Capabilities:** an editorial map, derived from skills and disciplines, linking to the projects and credentials that support each capability. Not a wall of chips.
- **Record preview:** published education and experience, ordered by `order`, without dates, linking to `/record`. When empty, it hides.
- **Credentials preview:** the published programmes, with their issuer and verification link.
- **Contact:** the existing POST channels and booking link, unchanged in behaviour.
- **Footer:** meaningful navigation, approved links, back-to-top, the colophon.

## 8. Tests and gates
- **Unit tests:**
  - tokens and contrast;
  - the `home` public read (private fields absent; portrait absent while `showPortrait` is false);
  - the search-index builder (only eligible records).
- **Integration tests** (Neon `dev`):
  - **Media route:** unknown ID → 404; draft or private reference → 404; `showPortrait` false → 404; eligible → 200 with the headers in section 5; an unreferenced media item → 404.
  - **Search index:** a draft and a private record are absent.
- **Smoke test, updated:**
  - every navigation link returns 200;
  - `/enhance/index.js` returns 200 as JavaScript;
  - the number of inline scripts per page is unchanged from `main`;
  - `/search-index.json` returns 200 and contains no seeded private value;
  - every page still renders with JavaScript disabled.
- **Browser checks** with the DevTools-protocol method from P2-01, extended. Commit the script under `apps/web/scripts/`.
  - Keyboard path through the header and menus.
  - The palette: Ctrl+K, typing, arrows, Enter, Escape, focus return.
  - Reduced motion (emulated): no transforms run.
  - axe-core injected on `/` at 390 and 1440 px: report every violation.
- **Gates:** `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and the smoke test on port 3100, with their real output.

## 9. Evidence and report
- **Screenshots:** DESIGN.md §10.
  - Every viewport, with the homepage at the top and below the fold.
  - Menu open, mobile menu open, palette open with results, reduced motion, keyboard focus visible.
  - Side by side with the prototype at 1440 and 390 px, for the hero and the flagship section.
  - Save them under `docs/reports/assets/S1/` as WebP or PNG. Only synthetic data may appear: no owner content and no prototype portrait in committed screenshots. Put the prototype side of the comparisons in `.scratch\reports\S1\`, which Git ignores.
- **Report:** `docs/reports/S1-report.md`, with the gate results, the measured sizes, the deviations from DESIGN.md, and the `## Design review` section with your self-scores (design-loop.md).
- **Push and pull request:** `git push -u origin task/S1-studio-foundation`, then `gh pr create --base main --fill --draft`.
- **Finish** with a five-line summary.

## Stop conditions
- The design needs a new runtime dependency, an inline script or a CSP change.
- Any route would expose a draft, a private record, a private field or unreferenced media.
- Free memory falls below 0.5 GB twice during a build.
- Anything needs an account, a payment or a new service.
