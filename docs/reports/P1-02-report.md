# P1-02 report: Content inventory CLI

| Field | Value |
| --- | --- |
| Agent (tool and model) | Codex (GPT-6) |
| Phase | T1, content track |
| Date | 2026-12-11 |
| Starting state | `task/P1-02-content-inventory`, `d5a85a80e1c1caccb4167426e104f48a0d477723`, clean |
| Ending state | `task/P1-02-content-inventory`, the commit that introduced this report. From the task worktree, resolve its full SHA with `git log --diff-filter=A -1 --format=%H -- docs/reports/P1-02-report.md`. A commit cannot embed its own SHA. |
| Overall status | Implemented |

## Summary

Implemented a Node CLI for maintaining the resource inventory with platform-only path defaults.
The scan streams regular files through SHA-256 and excludes hidden entries, guides, links, junctions and reserved directory trees.
Reconciliation keeps stable IDs, first-seen dates and owner edits, then appends notes for content changes, missing resources and duplicates.
The CSV uses the template column order, retains its existing record endings and BOM, and is replaced by rename with one previous-version backup.
The synthetic Windows suite exercised default paths, explicit paths, path safety, dry runs and CSV updates.

## Acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| Create rows with the template schema, correct hashes, defaults and relative paths | Met | `first run writes the template schema, stable IDs and conservative defaults` |
| Keep repeat runs byte-identical and retain all editable columns on update | Met | `a second run is byte-identical and preserves human edits and CSV format` |
| Keep IDs for changed and missing paths, and flag later duplicates | Met | `updates a changed hash and size while keeping the original ID and intake state`, `retains missing rows and their first missing note and never reuses their IDs`, `flags later duplicate rows by ID and appends the marker once` |
| Skip reserved directories without opening or listing them, and skip hidden entries, guides and links | Met | `skips excluded folders without listing them and skips guides, hidden files and links`. The visited-path probe observed only the synthetic root listing and the visible resource open. Windows hidden attributes and a junction were exercised. |
| Preserve UTF-8 CSV quoting, BOM and line endings | Met | `round-trips quoted path fields with commas, double quotes and line breaks` and the repeat-run test. Windows exercised a real comma in a filename and synthetic CSV path fields for quotes and newlines. |
| Report counts, gate filenames on verbosity and write nothing on dry run | Met | First-run, exclusions and dry-run tests assert exact output. The dry-run test also checks the output directory, CSV, backup and lock. |
| Reject unsafe paths and require explicit options outside `platform` | Met | Checkout, linked path, missing options and synthetic platform default tests |
| Replace atomically, keep one backup and avoid competing CLI writes | Met | Update tests compare backup bytes with the previous CSV. The active-lock test checks output and lock preservation. Rename is established by inspection of `atomicWrite`. Crash recovery is Unverified. |

## Commands executed

The working directory for these commands was `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-02`. The targeted checks preceded the full test run. Syntax, Git whitespace and environment checks ran independently.

| Command | Output |
| --- | --- |
| `git status --short --branch` and `git rev-parse --show-toplevel HEAD` | Clean `task/P1-02-content-inventory` at the assigned worktree and `d5a85a80e1c1caccb4167426e104f48a0d477723` before edits. |
| `Get-Content` and `rg` for task, ADR, standards, template and guard files | Read the P1-02 handoff, project status, backlog entry, ADR-0002, ADR-0008 R12 and R13, resource pipeline, governance and engineering standards. Inspected the inventory CSV template and privacy guard. |
| `node --version` and `git --version` | `v24.20.0` and `git version 2.55.0.windows.3`. |
| `node --test tools/content/` before adding the directory entry | `MODULE_NOT_FOUND` for the directory. The local test entry now resolves the exact handoff command. |
| `node --test tools/content/inventory.test.mjs` before implementation | First-run test failed with `MODULE_NOT_FOUND` for `inventory.mjs`. |
| `node --test --test-name-pattern 'a second run' tools/content/` before and after reconciliation | Initially reported `new=1` for a known path. After reconciliation, the targeted test passed. |
| `node --test tools/content/` | Full output below. |
| `Get-ChildItem -LiteralPath tools/content -Filter '*.mjs' \| ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }` | Exit 0, no output. |
| `git diff --check` and `git check-ignore .scratch/inventory-test` | Whitespace check had no output. Ignore check returned `.scratch/inventory-test`. |
| `git config --get core.hooksPath` and `Get-Command gitleaks -ErrorAction SilentlyContinue` | `.githooks`. An executable named `gitleaks` was not found on the command path. |

