# P2-03: The Control Room, and a Record without dates

| Field | Value |
| --- | --- |
| Phase | T2, Experience |
| Implementer | Claude Code |
| Review | The lead architect reviews the diff directly. The review queue's publish actions touch authentication, so Codex verifies them in a later task (ADR-0012). |
| Branch / worktree | `task/P2-03-control-room` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-03`. The owner has already created it and copied `apps\web\.env.local` (the Neon `dev` branch). Start with `pnpm install --frozen-lockfile`. |
| Heavy | Yes. You are the only agent that builds or runs a dev server. Use port **3100**. |
| Expected duration | 3 to 4 hours. The laptop must stay awake and online. |
| Runs alongside | Codex P2-01-V, a read-only review in `worktrees\P2-01-V`. It runs no installs, builds, servers or tests. |

## Purpose
- **The admin.** The owner finds it plain; in his words, it "does not look good". It becomes **the Control Room**: the museum's design language, organised around the owner's work, with one place to review and publish.
- **The public site.** The owner's decisions of 13 December 2026 change it: no dates for education, work or projects, and the owner's content is protected from the synthetic seed (ADR-0013).

## Binding rules (unchanged)
- **Public-data boundary.**
  - Every public read goes through `src/server/public-data/`: anonymous, with an explicit `select`, eligibility checked.
  - Admin code reads with the logged-in user's access, never with `overrideAccess: true`.
- **No client JavaScript on public pages** until P1-04. The admin is Payload's React application and may use client components.
- **No invented facts and no invented numbers.** Seed data stays synthetic and labelled.
- **Secrets.** Never read or print `.env*` files. Never open `owner-resources`, `content-workbench` or `secrets`.
- **No new runtime dependencies** without a one-line justification in the report. Payload's own packages, such as `@payloadcms/ui`, are allowed.

## 0. Records (first commit)
- Copy `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-7\ADR-0013-dates-and-content-branch.md` to `docs/decisions/0013-dates-and-content-branch.md`, and list it in `docs/README.md`.
- Copy this file and `P2-01-V-verify.md` (same folder) into `docs/tasks/`.
- In `docs/status/project-status.md`:
  - P2-01 and P2-02: "Merged".
  - P2-03 and P2-01-V: "In progress".
  - D-08: domain `princegisubizomazimpaka.com` chosen; the owner is buying it.

## 1. The Control Room (admin)

### 1.1 Look
- **Design language.** The admin uses the public site's design language:
  - the Strata colours, type, spacing and hairlines;
  - the same self-hosted fonts;
  - dark by default (`admin.theme: 'dark'`).

  Use Payload's documented admin styling: custom SCSS imported in the `(payload)` layout, overriding Payload's CSS variables. Do not fork Payload components.
- **Brand.**
  - `admin.components.graphics.Logo` and `Icon`: small server components that draw a typographic PrinceHQ mark in the Strata style, with no image files.
  - `admin.meta`: the title suffix " · PrinceHQ Control Room", and the public site's favicon.
- **Login page.** It shows the mark and one quiet line: "Control Room · Private".
- **Avatar.** The broken image at the top right is an external avatar that the admin CSP blocks. Use a local monogram instead. No external image hosts.

### 1.2 Navigation
Group everything with `admin.group`, in this order:

| Group | Items |
| --- | --- |
| Museum | Site settings, Profile, About, Wings |
| Exhibits | Projects, Notes |
| Record | Education, Experience, Credentials, Organizations, Skills |
| Correspondence | Inquiries, Contact, Public profiles |
| Archive | Decision records |
| System | Media, Users |

Give every collection and global a one-line admin description saying what it feeds on the site.

### 1.3 Dashboard
Replace the default dashboard. Use server components that read with the logged-in user's access.
- **Waiting for you.** For each collection and global: the number of unpublished drafts and of private records, and a link to the review queue.
- **New correspondence.** The number of inquiries not yet handled, and the latest five (name, type, when received). Add an owner-only `handled` checkbox to Inquiries.
- **The wings.** Each wing with its count of published public exhibits and a "View on site" link (a relative path).
- **Quick actions.** New project, New note, Edit About, Edit Contact.

### 1.4 Review queue (`/admin/review`, a custom admin view)
- **What it lists:**
  - every document of the content collections (projects, notes, education, experience, credentials, organizations, skills, decision-records);
  - every content global (site-settings, profile, about, wings, contact, profiles);
  - only those whose latest version is an unpublished draft, each with its title, collection, visibility, last update and a link to edit it.
- **Actions,** per row and for a selection:
  - "Publish": keeps the visibility as it is;
  - "Publish as public": sets the visibility to public, then publishes.

  Globals have no visibility, so they offer only "Publish".
- **Server actions only.** Each one:
  - requires an authenticated user (`payload.auth` with the request headers);
  - uses the Local API with that `user` and `overrideAccess: false`;
  - accepts only the slugs above and the ids shown;
  - never touches Users, Media or Inquiries;
  - reports exactly which items succeeded and which failed.
- **Integration tests.**
  - An unauthenticated call is refused and changes nothing.
  - Only the selected records change.
  - Visibility changes only with "Publish as public".
  - A global publishes without a visibility field.

### 1.5 View on site
- On the edit view of a published public record, show a "View on site" link to its public page:
  - projects: `/work/<slug>`;
  - credentials with an exhibit: `/archive/<slug>`;
  - education and experience: `/record/<slug>`;
  - notes: `/writing/<slug>`.
- Never for drafts or private records.

## 2. No dates for education, work and projects (ADR-0013)
- **Never public.** No public output contains a start date, end date or period for Education, Experience or Projects. That covers:
  - `/record`, `/record/[slug]`, `/work`, `/work/[slug]`, `/collections` and `/laboratory`;
  - `/cv`, the Atrium, search results, page metadata and JSON-LD.

  The public-data module must not select those fields at all.
- **Dates still allowed:** credential completion dates and note publication dates.
- **No age or date of birth** anywhere. There is no such field; do not add one.
- **The Record becomes a record of background,** not a timeline:
  - four sections: **Formation** (education), **Practice** (work), **Credentials**, **Works** (projects), keeping the lane filters through the query string;
  - within each section, order by a new number field `order` (ascending, in the admin sidebar) on Education, Experience and Projects;
  - credentials grouped by programme, then by completion date;
  - remove the year bands, the zoom control and the from/to selects.
- **`/cv`** follows the same rule: no dates except credential completion, ordered by `order`.
- **The seed** keeps dates on its education, experience and project records, so the tests prove they never render.

## 3. Content model changes (owner form 2)
- **Education:** a new status `attended` (label "Attended"), for a school attended without completing there.
- **Skills:** a new `kind`, either `skill` (default) or `tool`. On `/about`, add a "Skills and tools" section: published public skills grouped by discipline, then tools as a separate list.
- **Inquiries:** `handled` (section 1.3).
- **Ordering:** `order` on Education, Experience and Projects (section 2).
- **Migration** `p2_03_control_room`, additive only.

## 4. Protect the owner's content (ADR-0013)
- `pnpm seed` refuses to run when the database holds non-synthetic content: if the Profile global exists and its name is not the seed's "Demo Owner", or Site settings' `siteName` is not the seed's value. It then stops with a clear message and writes nothing. Add a unit test.
- Integration tests keep their throwaway `test_` schemas.
- In `docs/engineering/local-development.md`, document the two database branches: `dev` for agents and tests, `content` for the owner. Say which env file goes where, and that agents never read either.
- **Admin screenshots.** On the `dev` branch only, you may create a throwaway user through the Local API (`screenshot@example.invalid`, a random password held only in memory), and delete it when the screenshots are done.

## 5. Exhibit heading level (from the P2-01 report)
- Exhibits take a `headingLevel` prop, 2 or 3. The default is 3 when an exhibit is rendered inside an interfaceStudy block.
- Edit `apps/web/src/exhibits/` minimally: keep its tests passing and add one for the level.
- Remove the unused `apps/web/src/exhibits/vitest.config.mts`.

## 6. Tests and gates
- **Public-data tests for the date rule.** Seeded dates are absent from the HTML of every route in section 2.
- **Review-queue tests** (section 1.4) and the seed-guard unit test.
- **Smoke test, updated:**
  - `/record` has no year bands;
  - `/cv` contains no seeded period string;
  - an anonymous request to `/admin/review` gets the login redirect, not content.
- **Gates:** `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and the smoke test on port 3100.

## 7. Report and stop
- **Report:** `docs/reports/P2-03-report.md`, with the changes, the gate results and screenshots. Take the screenshots with the DevTools-protocol method from P2-01 (commit that script under `apps/web/scripts/`):
  - the admin login, dashboard, navigation, review queue and a project edit view;
  - the public `/record` and `/about`, at desktop and mobile widths.
- **Commits:** commit in milestones. Do not merge or push.
- **Finish** with a five-line summary.

## Stop conditions
- A requirement cannot be met without client JavaScript on a public page: build the version without it and record the gap.
- Free memory falls below 0.5 GB twice during a build.
- Anything needs an account, a payment or a new service.
