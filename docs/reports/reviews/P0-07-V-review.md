# P0-07-V review: Guard follow-ups and ADR-0010

| Field | Value |
| --- | --- |
| Verifier (tool and model) | Claude Code (Claude Opus 5.5) |
| Date | 2026-12-11 |
| Commit reviewed (full SHA, ADR-0008 R5) | `d11b2edea9f2709d655282a65cd6039eaf30cb7f`, the tip of `task/P0-07-guard-followups` (report commit). Implementation commits: `2e973b5` (decision records) and `e204d0c` (hook, harness, documentation). Branch point: `main` at `93cf5d7181276e176613677089a9b9f8f83704eb` (`git merge-base main HEAD`). |
| Branch tip when the review ended, if different | Same tip (`git rev-parse task/P0-07-guard-followups` → `d11b2ed…` at the end). No difference to review. |
| Verdict | **Verified with notes**. Every check in the P0-07-V handoff passes on my own evidence. The notes are for the architect. None of them is a defect in P0-07's write scope. |

## Method

- All commands ran from `C:\Users\princ\source\repos\PrinceHQ\worktrees\P0-07` in Git Bash (GNU bash 5.3.15, Git 2.55.0.windows.3). I changed no tracked file and committed nothing. `git status --short` is empty at the end.
- My files: `.scratch\P0-07-V\old-pre-commit` (`git show main:.githooks/pre-commit`, blob `b8ec0db…`, equal to `main`'s blob), throwaway repositories under `.scratch\P0-07-V\` (removed after each run), and my probe script outside the repository, in the session scratchpad. `.scratch/` is ignored (`.gitignore:64`).
- I read `AGENTS.md`, ADR-0010, the P0-07 task, the P0-06-V review (for my P6 probe and findings 1 and 3 to 5), the hook and harness diffs, the harness in full, every documentation hunk except the two owner-data files, and the implementer's report.
- **Owner data.** I used `terms.txt` only as a pattern file (`-f`) and printed counts and file:line locations only, never matched text. I checked that no hunk header shown for the two owner-data files contained a term (0 hits). Nothing in this review quotes the old text.
- I read nothing in `owner-resources`, `content-workbench` or `secrets`.
- gitleaks is not on PATH (`command -v gitleaks` gives nothing), so only the hook's built-in layers ran, consistent with ADR-0009 C11.

## Acceptance criteria, checked independently

| # | Check (P0-07-V handoff) | Verdict | Evidence |
| --- | --- | --- | --- |
| 1 | Verbatim copies: ADR-0010 and the six task files | **Pass** | For each of the 7 pairs, `cmp` against the handoff source gives SAME for both the committed blob (`git show HEAD:<path>`) and the working copy. Sizes are equal (ADR 5152/5152 … P1-02-C1 3026/3026), and SHA-256 matches for the ADR and P0-07-V. The handoff sources contain 0 CR bytes, and `git ls-files --eol` shows `i/lf w/lf` for all 7. ADR-0010 is listed in `docs/README.md`. |
| 2a | Harness: 0 failed, 0 skipped | **Pass** | `sh tools/guard/test-guard.sh` → `Total: 22 cases, 22 passed, 0 failed, 0 skipped`, exit 0. B16 is a real PASS (`path contains a control character`), not a SKIP. B17 PASS: `staged lines contain a secret-shaped string or a credential URL`. |
| 2b | B17 commits under the old hook, which I replayed myself | **Pass** | `GUARD_HOOK=.scratch/P0-07-V/old-pre-commit GUARD_TEST_DIR=.scratch/P0-07-V/guard-test-old sh tools/guard/test-guard.sh` → `FAIL B17 … actual: committed`, total 21 passed, 1 failed and 0 skipped, exit 1. B17 is the only failure. |
| 2c | Hook diff | **Pass** | Exactly two changed lines: `--diff-filter=ACMR` → `ACMRT` in the path list (line 29) and in the content scan (line 91). Nothing else changed. `sh -n` passes for the hook and the harness. |
| 3 | My own cases | **Pass** | See "Verifier probes". P6 re-run: blocked under the new hook, committed under the old one. New cases N1 to N3 are blocked under the new hook and all commit under the old one. Control N4 commits under both. |
| 4 | Modes `100755` | **Pass** | `git ls-files -s` and `git ls-tree HEAD` → `100755 3a45acf… .githooks/pre-commit` and `100755 ebcd9f6… tools/guard/test-guard.sh`. |
| 5a | Step 3 documentation items | **Pass** | `P1-01-V-verify-P1-01.md:36`: `cat -A` shows `-   $` → `+$`, only the whitespace was removed. `agent-collaboration.md`: "Never start either agent with full-access or skip-permissions flags." is restored inside the "Never give an agent unrestricted mode" (C9) bullet. `project-status.md`: D-01 is **Resolved**. The guard row says 22 cases (17 blocked, 5 allowed) and 22/0/0, which matches my run. The six rows for P0-07, P0-07-V, P1-01-C1, P1-01-C1-V, P1-02-C1 and P1-02-C1-V are added. ADR-0008: one line `- Amended by ADR-0009 C1` under R1 and one line `- Amended by ADR-0009 C3 (runbook due before G3)` under R4. Nothing else changed, and ADR-0009 has `### C1` (line 18) and `### C3` (line 32). |
| 5b | P1-01 and P1-02 rows untouched | **Pass** | The `project-status.md` diff removes exactly 3 lines: "Last updated", the guard row and D-01. The P1-01, P1-01-V, P1-02 and P1-02-V rows appear only as unchanged context. |
| 5c | `git diff --check main..HEAD` | **Pass** | Exit 0, no output. |
| 6a | Five replaced lines match the task text exactly | **Pass** | I extracted the 5 lines that follow the `text` fences in the handoff task (indented 5 spaces in the list; indentation stripped). Compared byte for byte (`cmp`) with `HEAD`: design-system-approach.md:6 (288 bytes), 03-…md:61 (273), :134 (171), :136 (137), :139 (226), all MATCH. `git diff -U0` shows exactly 5 single-line hunks at those lines, and the line counts are unchanged (37/37, 459/459). |
| 6b | `git grep -n -i -f terms.txt` on the branch returns nothing | **Pass** | Working tree 0 hits. `HEAD` tree 0 hits. Branch commit messages 0 hits. Untracked non-`.scratch` files 0. The implementer's `.scratch` evidence 0. **Positive control:** on `main` the same command finds 5 hits in 2 files, at exactly design-system-approach.md:6 and 03-…md:61, 134, 136 and 139. So the pattern file works (7 lines, 0 CR, no empty line). |
| 6c | `terms.txt` not tracked | **Pass** | `git ls-files` has no `terms` path, and `git log --all -- '*terms.txt'` is empty in every ref. |
| 7 | Scope | **Pass** | `git diff --name-status main..HEAD` lists 17 files. Each one is in the write scope: hook, harness, ADR-0010 + `docs/README.md` + 6 task files (step 1), P1-01-V, agent-collaboration, project-status, ADR-0008 and the 2 owner-data files (step 3), and the report. Commit split: `2e973b5` 8 files (step 1 "Commit."), `e204d0c` 8 implementation files, `d11b2ed` report only. |

## Verifier probes (independent of the harness)

Each probe ran in a fresh repository with `core.hooksPath` set to a copy of the hook under test. Secret-shaped values were assembled at run time. Unlike B17, P6 and N1 to N4 stage the type change in the index (`update-index --cacheinfo`) with default config, so they do not use B17's `core.symlinks=true` and `git add` path.

| Probe | Staged | New hook (`HEAD`) | Old hook (`main`) |
| --- | --- | --- | --- |
| P6 (re-run): symlink entry → regular blob with an AWS-shaped line | `T notes/link` | blocked, `staged lines contain a secret-shaped string or a credential URL` | **committed** |
| N1: symlink → 6 MiB regular blob | `T notes/link` | blocked, `file larger than 5 MB: notes/link (6291456 bytes)` | **committed** |
| N2: regular file → symlink whose target is AWS-shaped | `T notes/f.md` | blocked, secret-shaped string | **committed** |
| N3: pre-existing symlink at `.env` (committed with `--no-verify`) → regular file | `T .env` | blocked, `secret-like file: .env` | **committed** |
| N4 (control): symlink → benign regular file | `T notes/link` | committed | committed |

- The fix closes more than P0-06-V finding 4 described. Type changes now get the secret scan (P6, N2), the size check (N1) and the path checks (N3). Path checks matter when the original entry predates the guard. N4 shows there is no false positive.
- **Why B17 needs `core.symlinks=true`.** In a throwaway repository with `core.symlinks=false`, the Windows default, I committed a symlink entry and then ran `git add` on a regular file at the same path. Git staged it as `M notes/link` and kept index mode `120000`, which the old hook already scanned. B17 sets `core.symlinks=true` and asserts that `--diff-filter=T` lists the path, so the case cannot silently fall back to an `M` change. That design is correct.

## Findings

| # | Severity | Finding | Evidence | Suggested fix |
| --- | --- | --- | --- | --- |
| 1 | note | The guard fix (ADR-0010 D8, P0-06-V finding 4) is correct and proven both ways. `ACMRT` appears in both places. B17 is blocked under the new hook and commits under `main`'s hook. B16 now runs for real on Windows (P0-06-V finding 3 closed). | Checks 2a to 2c. | None. |
| 2 | note | My probes confirm that type changes now get every content and path control, not only the secret scan. P6 is blocked (it committed under both hooks in P0-06-V). N1 to N3 are blocked, and N4 commits. | "Verifier probes". | Optional, in a later guard task: add N1 (size on `T`) and N3 (path on `T`) to the harness, so those two controls are protected against regression too. |
| 3 | note (ADR-0010 D10, D11) | The owner-data correction is complete at the branch tip (counts above). The old text still exists in Git history. `main` and every other local branch (`task/P0-01`, `P0-04`, `P0-06`, `P1-01`, `P1-02`) carry the same 2 files with hits. None of those branches changes those files relative to its merge base (0 of 2 per branch), so merging P0-07 first does not bring the old lines back through P1-02 or P1-01. Removing the old text from history still depends on the D11 history reset. | `git grep -l -i -f terms.txt <branch>` (counts only) and `git diff --name-only $(git merge-base main <branch>) <branch>` per branch. | Keep the D11 order. After the reset, re-run the count on the new baseline, expecting 0. |
| 4 | minor (outside P0-07's scope) | `project-status.md` still contains stale verification state that P0-07 was not asked to touch. "Independent verification of P0-04" is Planned (P0-05). "Independent verification of P0-06" is Planned (P0-06-V). Two rows still say "**Independent verification pending (P0-02).**" Yet `main`'s merge commits record P0-02, P0-05 and P0-06-V as verified. P0-07's guard-row rewrite correctly dropped the same stale note from that one row, so the file is now internally inconsistent. | Diff context of `project-status.md` and `git log --oneline -3 main`. | The next task that owns the status file sets those rows to Verified or Accepted, as governance defines them. |
| 5 | note | The ADR-0008 R4 pointer says "runbook due before G3", but the R4 body still says "before G4 (launch)". This is exactly what the task asked for ("No other change"), so a reader must follow the pointer to ADR-0009 C3. | `docs/decisions/0008-phase-zero-review-resolutions.md` R4. | None required. Optionally, the D11 baseline or a later docs task can leave the pointer as the single source, as is done today. |

Other observations (not in the top five):
- The guard-row rewrite also dropped the `reports/P0-04-report.md` reference. It is harmless, because the row now points to `reports/P0-07-report.md`, and P0-04's evidence remains in `docs/reports/`.
- The new status rows use a different naming style ("P0-07-V independent verification" rather than "Independent verification of …"). This is cosmetic.
- The implementer's harness runs used `GUARD_TEST_DIR=.scratch/guard-test` because of a sandbox path error. I ran with the default and it worked, so this has no effect on the result.

## Claims in the implementer's report that you could not confirm
- None were contradicted. The copies (7 of 7), the harness (22/0/0), the old-hook replay (21/1/0, B17 committed), the modes, `--check`, the 16 implementation paths plus the report, the 5 exact lines, 0 term hits and the untracked `terms.txt` all reproduced independently.
- The report's Unverified items (gitleaks path, other operating systems) remain Unverified. I did not exercise them either.

## Security and privacy check
- [x] No private paths or secrets in the diff. The hook's 8 secret patterns over the added lines of `git diff main..HEAD` give 0 hits. 0 changed paths match `owner-resources`, `content-workbench`, `90-restricted`, `secrets/` or `.env`.
- [x] Owner data: 0 hits at the tip, in commit messages and in the report. `terms.txt` was never tracked. This review records counts and line numbers only.
- [x] Write scope respected (check 7).
- [x] No control weakened. The filter is strictly wider (`ACMR` → `ACMRT`), and every earlier harness case still passes.

## Disagreements with the implementer
- None.

## Recommendation
Mark P0-07 **Verified**. The owner may merge `task/P0-07-guard-followups` at `d11b2ed` first in the ADR-0010 D11 order. Finding 4 goes to the next task that owns `project-status.md`. Finding 3 is already covered by D11. Finding 2's extra harness cases are optional.
