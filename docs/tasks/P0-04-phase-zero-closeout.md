# P0-04: Phase Zero close-out (review resolutions and guard hardening)

| Field | Value |
| --- | --- |
| Phase | T0, Readiness |
| Risk tier | R2 |
| Implementer | Claude Code |
| Verifier | Codex (task P0-05) |
| Branch | `task/P0-04-phase-zero-closeout`, created from commit `d5a85a8` (the tip of `task/P0-01-environment`). It is stacked on P0-01, which is not merged yet. |
| Worktree | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P0-04` |
| Runs at the same time as | Codex P0-02 (read-only verification of P0-01 in `platform`) and possibly Codex P1-02 in `worktrees\P1-02`. Do **not** touch the `platform` checkout: no `switch`, no commit and no file edits there. |
| Heavy commands | None. No dependency installs, except the optional gitleaks install in step 5. |
| Expected duration | 25 to 40 minutes. The laptop must stay awake and online. |
| Authority | ADR-0008 (Accepted), issued by the lead architect under the owner's delegated authority |

The source files for this task are in `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-2\` (git-ignored, written by the architect). Read them from there.

## Steps

### 1. Worktree (Git Bash or PowerShell, from `platform`)
- Check that `git rev-parse task/P0-01-environment` is `d5a85a8…`. If it is not, stop and report.
- Run `git worktree add ../worktrees/P0-04 -b task/P0-04-phase-zero-closeout d5a85a8`.
- Do all further work inside the worktree.

### 2. Record the decisions (first commit)
- Copy `ADR-0008-phase-zero-review-resolutions.md` **verbatim** to `docs/decisions/0008-phase-zero-review-resolutions.md`.
- Copy these task files verbatim into `docs/tasks/`:
  - `P0-04-phase-zero-closeout.md`
  - `P0-05-verify-P0-04.md`
  - `P1-01-app-foundation.md`
  - `P1-02-content-inventory-cli.md`
- Add ADR-0008 to the decisions list in `docs/README.md`.
- Commit: `docs(P0-04): add ADR-0008 and wave-2 task files`.

### 3. Guard hardening (ADR-0008 R1)
**a. Hook.** In `.githooks/pre-commit`, measure size with `git cat-file -s ":$path"` instead of the working-tree file. Change nothing else in the hook unless the harness exposes a defect. If it does, fix the defect and record it in the report.

**b. Harness.** Write `tools/guard/test-guard.sh` (POSIX `sh`, runs in Git Bash):
- Uses the hook from its own repository (`$(git rev-parse --show-toplevel)/.githooks/pre-commit`).
- Test root: `${GUARD_TEST_DIR:-<repo>/.scratch/guard-test}`. The verifier sets `GUARD_TEST_DIR` to run it from another checkout.
- Each case gets a **fresh** repository: `git init -q`, `core.hooksPath` pointing at a copy of the hook, and a local identity `Guard Test <guard@example.invalid>` set in that repository only. Then `git add -f`, then `git commit -m test`.
- Each case asserts the exit code, and for blocked cases, also a substring of the expected diagnostic line.
- Secret-shaped values are **assembled at run time** (for example `printf 'AKIA%s' ...`), so the script itself never contains a literal secret-shaped string or credential URL. The guard must accept the script itself when you commit it.
- Prints one line per case (`PASS`/`FAIL`, case name, expected, actual), then a total. Exit status is 1 if any case fails.
- Deletes its test root at the end.

Required cases:

| # | Case | Expected |
| --- | --- | --- |
| B1 | `.env` containing `TEST=1` | blocked: secret-like file |
| B2 | `keys/test.pem` | blocked: secret-like file |
| B3 | `notes/sample.pdf` (a few bytes) | blocked: document/media outside approved folders |
| B4 | `private/plan.md` | blocked: private path |
| B5 | `content-workbench/x.md` | blocked: private path |
| B6 | `owner-resources/x.md` | blocked: private path |
| B7 | 6 MiB file `big.bin` | blocked: larger than 5 MB |
| B8 | **Staged 6 MiB, then working copy truncated to 1 KB before commit** | blocked: larger than 5 MB (proves R1) |
| B9 | text file with an AWS-shaped key | blocked: secret-shaped string |
| B10 | text file with a PostgreSQL credential URL (scheme `postgresql://`, then a user name, a colon, a password, `@`, a host and a database; literal removed so the guard accepts this file) | blocked: secret-shaped string |
| B11 | text file with an `sk-ant-` shaped token | blocked: secret-shaped string |
| B12 | `Photo Folder/IMG 0001.JPG` (uppercase extension, spaces) | blocked: media outside approved folders |
| A1 | `notes/readme.md` with plain text | committed |
| A2 | small `apps/web/public/logo.png` | committed |
| A3 | `.env.example` with `DATABASE_URL=` (empty value) | committed |
| A4 | 4 MiB plain-text file | committed |

**c. Run it** in Git Bash: `sh tools/guard/test-guard.sh`. Paste the full output into the report.

**d. Prove the fix.** Run the B8 case against the **old** hook from `d5a85a8` (for example by pointing `core.hooksPath` at `git show d5a85a8:.githooks/pre-commit`). Record that it passes the old hook and is blocked by the new one.

**e. Commit:** `fix(guard): measure staged blob size; add isolated guard test harness`.

### 4. Documentation amendments (ADR-0008)
Make **only** these edits. Keep the existing style, and cite "ADR-0008 Rn" where a rule changes.

