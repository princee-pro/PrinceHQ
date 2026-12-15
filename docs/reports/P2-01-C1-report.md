# P2-01-C1 report · Import hardening and review queue verification

| Field | Value |
| --- | --- |
| Agent | Codex (GPT-6) |
| Phase | T2, Experience |
| Date | 2026-12-15 (Africa/Kigali) |
| Starting state | `task/P2-01-C1` at `f7329ed682849605af3598d88bbf48f2bc7c0640`, clean |
| Ending state | `task/P2-01-C1`, implementation and review report in the task commit |
| Overall status | **Implemented**. Part A awaits the lead architect's review. Memory pressure blocked two integration files. |

## Summary

The importer treats raw rich text and JSON as data. Only schema validation creates references that can trigger a lookup.
Media checks reject links and junctions and keep upload bytes tied to a checked file handle.
Import diagnostics use fixed codes and positional context. Correspondence GET renders both controls without reading either channel value.
Public credential IDs are selected only through an anonymous query restricted to opted-in records.
The review queue verdict is **Verified with findings**. Plain Publish can carry a different draft visibility into an existing live record. [P2-03-V review](reviews/P2-03-V-review.md)

## Acceptance criteria

| Finding | Result | Fix and evidence |
| --- | --- | --- |
| F1 · Raw data mistaken for import references | Met | Internal reference instances are created only by relationship and upload validation. The importer leaves raw rich text and JSON opaque and rechecks target and media constraints before privileged operations. A synthetic importer test verifies the raw values passed to the document write and asserts that only the expected document lookup and write occur. [Importer](../../apps/web/src/import/content-package.ts) · [Regression test](../../apps/web/tests/unit/content-package.test.ts) |
| F2 · Linked media paths | Met | The importer checks the directory and entries with `lstat` and `realpath` and passes bytes read from a verified regular-file handle to Payload. Tests cover a real Windows junction and the linked-file rejection branch. [Media checks](../../apps/web/src/import/content-package.ts) · [Regression tests](../../apps/web/tests/unit/content-package.test.ts) |
| F3 · Value-bearing diagnostics | Met | The importer reports record positions, schema paths and fixed codes. The CLI silences Payload's logger and handles unexpected initialization, import and cleanup errors with fixed codes. The marker tests cover raw diagram IDs and targets, filenames, unknown keys, Contact fields, CLI options and unexpected errors. [CLI](../../apps/web/scripts/import-content.ts) · [CLI tests](../../apps/web/tests/unit/import-cli.test.ts) · [Output contract](../content/content-package.md) |
| F4 · Privileged Correspondence GET reads | Met | Channel availability returns both booleans without opening Payload. The page test renders both POST forms with the anonymous data readers mocked and asserts the privileged client is unused. [Channel helper](../../apps/web/src/server/correspondence/channels.ts) · [Page test](../../apps/web/tests/unit/correspondence-channels.test.ts) |
| F5 · Trusted client address | Known limitation | P1-04 owns the ingress trust boundary. Effective per-client enforcement still depends on trusted hosting infrastructure supplying the key. [Original finding and fix](reviews/P2-01-V-review.md#findings) |
| F6 · Credential ID query projection | Met | The shared projection omits the ID. A second anonymous query selects it only for opted-in records among the records already returned. Payload field access and the mapper's opt-in check both remain in place. Tests cover the archive, programme exhibit courses and a revoked opt-in. [Credential queries](../../apps/web/src/server/public-data/credentials.ts) · [Projection tests](../../apps/web/tests/unit/public-credentials.test.ts) |

## Tests and commands

Commands ran from `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-01-C1`. Integration files ran separately. They use throwaway schemas on Neon dev.

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Exit 0 with the frozen lockfile and 673 packages added from cache. |
| `pnpm.cmd --filter web test:unit` | Final run exited 0. 13 files passed, 155 tests passed and 1 native file-symlink test skipped (156 total). |
| `pnpm.cmd --filter web exec tsc --noEmit --incremental false` | Exit 0 after narrowing the Payload logger type at the configuration boundary. |
| `pnpm.cmd --filter web exec eslint <changed TypeScript files>` | Exit 0. Checked the changed TypeScript files listed in this report. |
| `pnpm.cmd --filter web test:int tests/integration/review.int.test.ts` | Exit 0. 9 passed in 251.05 seconds. The original PowerShell invocation hit the local script execution policy before Vitest started, so the retry used the native `.cmd` shim. |
| Monitored Vitest run of `tests/integration/import.int.test.ts` from `apps/web` | **Unverified**. The memory monitor cancelled two attempts, one during loading and one during setup. Zero test cases ran. |
| Monitored admission for `tests/integration/correspondence.int.test.ts` from `apps/web` | **Unverified**. The file did not start. Free memory failed the sustained admission check after an import attempt dipped to 229,498,880 bytes. |
| `git diff --check` | Exit 0. |

The monitored runs used `node --input-type=module - <test file>` with Vitest's Node API, one integration file per invocation. The monitor sampled free memory every 500 ms and requested cancellation at or below 1 GiB plus 128 MiB to leave room for teardown. After the second cancelled import attempt, subsequent admission checks required consecutive samples above a higher launch reserve. The existing test configuration and assertions were used throughout.

## Files

- Created three unit-test files and the two reports.
- Modified the importer and CLI, exhibit diagnostics, Correspondence channels, public credential data, importer tests and the content-package documentation.

## Decisions made without explicit instruction

- Diagnostic positions use sorted record-file order and zero-based record indices, so the CLI can locate failures without printing package-supplied names.
- The importer supplies the upload buffer from its checked file handle. The CLI uses a silent Payload logger for this invocation.

## Known limitations and deviations

- The review integration file started with 2,237,972,480 bytes free. A check during the run recorded 689,905,664 bytes. The file completed through teardown.
- The monitored import attempts cancelled before any test case began. The sampled minima during cancellation and teardown were 969,076,736 and 229,498,880 bytes. Import persistence, media re-encoding and live Correspondence POST behavior remain **Unverified** in this task.
- Native Windows file-symlink creation was refused with `EPERM`. The junction test uses a real filesystem link, and the linked-file branch also has a filesystem-metadata test.
- Builds, dev servers and live HTTP checks are **Unverified** in this task.

## Remaining work

The lead architect reviews Part A and decides how to address R1. The import and Correspondence integration files still need full runs with sufficient free memory. P1-04 owns F5.
