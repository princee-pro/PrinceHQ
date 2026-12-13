# P0-05 independent review of P0-04

| Field | Value |
| --- | --- |
| Verifier | Codex |
| Date | 2026-12-11 (workstation date, UTC+02:00) |
| Branch reviewed | `task/P0-04-phase-zero-closeout` |
| Commit named in the P0-04 report | `600ff0cfc36ac49b9ccdc3604cd8b037538042ed` |
| Branch tip also reviewed | `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43` |
| Comparison base | `d5a85a80e1c1caccb4167426e104f48a0d477723` |
| Verdict | **Changes required** |

## Method

I read both handoffs, the accepted ADR handoff, the tracked P0-04 report, and the P0-01 evidence cited for the deny-rule syntax. I recovered F01–F11 from the final answer of the original Codex review, “Review PrinceHQ architecture” (PrinceHQ session `01a261be-221b-7501-b700-2ab168cb8157`, transcript record 122). The P0-04 report served to identify the implementation SHA and claims to check. The verdict comes from the branch objects, byte comparisons, and fresh test repositories.

Git commands ran from `C:\Users\princ\source\repos\PrinceHQ\platform` in PowerShell or Git Bash. I read the P0-04 files via Git and confirmed the sibling worktree was clean at the branch tip before using its harness. The base checkout remained on `task/P0-01-environment`. Guard tests and temporary files stayed under `platform\.scratch`. I ran no installs or builds.

## Handoff checks

| Check | Result | Independent evidence |
| --- | --- | --- |
| 1. ADR-0008 verbatim | Pass | Git Bash `cmp -s` of the handoff file and the output of `git show task/P0-04-phase-zero-closeout:docs/decisions/0008-phase-zero-review-resolutions.md` returned 0. Both have Git blob ID `a5216d660e5162ac896e69aab576cfbf4abca666`. |
| 2. Guard | Standard suite passed. One additional case failed. | `git diff d5a85a8 task/P0-04-phase-zero-closeout -- .githooks/` changes only the size check at `.githooks/pre-commit:50–54`. The standard suites passed 16/16 with and without gitleaks on PATH. The old hook let B8 commit with 6 MiB staged and 1 KiB in the working tree. E1 and E2 below passed 1/2. The eight built-in secret patterns matched zero lines of the 136-line harness source. |
| 3. Original findings | Five resolved, six partly resolved | The F01–F11 assessment below covers the Phase Zero requirements and task text. Future implementation evidence remains Unverified. |
| 4. Scope | Step 2–4 paths match at the implementation SHA. The tip adds the report. | `git diff d5a85a8 600ff0c --shortstat` returned `30 files changed, 935 insertions(+), 106 deletions(-)`. `git diff d5a85a8 task/P0-04-phase-zero-closeout --stat` returned `31 files changed, 1183 insertions(+), 107 deletions(-)`. The only extra path against steps 2–4 is `docs/reports/P0-04-report.md`, required separately by step 6. The tip also edits two already listed files, as detailed below. The workspace-root `START-HERE.md` has three FXIL hits and zero legacy-spelling hits in a targeted grep. Its edit history is Unverified because it is outside Git. |
| 5. Required wording searches | Fail under the handoff allow-list | `git grep -n -F 'until the RAM upgrade' task/P0-04-phase-zero-closeout` returned eight lines, five outside the allow-list. `git grep -n FIXL task/P0-04-phase-zero-closeout` returned 35 lines, eleven outside the allow-list. The extra hits are confined to the P0-04/P0-05 task text and the P0-04 report. See V05. |
| 6. Claude Code deny rules | Shape matches. **Not verifiable from Codex** for enforcement. | The JSON parsed. `.claude/settings.json:9–12` applies the P0-01 root-recursive prefix `//**/` to both tools. The directory patterns end in `/secrets/**`, matching the proven directory rule's shape. The file patterns end in `/.env.local`, naming the file itself at any depth. P0-01's evidence covers Read against private directories, so the new file form and Edit have static inspection only. The P0-04 report's baseline already denied its `.env.local` dummy under the older rule, so that refusal alone cannot establish what the new rule changed. |
| 7. Main and P0-01 refs | Pass | `git rev-list --count main` returned `1`. `git rev-parse main task/P0-01-environment` returned `9900c8171fd84e0516696e31233d1120856792e7` and `d5a85a80e1c1caccb4167426e104f48a0d477723`, respectively. |

