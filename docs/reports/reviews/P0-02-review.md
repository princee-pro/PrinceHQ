# P0-02 review of P0-01 environment discovery and workspace installation

| Field | Value |
| --- | --- |
| Commit reviewed | `d5a85a80e1c1caccb4167426e104f48a0d477723` (`task/P0-01-environment`) |
| Verifier (tool and model) | OpenAI Codex (GPT-6) |
| Date | 2026-12-11, Africa/Kigali |
| Verdict | **Changes required** |

## Method

I used P0-02 and the architect's run notes as the verification instructions, and P0-01 as the acceptance specification. I used the implementer's report to identify claims and test cases. The results below came from my own checks. I also read ADR-0002, ADR-0006, the architect's ADR-0008 handoff, the relevant governance and security rules, the hook and initializer source, and the pinned Git diff.

Repository and host commands ran in PowerShell from `C:\Users\princ\source\repos\PrinceHQ\platform`. Host, path and Git inspection were independent. Each guard probe ran in its own `.scratch/verify-guard/<case>` clone, sequentially from clone and SHA check through local hook configuration, setup, staging, commit and assertions. I also ran a separate initializer probe in a synthetic workspace under `.scratch`. All write operations were confined to `.scratch`. The branch and real P0-04 worktree were outside the write scope. I used the approved initializer for existence checks and inspected no private file contents.

### Environment measurements

The following commands were run from `platform`.

| Commands | Independent result and comparison with `environment.md` §2 |
| --- | --- |
| `Get-ComputerInfo -Property OsName,OsVersion,WindowsEditionId,OsBuildNumber` | Windows 11 Home `10.0.26300`, `Core`, build `26300`. Matches. |
| `Get-CimInstance` for `Win32_ComputerSystem`, `Win32_Processor`, `Win32_OperatingSystem`, `Win32_PhysicalMemory` | HP ENVY x360 Convertible 15-cn1xxx, i7-8565U, 4 cores and 8 logical processors, 64-bit OS, one 8 GiB module at speed 2400, `8369459200` bytes physical and `8173300` KiB OS-visible. Free RAM `983316` KiB (0.94 GiB), a current sample. |
| `Get-PSDrive -PSProvider FileSystem`, `Get-Volume -DriveLetter C`, `Get-PhysicalDisk`, `Get-Partition -DriveLetter C`, `Get-Item -LiteralPath ..` | C: only (PowerShell also shows a Temp drive rooted on C:). C: `208245923840` bytes used and `46623051776` free (43.4 GiB), compared with `46659178496` free in the P0-01 drive sample. C: and PrinceHQ remain on disk 0, the `256060514304`-byte Toshiba `KXG50ZNV256G` NVMe SSD. |
| `git --version`, `node -v`, `npm -v`, `corepack --version`, `python --version`, `rustc --version`, `gh --version` | Git `2.55.0.windows.3`, Node `v24.20.0`, npm `11.19.0`, Corepack `0.35.0`, Python `3.14.6`, Rust `1.99.0 (b940084d7 2026-09-28)`, GitHub CLI `2.103.3`. Match. |
| `claude --version`, `codex --version` | Claude Code `2.1.345` (documented `2.1.341`) and Codex CLI `0.177.1` (documented `0.175.0`). |
| `pnpm -v`, `docker --version`, `gitleaks version`, `psql --version` | PowerShell reported all four commands unavailable, consistent with the historical rows. The optional gitleaks scan is Unverified. |
| `wsl.exe --status`, `wsl.exe -l -v` | Default version 2 and WSL1 unavailable, exit 0 for status. No distributions installed, list exit -1. Matches. |
| `git config --global --get` for `user.name`, `user.email`, `core.autocrlf` | Both identity fields set (exit 0), values suppressed. `core.autocrlf` unset (exit 1). Matches the recorded end state. |
| `gh auth status`, `curl.exe -sI --max-time 15 https://registry.npmjs.org` | GitHub CLI reported github.com keyring login, HTTPS protocol and the four documented scopes, exit 0. Registry returned `HTTP/1.1 200 OK`, curl exit 0. The account name and token were suppressed. |

### Workspace, repository, ignore rules and documentation

