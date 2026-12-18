# S2: build the Studio II homepage from the architect's reference, and show the certificates

| Field | Value |
| --- | --- |
| Phase | T2, Experience: wave S2 (ADR-0015, ADR-0017) |
| Implementer | Claude Code |
| Review | The architect compares the result with the reference, using screenshots of the owner's real content (the owner's preview script). Codex verifies in S2-V. |
| Branch / worktree | `task/S2-studio-ii` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\S2`, created by the owner's script from `main` (S1, S1-C1 and M1 merged), with `apps\web\.env.local` (Neon `dev`) copied |
| Heavy | Yes. You are the only agent running on the laptop. Port **3100**. |
| Expected duration | 4 to 6 hours. The laptop must stay awake and online. |

## Working rules
- **Push.** Push after every commit. At the first push, open the draft pull request:
  `gh pr create --base main --draft --title "S2: Studio II homepage and certificates" --body "Implements docs/tasks/S2-studio-ii-homepage.md against docs/design/reference/home.html."`
- **Do not edit** `docs/status/project-status.md` or `docs/design/DESIGN.md`.
- **Finish** with exactly `TASK COMPLETE: S2`, or `TASK STOPPED: S2: <reason>` after pushing a partial report.

## Read first
1. **The reference.**
   - Open `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-11\design\home.html` in Edge at 1440 and 390 px wide. It is the local copy, with the approved portrait and the fonts.
   - Then read `docs/design/reference/home.html`: the same page, with a neutral placeholder in place of the photograph.
   - The rendered screenshots are in the same hand-off folder: `reference-1440.png` and `reference-390.png`.
2. ADR-0017, DESIGN.md §0, and `.agents/skills/princehq-design/SKILL.md`.
3. The exhibit data you will reuse:
   - `src/exhibits/axiis-architecture/data.ts`;
   - `src/exhibits/fxil-pipeline/data.ts`.

## Part A: the frame and the tokens
- **Header:**
  - brand `PrinceHQ` on the left;
  - navigation: Work, Research (`/laboratory` until S3 builds `/research`), Writing, Record, About, then the search button (Search, with a `Ctrl K` hint) and Contact, underlined in brass;
  - transparent over the hero, frosted after scroll (keep S1-C1's working frost);
  - below 1080 px, only Search and Contact stay visible, with the existing mobile menu.
- **Footer:** the reference's two lines.
- **Remove everywhere** in public pages:
  - monospace labels;
  - all-caps labels;
  - arrows inside button and link text;
  - the S1 hero texture (concentric rings);
  - "01"-style numbering, except FXIL's stage letters and the working method's five steps.
- **Typography,** exactly as the reference:
  - Geist for interface and headings, with the reference's weights (600 to 640) and tracking (−0.04 to −0.052em on display sizes);
  - Newsreader for ledes and long text.

  Update `tokens.css` and the existing contrast test if a value changes.

## Part B: the homepage, section by section
Bind every section to the content model, so the owner edits copy in the Control Room. **Never hard-code an owner fact in a component.**

1. **Hero.**
   - **Role line:** the profile's title and location.
   - **Lede:** a new `home.heroLede` field (textarea).
   - **Actions:** from `home`.
   - **Name:** from the profile, set in two lines, with the last word on the second line, indented 0.52 em on desktop.
   - **Portrait:** `home.portrait` with its focal point, graded by CSS to match the reference. Without a portrait, the hero keeps the same composition on obsidian.
   - **Mobile:** portrait first (68svh), then the name overlapping its bottom edge, then the copy, exactly as `reference-390.png`.
2. **"On my desk now".** Three entries from `home.featuredProjects`, each with:
   - its title;
   - a new `projects.tagline` field (text, at most 90 characters);
   - a new `projects.stateNote` field (text, for example "Paused for a hardware upgrade").

   Each entry links to its project.
3. **AXIIS band.** For the project with slug `axiis`, using its AXIIS identity palette:
   - **Headline:** a new `projects.headline` field.
   - **Lede:** the summary.
   - **Facts:** role, `stack` names and the state note.
   - **Refusals:** a list from a new `constraints` array in `axiis-architecture/data.ts`, with the reference's five items.
   - **Diagram:** line-drawn, from the exhibit's layers and modules, with the approval gate between reasoning and control, exactly as the reference (no boxed chips).
   - **Link:** "Explore the architecture", to `/work/axiis`.
4. **FXIL band.**
   - **Headline:** full width, from `projects.headline`.
   - **Left:** the stage rail, from `fxil-pipeline/data.ts`. Add a short `name` and a `subtitle` per stage, using the reference's wording, and map the statuses to the reference's labels.
   - **Right:** the summary, the facts, the rule line ("No result is published here until it has been qualified", from the exhibit data) and the link.
5. **"Also on the bench".** On paper:
   - **Rows:** published public projects in the `collection` gallery, in `order`, plus PrinceHQ.
   - **Each row:** title; a sub-line (organisation and stack names); the summary in Newsreader; the state note; and the repository link from `links`, kind `repository`, labelled "View the source".
   - **No cards.**
6. **"How I work".** On linen. The heading, lede and five steps come from a new `home.method` group (heading, lede, steps array of title and detail), seeded with the reference copy.
7. **Record.** On dark: three ruled columns.
   - **Education:** published records, in `order`.
   - **Experience:** published records; organisation name, then the titles joined in plain words.
   - **Credentials:** published programmes, with the verify link.
   - **Footer of the section:** the confidentiality note, from a new `home.recordNote` field.
8. **Contact.** On paper: the heading (a new `home.contactHeading` field), the existing protected email and WhatsApp channels, the booking link, and the profile links.

**Sections.** Respect `home.sections` order and visibility. **Seed:** synthetic values on `dev` for every new field.

## Part C: certificates on the site (the owner approved publishing them live)
- **The field.** Add `certificateImage` (upload to media) to Credentials.
- **Media route.** Extend its eligibility: a credential's certificate image is served only while that credential is published and public. Add the integration cases.
- **Credential page** (`/archive/[slug]`): show the certificate image (click to open full size, a `<dialog>` with focus return), the verification link and the course list. The programme page lists its courses with their thumbnails.
- **Owner command:** `pnpm attach:certificates <folder>` (`apps/web/scripts/attach-certificates.ts`).
  - It reads `<folder>/map.json` (`[{ "credential": "<slug>", "file": "<name>.webp" }]`).
  - For each entry, it uploads the image to Media and sets the credential's `certificateImage`.
  - It skips entries already attached.
  - It refuses unknown slugs, and paths outside the folder.
  - It prints a fixed-format report and never publishes anything.
  - Add an integration test on `dev` with two synthetic images.

## Part D: tests, evidence, report
- **Unit and integration:**
  - the new fields' public projections (no private field leaks);
  - certificate eligibility;
  - the attach command.
- **Browser tests:** update the S1-C1 suites to the new frame. Keep:
  - axe at zero serious or critical violations;
  - no overflow at 320 to 1920 px;
  - the no-JavaScript checks.
- **Gates, one after another:**
  - typecheck, lint, `pnpm test`, build;
  - start on 3100, then the smoke test, then `test:browser`.
- **Screenshots** in `docs/assets/screenshots/S2/`:
  - the homepage at 390, 768, 1440 and 1920 px, top and full page;
  - a credential page;
  - side by side with the reference at 1440 and 390 px. Render the reference **with its placeholder**: never commit the portrait.
- **Report:** `docs/reports/S2-report.md`, with:
  - every deviation from the reference, and why;
  - the rubric self-scores (design-loop.md).

## Stop conditions
- A change would need an inline script, a CSP change or a new runtime dependency.
- Any route would expose a draft, a private record or unreferenced media.
- Free memory falls below 0.5 GB twice during a build.