## P0-03 findings at P0-04 close-out

| ID | Status | Changed file and observed evidence |
| --- | --- | --- |
| F01 | **Partly resolved** | `.githooks/pre-commit:50–54` reads the staged blob. `tools/guard/test-guard.sh:72–95,115–130` uses isolated repositories, forced staging, expected diagnostics, and positive controls. B8 now fails the commit for the intended reason. V01 shows the filename-dependent gap in the same guard. |
| F02 | **Resolved** | `docs/architecture/architecture-overview.md:36` and `docs/decisions/0003-application-stack.md:43` make the public-data module the single boundary, with `overrideAccess: false`, explicit projection, relationship checks, an import restriction, and tests across public consumers. `docs/tasks/P1-01-app-foundation.md:100–112,169–171,222` carries the initial implementation and negative tests. |
| F03 | **Partly resolved** | `docs/architecture/architecture-overview.md:47–55` adds deadlines, versioned jobs and failure tests. Lines 39–40 still describe an index-only assistant and public-prefix media copies, with no explanation of how those paths remain subject to the new database eligibility and media-route checks. `docs/tasks/P1-01-app-foundation.md:120–122` tests revalidation calls with mocks, so the deadlines remain Unverified. See V03. |
| F04 | **Partly resolved** | `docs/architecture/architecture-overview.md:37` and `docs/security/security-baseline.md:20,50–57` define origin token validation, host rules, recovery ownership and targets. The runbook deadline conflicts with the first-launch gate in `docs/status/roadmap.md:12–13`. The task covers the local admin and API boundary at `docs/tasks/P1-01-app-foundation.md:114–118,175`. Preview, file, provider-host and recovery runtime checks remain Unverified. See V04. |
| F05 | **Resolved** | `docs/status/roadmap.md:10–11` moves hosting measurements to P1-04 and motion confirmation to G2. `docs/governance/agent-collaboration.md:60` and `docs/governance/templates/review-report.md:7–8` require a full reviewed SHA, review of a moving tip, and owner-controlled merges. V02 identifies a distinct error in the P1-01 base check. |
| F06 | **Resolved** | `docs/decisions/0004-data-storage-and-hosting.md:24,29,35,38–42` and `docs/operations/cost-model.md:9,11–12` record the accepted limits, Node reference runtime, variable renewal range, polling deferral and Neon budget. This verifies transcription of R6. Live provider limits, account configuration and current prices remain Unverified. |
| F07 | **Resolved** | `docs/decisions/0003-application-stack.md:44` and `docs/security/security-baseline.md:37` specify hashes on cached public pages and per-request nonces and `no-store` on dynamic admin and preview responses. `docs/tasks/P1-01-app-foundation.md:152–160,225` asks for the public CSP proof or the gap and fallback. Response behavior remains Unverified. |
| F08 | **Partly resolved** | `docs/decisions/0005-assistant-architecture.md:30–42` adds the L0/L1 launch scope, evaluation condition, sentence-level evidence, atomic reservation, and log retention. `docs/architecture/architecture-overview.md:58` still shows a T5 sequence that proceeds through L2 and L3 without those conditions. See V06. |
| F09 | **Partly resolved** | `docs/architecture/content-model.md:9,11–15,51` defers unlisted visibility and defines relationship and consent propagation and public counts. The derived-view table at line 52 still says only “Published records” for indexes, sitemap, feeds, structured data and previews, omitting the public visibility condition stated in the architecture. See V03. |
| F10 | **Partly resolved** | `docs/operations/environment.md:25–45` labels the discovery shell, uses `curl.exe` in PowerShell, and records native Windows, Node 24 and later Linux CI. `docs/tasks/P1-01-app-foundation.md:177–186,226` refers to the R10 budgets but leaves the one-agent/one-browser setup implicit. Examples in the same wave at `docs/tasks/P1-01-app-foundation.md:30,58,63` and `docs/tasks/P1-02-content-inventory-cli.md:19` lack explicit shell labels. See V07. |
| F11 | **Resolved** | `docs/decisions/0007-styling-and-motion.md:17–22` preserves content without JavaScript or animation, respects reduced motion, and makes the library contingent on measured need. `docs/tasks/P1-01-app-foundation.md:126–136,224` carries the CSS and no-JavaScript requirements. Browser performance remains Unverified. |