```text
✔ first run writes the template schema, stable IDs and conservative defaults (8655.4108ms)
✔ a second run is byte-identical and preserves human edits and CSV format (10012.9671ms)
✔ updates a changed hash and size while keeping the original ID and intake state (6354.9767ms)
✔ retains missing rows and their first missing note and never reuses their IDs (8578.1211ms)
✔ flags later duplicate rows by ID and appends the marker once (7849.8476ms)
✔ skips excluded folders without listing them and skips guides, hidden files and links (6576.6933ms)
✔ round-trips quoted path fields with commas, double quotes and line breaks (6275.3125ms)
✔ dry run matches write counts including changes and missing files, and creates nothing (5790.926ms)
✔ rejects roots and outputs outside a checkout’s .scratch exception (335.9433ms)
✔ rejects linked root and output paths as well as direct excluded paths (836.1145ms)
✔ requires both paths outside platform (492.4258ms)
✔ uses platform defaults against synthetic sibling directories (2469.6531ms)
✔ an active writer lock preserves both the other writer’s lock and its output (161.1215ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64823.7795
```

## Tests

| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Node CLI integration, final run | Yes | 13 | 0 | All fixtures generated under `.scratch/inventory-test/`. |
| JavaScript syntax | Yes | 5 files | 0 | An application build, type check and lint are outside the scope of this standalone CLI. |
| POSIX filesystem check | No | | | Unverified. The implementation was tested on native Windows. |
| Real inventory | No | | | Unverified. The owner alone runs it against real data. |

## Files

- Created `tools/content/inventory.mjs`, `inventory-csv.mjs`, `inventory-files.mjs`, `inventory-rows.mjs`, `inventory.test.mjs` and the local `package.json` under `tools/content/`, plus this report.
- Modified `docs/content/resource-pipeline.md` §2.
- Removed no tracked files.

## Decisions made without explicit instruction

- Assign new IDs above the highest stored ID in lexical path order. A file at the top level has an empty category. First-seen and history dates use UTC.
- Missing and duplicate counts describe the current scan. A missing row keeps its first missing date. Among currently present rows, the lowest ID with that hash is the duplicate reference. Prior annotations are retained when circumstances change.
- Refuse any output within the input tree and reject linked option paths before scanning. The checkout guard also applies when an explicit path points into another checkout.
- Use an exclusive sidecar lock for writers. A dry run takes no lock. A no-op keeps the prior backup intact.
- Use Node's built-in modules and Windows' inbox PowerShell for the Windows Hidden attribute. No packages or lockfile are required. The scoped test entry lets Node resolve the handoff's directory argument without changing the repository manifest.

## Deviations from the task

- The report references its enclosing commit by a Git command because its literal SHA can only be obtained once the report is committed. The handoff summary supplies the resulting full SHA.

## Security and privacy notes

- All resource and workbench access in execution used generated fixtures within the assigned worktree. The real resource, workbench and secrets directories were neither opened nor listed.
- Resource file data is read only into the hashing buffer. Standard output defaults to counts. Verbose runs expose scanned and missing paths with JSON escaping. Error output omits paths and contents.
- The configured hook is `.githooks/pre-commit`. Its optional gitleaks check was Unverified because the command was unavailable.

## Problems encountered

- Node on this machine required an entry point to run a directory passed to `node --test`. The scoped manifest points that entry at the test file.

## Known limitations

- The Windows scan invokes inbox PowerShell for each populated directory to read the Hidden attribute. This adds startup time per directory.
- Keep directory paths stable during a scan. Node does not provide portable handle-relative directory traversal. A forced termination can leave the writer lock behind.
- A missing row records the first observed absence. The existing CSV schema has no separate state field for each later absence and reappearance.

## Remaining work

- Claude Code independent verification in P1-02-V and any owner-run check on real data.

## What the verifier should check first

- From the P1-02 worktree, run `node --test tools/content/`. On the implementer's Windows run it took about 65 seconds. Keep the computer awake, with no internet connection required. The suite may run alongside documentation, reviews and other zero-dependency work as permitted by ADR-0008 R12.
- Review the visited-path test, path guard and atomic rename before any real-data use. The test and code review can run at the same time.

## Recommended next actions

- Hand off to the assigned P1-02-V verifier. The owner runs the real-data dry run and write sequentially when ready, from `PrinceHQ/platform`.

## C1 corrections

**Implemented** on `task/P1-02-content-inventory` on 2026-12-11. Started from the clean handoff commit `576ee11d56db2efb708bbea0588a4435f2618715`. From the P1-02 worktree in PowerShell, the approved `git merge main` produced `0b6134f8c0a0c0e60efb3a33a5ead4744c2b3351` with no conflicts. Independent verification by P1-02-C1-V is pending.

