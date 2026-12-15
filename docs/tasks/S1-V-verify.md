# S1-V: independent design, browser and privacy review of S1

| Field | Value |
| --- | --- |
| Verifier | Codex, in a fresh session. You did not build S1; judge only from the evidence and the running site. |
| Branch / worktree | `task/S1-V` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\S1-V`, created by the owner's script from `task/S1-studio-foundation`, with `apps\web\.env.local` (Neon `dev`) copied. |
| Sandbox | `--sandbox workspace-write` with network access (the database and the package registry). |
| Heavy | Yes: one build and one server, on port **3200**. Nothing else runs on the laptop at the same time. |
| Expected duration | 1.5 to 2.5 hours. The laptop must stay awake and online. |
| Writes only | `docs/reports/reviews/S1-V-review.md`, and screenshots under `docs/reports/assets/S1-V/` |

## Read first
- `docs/design/DESIGN.md`, `docs/design/design-loop.md`, `docs/tasks/S1-studio-foundation.md`.
- The owner's brief: `...\platform\.scratch\handoff\wave-9\owner-brief.md`.
- **Do not read `docs/reports/S1-report.md`'s design self-scores until your own scorecard is written.**

## Do
1. **Gates.** `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. Then `$env:PORT=3200; pnpm start` and the S1 smoke test with `-BaseUrl http://localhost:3200`. Record the real output.
2. **Privacy.**
   - **The media route:** try unknown IDs, draft and private references, `showPortrait` false, and traversal-looking values. Read the handler and confirm the file is resolved from the database and stays inside the media directory.
   - **The search index and `getHome()`:** confirm that only eligible records and fields can appear.
   - **The pages:** confirm the CSP is unchanged and no new inline script exists.
   - **`/api`** is still closed on the public host.
3. **Browser.** Use the DevTools-protocol script S1 committed, extended as you see fit.
   - Keyboard path, menus, palette, back-to-top.
   - Reduced motion; JavaScript disabled.
   - Each viewport in DESIGN.md §10.
   - axe on `/` at 390 and 1440 px.
   - Take your own screenshots.
4. **Design.** Score every critic in design-loop.md §2, 0 to 4, with evidence. Then check every critical failure in §4.
5. **Then** compare with the implementer's self-scores, and list the disagreements.

## Verdict
One of:
- **Verified:** no critical failure, and every critic at 3 or more;
- **Verified with findings;**
- **Not verified.**

Each finding is numbered, with a severity, evidence and the smallest fix.

## Finish
Commit the review on `task/S1-V`. You cannot reach GitHub from the sandbox, so do not push; the owner's script pushes it. Then stop.
