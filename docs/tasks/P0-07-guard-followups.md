# P0-07: Guard follow-ups and ADR-0010

| Field | Value |
| --- | --- |
| Implementer | Codex |
| Verifier | Claude Code (P0-07-V) |
| Branch | `task/P0-07-guard-followups`, created from `main` after the owner's merges. Record `main`'s SHA in the report. |
| Worktree | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P0-07`. The owner creates it. |
| Codex mode | `codex --sandbox workspace-write --ask-for-approval on-request`. Ask the owner to approve only `git add`, `git commit` and `git update-index --chmod`. |
| Heavy | No |
| Expected duration | 30 to 45 minutes |
| Authority | ADR-0010 D1, D8 and D10, plus P0-06-V findings 1 and 3 to 5 (`platform\.scratch\reports\P0-06-V-review.md`) |

Commands run in PowerShell from the worktree root unless marked **(Git Bash)**.

## Steps
1. **Record decisions.** Copy these files verbatim from `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-4\`:
   - `ADR-0010-wave-3-decisions.md` → `docs/decisions/0010-wave-3-decisions.md`, and list it in `docs/README.md`;
   - the six wave-4 task files → `docs/tasks/`.

   Do **not** copy `terms.txt`: it stays outside Git.

   Commit.
2. **Hook (D8).**
   - Use `--diff-filter=ACMRT` in **both** the path list and the content scan.
   - Add harness case **B17**:
     - commit a symlink entry staged with `git update-index --add --cacheinfo 120000,<blob of a link target>,notes/link`;
     - then stage a regular file at the same path that contains an AWS-shaped line assembled at run time.

     Expected: blocked.
   - B16: set `git config core.protectNTFS false` in the throwaway repository before `update-index`. Keep the SKIP branch for platforms that still refuse.
   - Show B17 committing under the old hook (`git show main:.githooks/pre-commit`) and blocked under the new one.
   - **(Git Bash)** `sh tools/guard/test-guard.sh` must report 0 failed and 0 skipped on this laptop.
3. **Documentation.**
   - `docs/tasks/P1-01-V-verify-P1-01.md` line 36: remove the trailing whitespace only (D1).
   - `docs/governance/agent-collaboration.md`: restore "Never start either agent with full-access or skip-permissions flags." in the C9 bullet.
   - `docs/status/project-status.md`:
     - D-01 **Resolved**;
     - the guard row: the case count and the latest result;
     - rows for P0-07, P0-07-V, P1-01-C1, P1-01-C1-V, P1-02-C1 and P1-02-C1-V;
     - **do not edit** the P1-01 or P1-02 rows.
   - `docs/decisions/0008-phase-zero-review-resolutions.md`: add one line under R1, "Amended by ADR-0009 C1", and one under R4, "Amended by ADR-0009 C3 (runbook due before G3)". No other change.
   - **Owner data correction (ADR-0010 D10).** Replace these five whole lines with the exact text given. Do not quote the old text anywhere: not in commits, the report or the terminal.
     Use these replacement lines, character for character:

     `docs/design/design-system-approach.md`, line 6:
     ```text
     An editorial, precise design language built on depth: a career read layer by dated layer, the way a geologist reads a core sample. It is a structural idea, not decoration: no rock or earth textures and no brown palette (full rationale in `vision/03-stage-1-strategic-assessment.md` §6).
     ```
     `docs/vision/03-stage-1-strategic-assessment.md`, line 61:
     ```text
     **Your path is an asset.** Your route runs from software engineering at UNILAK, to AI systems now. [An earlier education entry stood here. The owner withdrew it on 2026-12-23; see ADR-0018.] The About story should lead with that arc, showing how each step built the next, not hide it behind a skills list.
     ```
     The same file, line 134:
     ```text
     My proposed direction is **Strata**: an editorial, precise design language built on depth. A career is read the way a geologist reads a core sample, layer by dated layer.
     ```
     The same file, line 136:
     ```text
     It gives the site an idea no template has. Strata is a structural idea, not decoration. There are no rock textures and no brown palette.
     ```
     The same file, line 139:
     ```text
     - **The timeline as a stratigraphic column.** Periods are dated bands (software engineering, business analytics, data, AI systems), and records sit inside them like samples. This is the site's one signature visual, used once.
     ```
   - Then run `git grep -n -i -f C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-4\terms.txt`. It must return nothing. Report only the hit count, never the matched lines.
4. **Checks.** `git diff --check main..HEAD` must be clean. Make sure `git ls-files -s` still shows `100755` for the hook and the harness.
5. **Report and stop.** Write `docs/reports/P0-07-report.md`, commit it, and print a five-line summary with the implementation SHA.

## Write scope
`.githooks/pre-commit`, `tools/guard/test-guard.sh`, the files named in steps 1 and 3 (including the two owner-data files), and the report.
