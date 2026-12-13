# P1-02: Content inventory CLI (zero dependencies)

| Field | Value |
| --- | --- |
| Phase | T1 (content track) |
| Risk tier | R2 (it touches the privacy boundary by design) |
| Implementer | Codex |
| Verifier | Claude Code (task P1-02-V, issued after this report) |
| Branch | `task/P1-02-content-inventory`, created from `d5a85a8`. It does not depend on P0-04 or P1-01. |
| Worktree | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-02`. The owner creates it before starting Codex. |
| Heavy commands | None. Node standard library only; no install, no lockfile. Safe to run while Claude Code runs P1-01. |
| Expected duration | 40 to 70 minutes |
| Binding inputs | `docs/content/resource-pipeline.md` §2 (columns and status values), ADR-0002, `AGENTS.md`, ADR-0008 R12 and R13 (in `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-2\`) |

## Goal
`tools/content/inventory.mjs` scans an owner-resources folder and creates or updates the resource inventory CSV. It must **never read file contents beyond hashing them**.

## Behaviour
- **Usage.** `node tools/content/inventory.mjs [--root <dir>] [--out <csv>] [--dry-run]`.
  - Defaults apply only when the repository folder is named `platform`: `<repo>/../owner-resources` and `<repo>/../content-workbench/inventory/resource-inventory.csv`.
  - From any other checkout, both options are required. Exit with code 2 and a message if they are missing.
- **Skips:**
  - `90-restricted/` and `_templates/` entirely (it never even lists them);
  - hidden files and folders;
  - `desktop.ini` and `Thumbs.db`;
  - files named `README.md` (generated folder guides).

  Symlinks and junctions are never followed.
- **One row per file.** Use exactly the columns of the existing CSV header (see `templates/workspace/workbench/resource-inventory.csv`). Paths are relative to the root, with forward slashes.
- **Machine-owned columns:**

  | Column | Value |
  | --- | --- |
  | `resource_id` | `R-0001` and so on, assigned once, never reused, kept by path |
  | `original_path` | relative path |
  | `category` | first folder segment |
  | `date_received` | first-seen date, ISO |
  | `sha256` | file hash |
  | `size_bytes` | file size |
  | `processing_status` | `new` on first sight |

- **Human-owned columns** (`source`, `related_records`, `verification_status`, `publication_status`, `sensitivity`, `inconsistencies`, `missing_information`, `notes`) are **never overwritten**. Defaults for new rows: `verification_status=unverified`, `publication_status=not-for-publication`, `sensitivity=personal`.
- **Changes:**
  - Hash changed for a known path: update the hash and size, and append `content changed <date>` to `notes`.
  - File gone: keep the row and append `missing since <date>` to `notes`. Never delete rows.
  - Same hash at two paths: append `duplicate of R-xxxx` to `notes` on the later row.
- **CSV.** RFC 4180 quoting (commas, quotes and newlines in names). UTF-8. Preserve the existing file's line endings and byte-order mark if present; otherwise LF without a BOM.
- **Atomic write.** Write a temporary file next to the output, then rename it. Keep one backup: `resource-inventory.csv.bak`.
- **Safety:**
  - Refuse if `--out` resolves inside the Git repository, unless it is under `.scratch/` (for tests).
  - Refuse if `--root` resolves inside the repository, unless it is under `.scratch/`.
- **Output.**
  - Prints counts only: scanned, new, changed, missing, duplicates, skipped.
  - Never prints file contents.
  - Prints file names only with `--verbose`.
- **`--dry-run`** writes nothing and prints the same counts.

## Tests
- Use `node --test tools/content/`. No dependencies.
- Fixtures are **generated at test time** under `.scratch/inventory-test/`. Commit no binary or document fixtures (the guard blocks them anyway).
- Cases:
  1. first run;
  2. second run is idempotent (byte-identical output);
  3. human columns survive a rerun;
  4. changed content;
  5. missing file;
  6. duplicate;
  7. skips `90-restricted`, `_templates`, hidden files and `README.md` (prove it never opens anything under `90-restricted`, for example with a file there whose read permission is removed, or by asserting on the visited-paths list);
  8. quoting with `,`, `"` and a newline in file names;
  9. dry run writes nothing;
  10. refuses `--out` or `--root` inside the repository;
  11. missing options outside `platform` → exit 2.

## Privacy (non-negotiable)
- You must **not** run the tool, or any listing, against the real `C:\Users\princ\source\repos\PrinceHQ\owner-resources` or `content-workbench`. Synthetic fixtures only. **The owner runs it on real data.**
- Never open `C:\Users\princ\source\repos\PrinceHQ\secrets`.

## Write scope
Allowed: `tools/content/**`, `docs/reports/P1-02-report.md`, and a short usage section appended to `docs/content/resource-pipeline.md` §2.

Do not touch root `package.json`: P1-01 owns it. Root scripts are added after both merge.

## Commits
- Your sandbox cannot write to Git's internal folder. Ask the owner to approve `git add` and `git commit` commands, and only those.
- Branch only. Never merge or push.

## Report and stop
- Write `docs/reports/P1-02-report.md` from the task-report template, with `node --test` output and the final commit SHA.
- Commit it, then print a five-line summary.