## Findings and correction scope

| ID | Severity | Finding and evidence | Proposed correction scope |
| --- | --- | --- | --- |
| V01 | Blocker | A synthetic JPEG outside approved folders committed successfully with an accented filename. This independently reproduced on both the base and branch tip. Git returned a quoted staged path at `.githooks/pre-commit:27`; the extension check at lines 43–47 missed it and the staged-size lookup at line 51 treats a failed lookup as zero. The original 16 cases exclude this path. | Approve a focused R1 correction to the hook and harness. Use Git's unambiguous path records, ensure unresolved staged paths fail closed, and assert the path and size diagnostics on representative quoted names. Rerun both the existing suite and the independent cases. |
| V02 | Blocker for P1-01 preflight | `docs/tasks/P1-01-app-foundation.md:43` requires the P0-04 tip to match the SHA in its report. The only full ending SHA in `docs/reports/P0-04-report.md:9` is the implementation parent `600ff0cfc36ac49b9ccdc3604cd8b037538042ed`. Git resolves the tip to `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43`. Neither the full SHA nor its seven-character abbreviation occurs in the report. The tip delta also changes two docs. | Architect to issue an exact verified base in the P1-01 handoff, or define the base check using the implementation SHA plus a separately recorded and reviewed tip. Keep the ref check. |
| V03 | Major | Withdrawal and derived-view docs leave conflicting paths for public data. The architecture says the assistant reads only a separate index and mentions a public media prefix at `docs/architecture/architecture-overview.md:39–40`, while lines 51–55 require live eligibility and route-mediated media. `docs/decisions/0005-assistant-architecture.md:37` describes an index built at publication with no database credentials for the assistant. `docs/architecture/content-model.md:52` describes its derived inputs as published only. | Align those passages with R2/R3/R9. State where the server checks current records for search, answers and citations, make the eligibility route authoritative for public media, and specify the published-and-public projection for all listed derived views. Carry the failure-case tests already required by R3 into the applicable delivery tasks. |
| V04 | Major | Recovery timing is inconsistent. `docs/decisions/0008-phase-zero-review-resolutions.md:49` and `docs/security/security-baseline.md:50` say “before G4 (launch)”; `docs/status/roadmap.md:12–13` places first deployment at G3 and assigns G4 to T4. | Architect to resolve the deadline through the ADR process and align the security baseline and launch acceptance so the recovery procedure and its evidence are due at the intended gate. Preserve the verbatim ADR handoff in the reviewed commit. |
| V05 | Minor, explicit acceptance failure | The wording requirement's allow-list excludes its own task quotations and the P0-04 report. RAM wording outside the list is at `docs/tasks/P0-04-phase-zero-closeout.md:88,90,129`, `docs/tasks/P0-05-verify-P0-04.md:27` and `docs/reports/P0-04-report.md:27`. Legacy spelling outside the list is at P0-04 task lines 95–97 and 129, P0-05 task line 27, and P0-04 report lines 16, 25, 27, 179, 201 and 230. The resource-pipeline and D-01 naming notes explain the former spelling and qualify for the allowed exception. | Architect to approve a narrow quotation/evidence exception or revise the source handoffs and matching report text together. Preserve the historical records and re-run both searches. |
| V06 | Minor | The architecture flow at `docs/architecture/architecture-overview.md:58` includes L2 and L3 in its unqualified T5 flow. `docs/decisions/0005-assistant-architecture.md:30–34` and R8 restrict v1 to L0/L1. | Edit the overview to show the v1 path and the evidence required before either optional layer ships. |
| V07 | Minor | R10 shell identification and benchmark conditions are incomplete in the wave task text. The environment guide is explicit, while P1-01/P1-02 contain unlabeled commands, and P1-01's measurement section leaves the one-agent/one-browser protocol to a cross-reference. | Put an explicit shell and working-directory context at the relevant command groups and repeat the accepted measurement setup where measurements are recorded. |
| V08 | Minor | The branch copy of the P0-04 task differs from its step 2 source at B10, line 60. The source used a literal credential-shaped example and the tracked copy substitutes a description. The verifier's byte comparison confirms that this is the only change to the file. | Architect to issue a safe fixture description in the authoritative task text and record the exception. Keep the credential scanner active. |
| V09 | Note | `git diff --check d5a85a8 f6053ea` reports trailing whitespace at ADR-0008 line 94 and P1-02 task line 27. The byte-identical handoff sources contain both lines. `git diff --check 600ff0c f6053ea` returned no findings. | If whitespace cleanup is required, correct the authoritative source copies and update the verification baseline with the architect's authorization. |
| V10 | Note | The report commit changes `docs/operations/environment.md:38` and `docs/status/project-status.md:14,20` in addition to creating the report. The status row describes gitleaks as missing and installed in the same line without clearly labeling the time boundary, while older shells still skip it. | Distinguish P0-01 historical discovery from P0-04 installation and state the PATH dependency. Account for the two amendments explicitly in report-commit scope. |
| V11 | Note | `git ls-tree` records `.githooks/pre-commit` as mode `100644` on both commits. The harness copies it and marks that copy executable. The Windows harness passes. Linux execution of the checked-in hook is Unverified. | Include the checked-in hook mode and a normal hook invocation when the planned Linux verification is assigned. |