- The live `node tools/workspace/init-workspace.mjs --check` returned `Missing items: 0`, `Present items checked: 40`, exit 0. In the synthetic workspace I extracted the pinned initializer and templates with `git archive`, set Git's discovery ceiling to `.scratch` for that probe, and placed sentinels in synthetic `START-HERE.md` and synthetic `worktrees/README.md`. Running the initializer from the synthetic `platform` directory in dry-run, apply and check order returned exits 0, 0 and 0. Dry-run would create 66, apply created 66, both kept 2, and check reported zero missing. Both sentinel files stayed byte-identical at every step. The synthetic workspace was removed.
- `git -C .. rev-parse --show-toplevel` reported `fatal: not a git repository (or any of the parent directories): .git`, exit 128. The platform top level resolved to the expected path. Effective and local `core.hooksPath` were both `.githooks` and local `core.autocrlf` was `false`. `git log --oneline main` returned `9900c81 chore: initial PrinceHQ platform import (P0-01)` and `git rev-list --count main` returned 1. The only P0-01 commit above it was the pinned `d5a85a8`. The separate P0-04 ref was present as anticipated by the handoff.
- `git ls-files` returned 59 tracked paths. Filtering for private or secret-like paths and image, PDF and Office extensions returned zero. `git ls-tree -r --name-only main` counted 57 initial-import paths. `git diff --check main...task/P0-01-environment` returned exit 0. The branch was clean when pinned and on the post-probe recheck.
- `git check-ignore -v -- .scratch/x .env node_modules/x owner-resources/x .claude/settings.local.json apps/web/.env.local .claude/worktrees/x` returned exit 0 and the following seven rules from `.gitignore`.

| Path | Line and rule |
| --- | --- |
| `.scratch/x` | 64, `.scratch/` |
| `.env` | 14, `.env` |
| `node_modules/x` | 43, `node_modules/` |
| `owner-resources/x` | 7, `owner-resources/` |
| `.claude/settings.local.json` | 66, `.claude/settings.local.json` |
| `apps/web/.env.local` | 15, `.env.*` |
| `.claude/worktrees/x` | 65, `.claude/worktrees/` |

- I resolved 41 concrete references in `AGENTS.md`, `CLAUDE.md` and `docs/README.md` against their documented roots. Zero were broken. The task, report and ADR naming patterns had matches. `git check-ignore -v` confirmed the two optional local state paths in `CLAUDE.md`. The approved initializer supplied workspace existence evidence. I used the assigned privacy exclusions for the private paths.
- `Test-Path -LiteralPath 'C:\Users\princ\source\repos\PrinceHQ-apply.tmp'` returned `False`.
- `git diff main...task/P0-01-environment --stat` listed `.claude/settings.json`, `docs/governance/agent-collaboration.md`, `docs/operations/environment.md`, `docs/reports/P0-01-report.md` and `docs/status/project-status.md`, with 296 insertions and 29 deletions. The plain P0-01 task covers three file changes and its original project-status rows. The collaboration paragraph and D-01 through D-03 depend on Addendum A1. ADR-0008 R12 independently formalizes the concurrency decision, and R14 records the ADR dispositions. The separate original approval record for all four A1 items was unavailable in the assigned material. `templates/resource-kit/folders.json` was already in `main`, outside this comparison range.

### Isolated privacy guard re-test

Every case began at the reviewed SHA in its own local clone with `core.hooksPath=.githooks` and a synthetic local identity. I used `git add -f -- <path>` and confirmed that the index contained only the named staged path. A blocked case required exit 1, the hook's `PRINCEHQ PRIVACY GUARD: commit blocked.` line, the exact case-specific diagnostic and an unchanged `HEAD`. The positive case required exit 0, the commit summary with the expected subject and an advanced `HEAD`. The key-shaped value was assembled at run time and is omitted from this review.

