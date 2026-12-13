# ADR-0009: Wave 2 review corrections

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-11 |
| Decider | Lead architect, under the owner's delegated authority |
| Inputs | P0-02 review of P0-01 (commit `d5a85a8`) and P0-05 review of P0-04 (commits `600ff0c` and `f6053ea`), both by Codex, in `platform/.scratch/reports/` |
| Amends | ADR-0008 R1 and R4; ADR-0005; architecture overview; content model; security baseline; roadmap |

## Context
- **Guard bypass.** Both reviews independently found a way past the privacy guard. Git prints a path containing non-ASCII characters in quoted, escaped form (for example `"notes/Caf\303\251.jpg"`), so the hook's extension and path checks never matched it. Its size lookup also treated a failed lookup as zero bytes. A JPEG and a PDF with accented names were both committed.
- **P1-01 did not start.** Its base check compared the branch tip with a SHA that the P0-04 report did not contain.
- **Smaller findings.** The remaining findings are documentation inconsistencies and record-keeping gaps.

## Decisions

### C1. Lossless path handling in the guard (amends ADR-0008 R1)
- The hook reads staged paths NUL-separated (`git diff --cached --name-only -z --diff-filter=ACMR`) with `core.quotePath=false`, and checks the real path.
- A staged path containing a newline, a carriage return or any other control character is blocked.
- A staged path whose size cannot be determined is blocked (fail closed).
- `.githooks/pre-commit` and `tools/guard/test-guard.sh` are committed with executable mode (`100755`).
- The harness adds the reviewers' cases (accented JPEG and accented PDF outside approved folders), a failed-size-lookup case, a control-character case where Git can create one, and an accented positive control.

### C2. Git command rules are a convenience, not a boundary (answers P0-02 finding 2)
- Claude Code's command-pattern ask rules cannot match every spelling of a Git command. They stay in place as a speed bump and are recorded as a known limitation.
- The boundary is structural:
  - there is no Git remote until G3;
  - only the owner merges;
  - at G3 the GitHub repository is private, and `main` is protected (no force-push, changes only through a pull request).

### C3. Recovery runbook due at G3 (amends ADR-0008 R4)
The recovery runbook, and one rehearsed restore of the database and media, are due before **G3 (first deployment)**, not G4.

### C4. One read path for public data
- **Search, assistant retrieval and citations.** All three go through the public-data module when the response is built. An index may speed up search, but every hit is re-checked against the database before it is returned.
- **Credentials.** The assistant endpoint is part of the web application and uses the public-data module. The model provider never receives database access or credentials. This amends ADR-0005's wording that the index is built at publication with no database access.
- **Media.** The eligibility-checking media route is authoritative. No public copies of media sit in a public bucket prefix.
- **Derived views.** Sitemap, feeds, structured data, social previews, counts and indexes are all computed from the published-**and**-public projection.

### C5. Assistant flow in the overview
The architecture overview shows the v1 path as L0 and L1. L2 and L3 appear only behind the ADR-0008 R8 conditions.

### C6. Historical wording
Historical terms such as "FIXL" or "until the RAM upgrade" may appear in task files, reports and reviews when they quote or describe history. The wording check applies only to living documents: current ADR text, architecture, security, operations, status, governance, templates, `AGENTS.md` and `CLAUDE.md`.

### C7. Handoff text
- The tracked P0-04 task file, which describes case B10 instead of showing a literal credential-shaped URL, is authoritative. The architect's source copy has been updated to match.
- The trailing whitespace at ADR-0008 line 94 and P1-02 task line 27 may be removed. This is not a content change.

### C8. P1-01 base
P1-01 is based on `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43`, pinned by the architect, and reuses the existing `worktrees/P1-01`.

### C9. Codex launch mode
- Codex sessions start with explicit flags:
  - `--sandbox read-only` for read-only reviews;
  - `--sandbox workspace-write --ask-for-approval on-request` for everything else.
- No session runs with full access. (P0-05 observed that a plain `codex` start on this laptop gave unrestricted file-system access.)

### C10. Addendum A1 authority
The owner approved Addendum A1 (A1.1 to A1.4) in the architect conversation on 2026-12-10. It was delivered verbatim in the P0-01 kickoff prompt. `project-status.md` records this.

### C11. gitleaks
- gitleaks 8.30.1 was installed in P0-04, for the user only. Shells started before the installation do not have it on PATH.
- The hook's scanner layer depends on PATH and is optional. The built-in patterns always run.
- Status documents distinguish P0-01's discovery ("missing") from P0-04's installation.

## Consequences
- **Gate to `main`.** The `main` merge of P0-01, P0-04 and P0-06 waits for P0-06's independent verification.
- **P1-01.** It restarts from the pinned base.
- **Merge order:** P0-01, then P0-04, then P0-06, then P1-02, then P1-01.
