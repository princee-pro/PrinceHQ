# P0-06: Review corrections (guard path handling and documentation)

| Field | Value |
| --- | --- |
| Phase | T0, Readiness (close-out) |
| Risk tier | R2 |
| Implementer | Codex |
| Verifier | Claude Code (task P0-06-V) |
| Branch | `task/P0-06-review-corrections`, created from `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43` (tip of P0-04) |
| Worktree | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P0-06`. The owner creates it before starting Codex. |
| Codex mode | `codex --sandbox workspace-write --ask-for-approval on-request` (ADR-0009 C9). Ask the owner to approve only `git add`, `git commit` and `git update-index --chmod` commands. |
| Heavy commands | None. Safe alongside Claude Code's P1-01 (ADR-0008 R12). |
| Expected duration | 45 to 70 minutes |
| Authority | ADR-0009 (Accepted), in `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-3\` |

Commands are in PowerShell from the worktree root unless marked **(Git Bash)**.

## Steps

### 1. Record the decision (first commit)
- Copy these files **verbatim**:
  - `ADR-0009-wave-2-review-corrections.md` → `docs/decisions/0009-wave-2-review-corrections.md`
  - `P0-06-review-corrections.md`, `P0-06-V-verify-P0-06.md`, `P1-01-run-notes.md`, `P1-01-V-verify-P1-01.md` and `P1-02-V-verify-P1-02.md` → `docs/tasks/`
- Add ADR-0009 to `docs/README.md`.
- Commit: `docs(P0-06): add ADR-0009 and wave-3 task files`.

### 2. Guard (ADR-0009 C1)
**a. Hook changes** in `.githooks/pre-commit`. Keep it POSIX `sh`.
- Read the staged path list NUL-separated, with `core.quotePath=false`. Parse it without losing bytes, for example `git -c core.quotePath=false diff --cached --name-only -z --diff-filter=ACMR | tr '\0' '\n'`. This works only after paths containing a newline have been rejected first, using the `-z` stream (count NUL records against newline-split records, or an equivalent check). Choose a correct method and explain it in the report.
- Block any path containing a control character, with the diagnostic `path contains a control character`.
- If `git cat-file -s ":$path"` fails or returns a non-number, block with `cannot determine staged size: <path>`.
- Every existing check (private paths, secret-like names, media and documents outside the allow-list, size, secret patterns, gitleaks) must use the real path.

**b. Mode.** Make `.githooks/pre-commit` and `tools/guard/test-guard.sh` executable in Git with `git update-index --chmod=+x` (owner approval).

**c. Harness.** Add these cases to `tools/guard/test-guard.sh`:

| # | Case | Expected |
| --- | --- | --- |
| B13 | `notes/Café.jpg`, synthetic bytes | blocked: media outside approved folders, with the real name in the diagnostic |
| B14 | `notes/résumé.pdf` | blocked: document outside approved folders |
| B15 | a gitlink entry added with `git update-index --add --cacheinfo 160000,<40-hex SHA that is not present>,vendor/sub` | blocked: cannot determine staged size |
| B16 | a path with a newline, staged through `git update-index --add --cacheinfo 100644,<blob>,<path>`, if Git on Windows accepts it | blocked: control character. If Git refuses to create such a path, record "not creatable on this platform" and keep the case as SKIP, not PASS. |
| A5 | `notes/naïve-notes.md` with plain text | committed |

**d. Prove the fix.** Run B13 and B14 against the old hook (`git show f6053ea:.githooks/pre-commit`). Show that they **commit** under the old hook and are **blocked** under the new one.

**e. Run the full harness (Git Bash):** `sh tools/guard/test-guard.sh`. All cases must pass (B16 may be SKIP with its reason). Paste the full output into the report.

**f. Commit:** `fix(guard): lossless staged path handling, fail-closed size, executable mode`.

### 3. Documentation (ADR-0009)
Make only these edits:

| File | Change |
| --- | --- |
| `docs/architecture/architecture-overview.md` | C4 (one read path; media route authoritative; no public bucket copies). C5 (v1 assistant flow is L0 and L1; L2 and L3 conditional). |
| `docs/decisions/0005-assistant-architecture.md` | Add an "Amended by ADR-0009 C4" note where it says the index is built with no database access. |
| `docs/architecture/content-model.md` | Derived-views table: "published and public projection" (C4). |
| `docs/security/security-baseline.md` | C2 (known limitation and the structural boundary), C3 (recovery runbook and rehearsal before G3), C11. |
| `docs/status/roadmap.md` | G3 acceptance includes the recovery runbook and a rehearsed restore (C3). |
| `docs/status/project-status.md` | C10 (A1 authority), C11 (gitleaks status split by time), and rows for P0-06, P0-06-V, P1-01-V and P1-02-V. **Do not edit the P1-01 row**: P1-01 owns it. |
| `docs/operations/environment.md` | gitleaks line per C11. |
| `docs/governance/agent-collaboration.md` | C9 (Codex launch flags). |
| `docs/decisions/0008-phase-zero-review-resolutions.md` | Remove the trailing whitespace on line 94 only (C7). |
| `docs/tasks/P1-02-content-inventory-cli.md` | Remove the trailing whitespace on line 27 only (C7). |

Commit: `docs(P0-06): apply ADR-0009 amendments`.

### 4. Report and stop
- `docs/reports/P0-06-report.md` from the task-report template, with:
  - harness output (old hook and new hook);
  - `git ls-files -s .githooks/pre-commit tools/guard/test-guard.sh`, which must show mode `100755`;
  - `git diff f6053ea..HEAD --stat`.
- The report cannot contain its own SHA, so name the implementation commit SHA. The verifier reviews the tip.
- Commit, then print a five-line summary. Do not merge or push.

## Acceptance criteria
- **AC1.** B13, B14 and B15 are blocked with the right diagnostics, and B13 and B14 are shown committing under the old hook. All earlier cases still pass. A5 commits.
- **AC2.** Both files have mode `100755` in Git.
- **AC3.** Only the files in steps 1 to 4 changed.
- **AC4.** `git diff --check f6053ea..HEAD` is clean.

## Stop conditions
Stop and report if:
- the change needs anything outside the listed files;
- any task needs real `owner-resources`, `content-workbench` or `secrets`;
- POSIX `sh` cannot express a correct NUL-safe check (report your proposal, do not ship a partial fix).