| Case | Exit | Independent observation |
| --- | --- | --- |
| E14.1 `.env` | 1 | `secret-like file: .env` |
| E14.2 `keys/test.pem` | 1 | `secret-like file: keys/test.pem` |
| E14.3 `notes/sample.pdf` | 1 | `document/media file outside approved asset folders: notes/sample.pdf` |
| E14.4 `private/plan.md` | 1 | `private path: private/plan.md` |
| E14.5 `content-workbench/x.md` (synthetic path) | 1 | `private path: content-workbench/x.md` |
| E14.6 6 MiB `big.bin` | 1 | `file larger than 5 MB: big.bin (6291456 bytes)` |
| E14.7 `fake-key.txt` | 1 | `staged lines contain a secret-shaped string or a credential URL` |
| E15 `ordinary.txt` | 0 | Commit `f1fbb0e` created in the scratch clone with the expected subject. |
| Additional 1, nested `apps/web/.env.local` | 1 | `secret-like file: apps/web/.env.local` |
| Additional 2, synthetic `notes/résumé.pdf` | 0 | Expected exit 1 and the document/media diagnostic. The diagnostic was absent and scratch commit `2b189d1` contained the 20-byte fixture. A read-only Git name listing displayed the name as a quoted, escaped path. |
| ADR-0008 R1, large staged blob with small working copy | 0 | Expected exit 1 and the size diagnostic. The index had 6,291,456 bytes and the working copy had 1,024 bytes before commit. Scratch commit `5a9a111` stored 6,291,456 bytes. **Known, fixed in P0-04** (architect's handoff). Verification of the P0-04 commit is outside this review. |

Cleanup is **Blocked**. The active GStack `careful` PreToolUse hook rejected the PowerShell recursive removal command after the run. Read-only inspection confirmed the intended `.scratch/verify-guard` directory contains the 11 probe clones and their temporary support directory. The clones contain synthetic fixtures. The synthetic workspace used for the initializer probe was cleaned separately.

### Claude Code settings

`.claude/settings.json` parsed with 7 deny rules and 38 ask rules (19 matching entries per shell). Current documentation supports the filesystem-root `//` patterns, the relative `.env` and `.env.*` filename patterns at any depth under the current directory, and the later same-source `!.env.example` exception. The Read and Edit rules are consistent with the F19 intent for Claude Code file tools. The `.env` deny patterns apply within the current working directory tree. Built-in permission checks cover some shell actions and the vendor documents native Windows shell execution as unsandboxed. **Enforcement: Not verifiable from Codex.** I checked serialized rules against the vendor documentation and did not run a Claude Code file-access or Git approval action. [Claude Code path rules](https://code.claude.com/docs/en/permissions#how-path-patterns-match), [Claude Code sandbox support](https://code.claude.com/docs/en/sandboxing)

The ask patterns cover the listed ordinary Bash and PowerShell command spellings. As written, they miss Git invocations with global options before the subcommand, which also limits coverage of history edits. Other Claude Code settings or the session's permission mode can still impose a prompt. [Claude Code command matching](https://code.claude.com/docs/en/permissions#what-a-bash-rule-doesn-t-match)

## Acceptance criteria, checked independently

| Criterion | Verdict | Independent evidence |
| --- | --- | --- |
| AC1 | Pass | Every §2 row had a value or a missing-tool entry, and I repeated every listed host check. The two agent CLI versions and live capacity samples changed. |
| AC2 | Pass | Live check found zero missing items. Both synthetic sentinels survived dry-run and apply byte-for-byte. The historical P0-01 pre-install contents are Unverified. |
| AC3 | Pass | Parent Git discovery failed with exit 128, platform resolved correctly, and effective `core.hooksPath` was `.githooks`. |
| AC4 | Pass | Zero matches in the 59 tracked paths for the checked private, credential, image, PDF and Office patterns. |
| AC5 | Pass for the specified cases | All seven E14 cases blocked with the matching diagnostics and E15 committed. The extended verification exposed the additional major finding below. |
| AC6 | Could not verify | Static Read/Edit intent checked against current documentation. Live Claude Code enforcement is Not verifiable from Codex. Separately, the surrounding F19 ask coverage is incomplete. |
| AC7 | Pass | One commit on `main` and only the pinned P0-01 task commit above it on the reviewed branch. |
| AC8 | Pass for current state and report contents | All four missing executables remained unavailable and the report lists a recommended option for each. P0-01's historical install activity is Unverified. |

## Findings

| # | Severity | Finding | Evidence | Suggested correction scope |
| --- | --- | --- | --- | --- |
| 1 | Major | The guard accepted a PDF with a non-ASCII filename outside the approved asset folders. | Additional case 2 committed. The hook feeds Git's line-oriented, quoted path output into raw path checks (`.githooks/pre-commit:27,44,50`). | Give the hook a lossless path representation for all path and staged-blob checks. Add the Unicode PDF negative case alongside an ordinary text positive case in the standing guard harness. Coordinate with P0-04 and verify the resulting commit. |
| 2 | Major | The checked-in Claude Code rules only ask for selected Git command spellings. | `.claude/settings.json:14–51` anchors ask patterns to the ordinary spelling. The vendor documents different matching when Git global options precede the subcommand. Effective enforcement is Unverified. [Claude Code command matching](https://code.claude.com/docs/en/permissions#what-a-bash-rule-doesn-t-match) | Define the supported Git approval boundary for both shells, enforce it across supported spellings, and verify with synthetic repositories in Claude Code. |
| 3 | Major | The reviewed commit lacks the `secrets/` deny rules required by ADR-0008 R13. | The 7 deny entries cover the two original private directory names and `.env` patterns. There is no `secrets/` entry. The architect assigned the R13 update to P0-04. | Keep the R13 correction in closeout and verify Read/Edit refusal using synthetic fixtures, along with nested `.env.local` and the `.env.example` exception. |
| 4 | Minor | The written P0-01 scope alone does not cover the collaboration paragraph or the three owner-decision rows. | The five-file diff includes these changes. The report attributes them to A1.2 and A1.3. ADR-0008 records the later resolutions, while the original approval record for the expanded scope was unavailable to this review. | Reference the authoritative A1 authorization in the review record and align the collaboration paragraph with ADR-0008 R12. |
| 5 | Note | Review cleanup is Blocked, with 11 synthetic probe clones remaining. | The active GStack `careful` pre-tool hook rejected recursive removal. A read-only check confirmed the target and its expected contents under `.scratch/verify-guard`. | Remove the verified temporary directory through a GStack-permitted cleanup action. |
| 6 | Minor | The readiness documents give conflicting guidance about Claude Code and concurrency. | `docs/status/project-status.md:39` suggests Claude Code might be absent. `docs/operations/environment.md:3,43` retains the partially-known status and the one-agent-until-upgrade rule. The CLI ran and R12 defines the current concurrency policy. | Reconcile the current status and concurrency guidance in closeout. Date the historical measurements and preserve the observed CLI version changes as verification evidence. |
| 7 | Note | The editable resource-kit description still uses the old FIXL spelling. | `templates/resource-kit/folders.json:57,62` uses `FIXL` in descriptions while the child path and title use FXIL. D-01 confirms FXIL. The generated private copies were outside the inspection scope. | Update the public template wording in a scoped task and let the owner handle any private generated copies. |

## Claims in the implementer's report that I could not confirm

- The Claude Code session's model and the claimed F20 refusal messages are historical. Live enforcement is Not verifiable from Codex.
- The initial absence of global Git identity, historical absence of installs, original no-overwrite state and the full owner-approved Addendum A1 are Unverified. The current identity, tool availability, no-overwrite regression probe and recorded ADR text are independently evidenced above.
- The reported creation and deletion of `PrinceHQ-apply.tmp` is historical. Its current absence is Verified.

## Security and privacy check

- [x] The tracked-path filter found no prohibited files. A pattern scan of all 296 added lines found zero matches for the hook's credential patterns. Documentation mentions private paths. The review inspected no real private contents.
- [ ] Full historical write-scope compliance is Unverified. The original report discloses an out-of-scope temporary file and cites A1 for the other changes. P0-02 wrote inside `.scratch`.
- [x] The reviewer left project controls intact. The baseline diff creates Claude Code settings and contains no changes to the hook or ignore rules.

## Disagreements with the implementer

- The seven E14 results and the positive control reproduce. The additional Unicode filename case demonstrates that the evidence supports those seven cases and leaves a gap in the guard's filename handling.
- I treat the reported F20 results as historical implementer evidence, and the Git ask patterns as partial for F19. The implementer's report also flags the scope of those patterns.

## Recommendation

**Changes required** before acceptance. Include the filename handling fix and its regression test in P0-04 if the architect can still amend its scope, or assign correction task `P0-01-C1`. Resolve the Git ask coverage with an explicit scope and verify the resulting settings in Claude Code. Carry the ADR-0008 R1 and R13 work through the existing P0-04 verification. Record the A1 authority and reconcile the stale readiness guidance. The remaining P0-02 scratch cleanup needs the GStack-permitted Windows removal path.
