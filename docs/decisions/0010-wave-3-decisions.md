# ADR-0010: Wave 3 decisions

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-11 |
| Decider | Lead architect, under the owner's delegated authority |
| Inputs | P0-06-V, P1-01-V and P1-02-V reviews (`platform/.scratch/reports/`); the P1-01 report; the owner's instruction of 2026-12-11 |
| Amends | ADR-0008 R3, R7 and R10 (how they are met and measured) |

## Decisions

### D1. Phase Zero is merged
- P0-06-V verified the guard fix. Its only failed criterion (AC4) is one line of trailing whitespace that the architect's own handoff introduced.
- The architect waives AC4 for that line, and the owner merges P0-01, P0-04 and P0-06 into `main`, in that order, with `--no-ff`. The whitespace and the other P0-06-V notes are fixed in P0-07.

### D2. Public HTML has a real staleness ceiling (ADR-0008 R3)
P1-01-V showed that the cached pages carried a one-year `stale-while-revalidate`, so a failed regeneration could serve withdrawn content for a year.

- Public pages target 60 seconds and must never serve HTML older than 300 seconds.
- `expireTime` (or the equivalent cache-life setting) is at most 300 seconds.
- When regeneration fails after expiry, the page fails closed (error), never stale.
- The proof uses synthetic data on a local production build and covers two cases: a normal withdrawal, and withdrawal with the revalidation hook disabled.

### D3. Public pages do not hydrate until P1-04 (ADR-0008 R7)
- The strict public CSP (`script-src 'self'`, no `'unsafe-inline'`) stays. Pages render fully as server HTML without JavaScript, which satisfies ADR-0008 R11.
- Hydration returns in P1-04 through per-response script hashes added at the edge, as P1-01 demonstrated with a local proxy.
- No public feature that needs client JavaScript (search box, "ask the record") ships before P1-04.

### D4. How the startup budget is measured (ADR-0008 R10)
- "First response within 3 seconds" is judged on the **median of 5 cold starts**, with every run reported.
- A single run above 3 seconds is recorded as variance. A median above 3 seconds is a miss.
- The memory budgets are unchanged.

### D5. Renamed resources in the inventory (P1-02-V finding 2)
- When a new path has the same hash as a row that is now missing, the new row gets the note `possibly renamed from R-xxxx`.
- It keeps the conservative defaults. Human-owned columns are **not** copied automatically, so the owner re-confirms sensitivity and publication.

### D6. The inventory test suite never touches real data (P1-02-V finding 1)
- Tests never run the real entry point without both `--root` and `--out`.
- A regression test runs the suite from a synthetic folder named `platform` and proves that its sibling folders are untouched.

### D7. Inventory operational details (P1-02-V findings 3 to 5)
- The lock error message names the lock file and the recovery step, without a full path.
- Stale `.inventory-*.tmp` files are removed while the lock is held. The file is flushed to disk (`fsync`) before the rename.
- PowerShell is launched at most twice per scan, and never lists anything under excluded folders.
- Trailing blank lines in the CSV are tolerated.
- Dates use the laptop's local date.

### D8. Guard follow-ups (P0-06-V findings 3 to 5)
- Type changes (`T`) are included in both the path list and the content scan.
- B16 runs for real on Windows (`core.protectNTFS=false` in the throwaway repository).
- The sentence "Never start either agent with full-access or skip-permissions flags." is restored.
- D-01 is marked Resolved, and the guard row is refreshed.

### D9. Public media
Cover images and the owner's portrait are served through an eligibility-checking public media route, so they never go through `/api` (ADR-0009 C4). This is task P1-05, after P1-01 merges.

### D10. Owner data correction
- The owner stated that two background facts recorded about him earlier were never true: an academic degree and an employer, both from a field he has never worked in.
- They are removed from every document, design and content record.
- They are never re-introduced.
- This record deliberately does not name them. The list of terms used to check that they are gone is kept outside Git, in `platform/.scratch/handoff/wave-4/terms.txt`.

### D11. Integration and history reset
- When every branch is verified, the owner merges them into `main`, in the order P0-07, P1-02, P1-01.
- `main` is then rebuilt as one baseline commit from the merged tree, so no earlier version of the corrected files survives in Git.
- All task branches and worktrees are removed, the reflog is expired and unreachable objects are pruned.
- Reports stay in `docs/reports/`. Commit IDs cited in them become historical references.
- This is safe now because no Git remote exists. The architect supplies the script and its checks.

### D12. Development database branch
The Neon `dev` branch must never expire. The owner removes its expiry date.

## Consequences
- **Merge order:** P1-02 merges after P1-02-C1 is verified; P1-01 after P1-01-C1 is verified; then the history reset (D11).
- **Owner's account:** the owner creates his admin account after the P1-01 merge.