| File | Change |
| --- | --- |
| `docs/decisions/0002-…` | Status: Accepted (final). Add a reference to ADR-0008 R14. |
| `docs/decisions/0003-…` | Payload ≥ 3.73 with Next.js ≥ 16.2, and **not** Payload 4 beta. Node 24 for now. Add R2 (public-data module), R7 (CSP), R9. |
| `docs/decisions/0004-…` | Workers: 64 MiB uncompressed, 1 s startup. Plain Node is the reference runtime (R6). Neon budget rule (R6). |
| `docs/decisions/0005-…` | R8: v1 ships L0 and L1 only; conditions for L2 and L3. |
| `docs/decisions/0006-…` | Status: Accepted. Add R12 (concurrency) and R5 (review names the commit; the owner merges). |
| `docs/decisions/0007-…` | Motion confirmation moves to G2. Add R11. |
| `docs/architecture/architecture-overview.md` | Public-data module (R2), admin and API host boundary (R4), withdrawal deadlines (R3). |
| `docs/architecture/content-model.md` | Visibility is `public | private` and `unlisted` is deferred (R9). Propagation rules. The `scheduled` state is deferred (R6). |
| `docs/security/security-baseline.md` | R4, R7, R13 and the guard harness (R1). |
| `docs/status/roadmap.md` | G1 and G2 changes (R5). Remove "until the RAM upgrade is confirmed" and point to R12. |
| `docs/status/project-status.md` | D-04 resolved (native Windows). D-05 resolved (pnpm). Known issues refreshed: Claude Code 2.1.341 is installed. Guard row: harness added. Rows for P0-02, P0-04, P0-05, P1-01 and P1-02. |
| `docs/operations/environment.md` | Status line. Replace §3's "one active agent until the RAM upgrade" with R12. Label every command by shell, and use `curl.exe` in PowerShell (R10). |
| `docs/operations/cost-model.md` | Registrar renewal as a range. Neon CU-hour budget and the 70 CU-hour switch rule (R6). |
| `docs/tasks/backlog.md` | P1-01 and P1-02 now have task files. P1-04 owns the hosting measurements. Scheduled publishing is deferred. |
| `docs/governance/agent-collaboration.md` | A review names the commit it reviewed. The owner merges. Reference R12. |
| `docs/governance/templates/review-report.md` | Add a "Commit reviewed" field. |
| `docs/content/resource-pipeline.md` | Mark the FIXL/FXIL question resolved (D-01: FXIL). |
| `templates/resource-kit/folders.json`, `templates/resource-kit/_templates/collection-checklist.md`, `templates/workspace/START-HERE.md` | FIXL → FXIL. |
| `../START-HERE.md` (workspace root, generated, outside Git) | FIXL → FXIL. This is the **only** file outside the worktree you may edit. Do not touch anything in `owner-resources` or `content-workbench`. |
| `AGENTS.md` | Privacy boundary: add `../secrets/` and every `.env*` file except `.env.example` (never open, print or copy their contents into a conversation). Point to ADR-0008. |
| `.claude/settings.json` | Add deny rules for `secrets` folders (Read and Edit) and for `.env.local` files at any depth. See step 4a. |

Leave historical records (`docs/reports/P0-00-…`, `docs/vision/…`) unchanged.

**4a. Testing the deny rules, without touching real secrets.**
- Create dummies with the shell **before** adding the rules: `.scratch/deny-test/secrets/dummy.txt` and `.scratch/deny-test/.env.local`, each containing the text `not a secret`.
- Add the rules, then try the Read tool on both dummies. Both must be refused. Record the messages.
- Never test against `C:\Users\princ\source\repos\PrinceHQ\secrets\` itself.
- Delete the dummies afterwards.

Commit: `docs(P0-04): apply ADR-0008 amendments`.

### 5. gitleaks (optional; one attempt)
- PowerShell: `winget search gitleaks`, then `winget install --id <id> -e --scope user --accept-source-agreements --accept-package-agreements`.
- If it asks for administrator rights, fails, or the package id is unclear, **skip it** and report.
- If it installs, open a new shell, check `gitleaks version`, and re-run the harness. All positive controls must still pass.

### 6. Report and stop
- Write `docs/reports/P0-04-report.md` from the task-report template. Include:
  - harness output (before and after the fix);
  - deny-rule test results;
  - `git diff d5a85a8..HEAD --stat`;
  - the final commit SHA.
- Commit: `docs(P0-04): task report`.
- Do not merge or push. End the session with a five-line summary for the owner.

## Acceptance criteria
- **AC1.** The hook uses the staged size. The harness passes all 16 cases, and B8 is shown failing under the old hook.
- **AC2.** ADR-0008 is committed verbatim. Every row of the step 4 table is applied, and nothing outside the table and steps 2 to 3 changed (diff stat).
- **AC3.** The deny rules for `secrets` folders and `.env.local` are proven on dummies.
- **AC4.** No "until the RAM upgrade" wording remains outside historical records. FIXL remains only in historical records or "formerly FIXL" notes.
- **AC5.** All commits are on `task/P0-04-phase-zero-closeout`. `main` and `task/P0-01-environment` are unchanged, and the `platform` checkout was not modified.

## Stop conditions
Stop and report if any of these happens:
- `task/P0-01-environment` is not at `d5a85a8`;
- anything would require reading `owner-resources`, `content-workbench` or `secrets`;
- the hook change cannot pass the harness;
- a requested doc edit contradicts another accepted ADR (report the conflict; do not choose silently).
