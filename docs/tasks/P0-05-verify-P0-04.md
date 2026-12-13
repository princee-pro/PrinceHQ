# P0-05: Independent verification of P0-04

| Field | Value |
| --- | --- |
| Phase | T0, Readiness |
| Risk tier | R2 |
| Verifier | Codex |
| Runs from | `C:\Users\princ\source\repos\PrinceHQ\platform`, using plain `codex` (workspace-write sandbox, approvals on request) |
| Reviews | Branch `task/P0-04-phase-zero-closeout` at the commit named in `docs/reports/P0-04-report.md`. Record the full SHA. If the branch tip differs from the report, review the difference too. |
| Writes | `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\reports\P0-05-review.md`, plus temporary files under `platform\.scratch\`. Nothing else. |
| Can run at the same time as | Claude Code P1-01 (heavy). This task is light. Do not run installs or builds. |
| Expected duration | 15 to 25 minutes. The laptop must stay awake. |

Read `AGENTS.md`, `ADR-0008` (`.scratch/handoff/wave-2/ADR-0008-phase-zero-review-resolutions.md`), this task file, and the P0-04 report: `git show task/P0-04-phase-zero-closeout:docs/reports/P0-04-report.md`. Work through Git commands from `platform`. Read files on the branch with `git show <branch>:<path>`, or from `..\worktrees\P0-04` read-only.

## What to verify
1. **ADR-0008 is verbatim.** Compare `git show task/P0-04-phase-zero-closeout:docs/decisions/0008-phase-zero-review-resolutions.md` with the handoff copy. Any difference is a finding.
2. **Guard.**
   - Read the hook diff (`git diff d5a85a8 task/P0-04-phase-zero-closeout -- .githooks/`).
   - Run the harness from `platform` in Git Bash, against the P0-04 checkout:
     `GUARD_TEST_DIR="$PWD/.scratch/guard-test-p0-05" sh ../worktrees/P0-04/tools/guard/test-guard.sh`
     All 16 cases must pass.
   - Add **two cases of your own** that the harness does not cover. Run them the same way: a fresh repository, `-f`, assert the message.
   - Check that the harness file itself contains no literal secret-shaped strings.
3. **Findings closed.** For each of F01 to F11 from your P0-03 review, give **Resolved**, **Partly resolved** or **Not resolved**, citing the changed file and line.
4. **Scope.** `git diff d5a85a8 task/P0-04-phase-zero-closeout --stat` must match P0-04's step 2 to 4 table. Report any file outside it.
5. **Wording.** `git grep -n "until the RAM upgrade"` and `git grep -n FIXL` on the branch. Hits are allowed only in historical records (`docs/reports/P0-00-*`, `docs/vision/*`, `docs/reports/P0-01-report.md`) or in "formerly FIXL" notes.
6. **Deny rules.** Read `.claude/settings.json` on the branch. Judge whether the `secrets` and `.env.local` rules match the shape the P0-01 report proved works (`//**/name/**`). Enforcement is "Not verifiable from Codex".
7. **Main untouched.** `git rev-list --count main` is 1, and `task/P0-01-environment` is still `d5a85a8`.

## Verdict
Give **Verified**, **Verified with notes** or **Changes required**, with evidence for each item, and a proposed correction scope for any finding. In the terminal, print the verdict and the top five findings only.