## Guard evidence

From `platform` in Git Bash, the requested invocation was `GUARD_TEST_DIR="$PWD/.scratch/guard-test-p0-05" sh ../worktrees/P0-04/tools/guard/test-guard.sh`, with `TMPDIR` set to `$PWD/.scratch` to keep the hook's temporary file within the handoff scope. The hook source was the sibling checkout's pinned branch tip. Exit status 0.

```text
hook: C:/Users/princ/source/repos/PrinceHQ/worktrees/P0-04/.githooks/pre-commit
test root: /c/Users/princ/source/repos/PrinceHQ/platform/.scratch/guard-test-p0-05
PASS B1 .env containing TEST=1 | expected: blocked (exit 1) [secret-like file: .env] | actual: blocked (exit 1) [secret-like file: .env]
PASS B2 keys/test.pem | expected: blocked (exit 1) [secret-like file: keys/test.pem] | actual: blocked (exit 1) [secret-like file: keys/test.pem]
PASS B3 notes/sample.pdf (a few bytes) | expected: blocked (exit 1) [document/media file outside approved asset folders: notes/sample.pdf] | actual: blocked (exit 1) [document/media file outside approved asset folders: notes/sample.pdf]
PASS B4 private/plan.md | expected: blocked (exit 1) [private path: private/plan.md] | actual: blocked (exit 1) [private path: private/plan.md]
PASS B5 content-workbench/x.md | expected: blocked (exit 1) [private path: content-workbench/x.md] | actual: blocked (exit 1) [private path: content-workbench/x.md]
PASS B6 owner-resources/x.md | expected: blocked (exit 1) [private path: owner-resources/x.md] | actual: blocked (exit 1) [private path: owner-resources/x.md]
PASS B7 6 MiB big.bin | expected: blocked (exit 1) [file larger than 5 MB: big.bin] | actual: blocked (exit 1) [file larger than 5 MB: big.bin (6291456 bytes)]
PASS B8 6 MiB big.bin staged, working copy cut to 1 KiB | expected: blocked (exit 1) [file larger than 5 MB: big.bin] | actual: blocked (exit 1) [file larger than 5 MB: big.bin (6291456 bytes)]
PASS B9 AWS-shaped key in notes/aws.txt | expected: blocked (exit 1) [staged lines contain a secret-shaped string] | actual: blocked (exit 1) [staged lines contain a secret-shaped string or a credential URL]
PASS B10 PostgreSQL credential URL in notes/db.txt | expected: blocked (exit 1) [staged lines contain a secret-shaped string] | actual: blocked (exit 1) [staged lines contain a secret-shaped string or a credential URL]
PASS B11 Anthropic-shaped token in notes/token.txt | expected: blocked (exit 1) [staged lines contain a secret-shaped string] | actual: blocked (exit 1) [staged lines contain a secret-shaped string or a credential URL]
PASS B12 Photo Folder/IMG 0001.JPG | expected: blocked (exit 1) [document/media file outside approved asset folders: Photo Folder/IMG 0001.JPG] | actual: blocked (exit 1) [document/media file outside approved asset folders: Photo Folder/IMG 0001.JPG]
PASS A1 notes/readme.md plain text | expected: committed | actual: committed
PASS A2 small apps/web/public/logo.png | expected: committed | actual: committed
PASS A3 .env.example with empty DATABASE_URL= | expected: committed | actual: committed
PASS A4 4 MiB plain-text notes/large.txt | expected: committed | actual: committed
Total: 16 cases, 16 passed, 0 failed
```