| Finding | Evidence |
| --- | --- |
| 1 and ADR-0010 D6 | The missing-options test runs a CLI copy in a checkout named `checkout`. Tests pass both options to the actual entry point. A second runner executes the other 17 cases from a generated checkout named `platform` and compares the file lists, sizes and modification times of both synthetic sibling trees before and after. |
| 2 and ADR-0010 D5 | Tests cover a plain duplicate of a present row and a matching hash on a missing row. The rename test checks that the new ID has conservative defaults and that the original row keeps the owner's entries. Repeat runs leave each marker in place. |
| 3 and ADR-0010 D7 | Lock contention emits the lock name and the recovery instruction without an absolute path. Tests check that a locked run and a dry run leave temporary files alone, that stale files are removed while the writer holds the lock, and that the CSV and backup temporary files are synced after writing and before renaming. |
| 4 and ADR-0010 D7 | On Windows the scan launches PowerShell once. The listing probe recorded only the synthetic root and its visible subfolder. It also confirmed that the CLI opened only the two visible resource files. |
| 5 and ADR-0010 D7 | CSV tests check trailing blank lines, unchanged bytes on a no-op, the backup on update and refusal of blank records within the CSV. A fixed clock at 00:30 Kigali time verifies the dates for a new, changed and missing file. |

The output directory has one writer lock shared by all `--out` names so a run cannot clean up another current writer's temporary files. The shared lock name and temporary-file pattern are reserved output names. When several missing rows share a hash, the rename note references the lowest missing resource ID. A simultaneous match to a present file retains the duplicate annotation and count. Trailing blank lines stay in an unchanged CSV and its backup even when a rewritten CSV omits them.

### 40-folder timing

From `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-02` in PowerShell on Node v24.24.0, ran `node tools/content/inventory.mjs --root $inputDir --out $outCsv --dry-run` before and after the corrections. The runs were sequential and offline against the same generated input under `.scratch/inventory-test/`, with one tiny text file per folder. The baseline was **34,927 ms**. The first corrected run was **1,312 ms** and the final corrected run was **882 ms**. All returned exit 0 and `scanned=40 new=40 changed=0 missing=0 duplicates=0 skipped=0`, and the output directory was never created. The independent review's earlier measurement was 13,540 ms with its own 40-folder fixture.

### Verification

From the same worktree in PowerShell, `node --check` exited 0 for all five inventory JavaScript modules. The first nested check inherited Node's test worker mode and produced no proof of execution. After starting a fresh test runner, the copied suite ran all 17 cases. The outer assertion was corrected to match successful cases in the output because Node excludes the recursive case from its totals.

An in-memory `node --input-type=module` probe returned `Overlapping rename and duplicate references passed.` It checked the lowest missing ID, a distinct present match and the duplicate count. `git diff --check` exited 0 with no whitespace diagnostics.

Final output from `node --test tools/content/` in PowerShell from the P1-02 worktree, exit 0. The suite ran after the timing check.

```text
✔ first run writes the template schema, stable IDs and conservative defaults (1427.8206ms)
✔ a second run is byte-identical and preserves human edits and CSV format (2595.5574ms)
✔ updates a changed hash and size while keeping the original ID and intake state (2125.5723ms)
✔ retains missing rows and their first missing note and never reuses their IDs (4652.754ms)
✔ flags later duplicate rows by ID and appends the marker once (3614.1544ms)
✔ links a possible rename to its missing row and gives the new row conservative defaults (2786.4744ms)
✔ uses the local calendar date just after midnight (1412.8061ms)
✔ tolerates trailing blank lines and still rejects blank records between rows (2637.3872ms)
✔ skips excluded folders without listing them and skips guides, hidden files and links (898.3924ms)
✔ round-trips quoted path fields with commas, double quotes and line breaks (1516.9228ms)
✔ dry run matches write counts including changes and missing files, and creates nothing (3345.9378ms)
✔ rejects roots and outputs outside a checkout’s .scratch exception (456.7313ms)
✔ rejects linked root and output paths as well as direct excluded paths (710.388ms)
✔ requires both paths outside platform (403.9296ms)
✔ uses platform defaults against synthetic sibling directories (678.4877ms)
✔ the suite in a synthetic platform checkout leaves its sibling folders unchanged (27954.9143ms)
✔ an active writer lock preserves both the other writer’s lock and its output (270.3675ms)
✔ removes stale inventory temps under the lock and syncs both replacements before renaming (1264.6489ms)
ℹ tests 18
ℹ suites 0
ℹ pass 18
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 59000.7362
```

The real owner-resources, content-workbench and secrets folders were never used for a tool run, test or listing. POSIX execution, physical power-loss durability and optional gitleaks scanning are Unverified. The `.githooks` hook is configured, and gitleaks was unavailable on the command path.