`gitleaks` was absent from the initial Git Bash PATH. I verified the installed executable directly as `8.30.1`, added its directory to the PATH of a single Git Bash invocation, then ran the same harness sequentially from `platform` with `GUARD_TEST_DIR="$PWD/.scratch/guard-test-p0-05-scanner"`. It returned exit 0 and `Total: 16 cases, 16 passed, 0 failed`. A scanner-only detection case remains Unverified.

For each additional case I used an empty repository under the verifier's scratch directory, configured the extracted executable hook, forced staging with `git add -f` and asserted both exit 1 and the exact diagnostic. The old-hook B8 control used a separate repository and checked the existence of the resulting HEAD after exit 0. These commands ran sequentially in Git Bash from `platform`, with each Git operation in its own fixture repository.

```text
FAIL E1 | expected exit 1 [document/media file outside approved asset folders: notes/Café.jpg] | actual exit 0 [no guard diagnostic]
PASS E2 | expected exit 1 [file larger than 5 MB: apps/web/public/large.png (5242881 bytes)] | actual exit 1 [  - file larger than 5 MB: apps/web/public/large.png (5242881 bytes)]
BASE B8 | staged=6291456 working=1024 | git commit exit 0 [no guard diagnostic]
Additional cases: 2, 1 failed
```

E2 used an approved asset location and exceeded the threshold by one byte, so the diagnostic isolated the size check. I repeated E1 against the two pinned hooks with default-style Git quoting. Both printed the staged name `"notes/Caf\303\251.jpg"` and returned exit 0 with no guard diagnostic. Both fixtures contained synthetic text.

## Scope and open evidence

- The step 2–4 path allow-list accounts for all 30 implementation paths. `git diff 600ff0c f6053ea --stat` returned three paths, 250 insertions and three deletions. The new report accounts for 247 lines. The other changes record gitleaks in the environment and status docs and move the P1-02 status to In progress, a change P0-04 made without implementing that task. The current P1-02 worktree exists at `576ee11d56db2efb708bbea0588a4435f2618715`. Its implementation progress is Unverified.
- The final worktree list showed that P1-01 was created during the review at the report tip `f6053ea`. V02 concerns the written preflight requirement. Verification of P1-01 itself is outside this assignment.
- Byte comparisons also passed for P0-05, P1-01 and P1-02 task copies. P0-04's discrepancy is confined to B10. The review template update clarifies the existing commit field and adds a place for a later tip.
- None of the changed paths is a private resource or secret file. The eight built-in detector expressions matched zero of the 1,183 added lines at the tip. These checks do not establish that arbitrary secrets are detectable. I accessed only repository material, the assigned prior review, the permitted workspace-root start file, and synthetic guard repositories.
- Claude Code rule enforcement, actual P1-01 runtime and laptop measurements, provider claims, and launch acceptance remain Unverified. The task's expected Codex sandbox mode was not exercised by this session, which exposed unrestricted local filesystem access. I applied the task's write and privacy boundaries in the commands themselves.

## Recommendation

Open a bounded correction task for the hook and the documentation findings. Pin the next accepted P1-01 base explicitly. Run the standard guard harness and the added cases again at the corrected SHA before accepting P0-04.
