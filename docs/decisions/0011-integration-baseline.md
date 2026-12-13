# ADR-0011: Integration baseline

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-11 |
| Decider | Lead architect, under the owner's delegated authority |
| Inputs | P0-07-V and P1-01-C1-V reviews (`docs/reports/reviews/`); the P1-02 C1 report; the architect's own check of P1-02-C1 |

## Context
- **P0-07:** Verified with notes (P0-07-V).
- **P1-02-C1:** implemented by Codex. The Claude Code check (P1-02-C1-V) produced no review. The architect checked the commit (`4757e47`) independently:
  - **Clean Linux run:** an export of the commit, run in a clean Linux environment on Node 22, passed 18 of 18 tests, including the test that runs the suite inside a synthetic `platform` checkout and proves its sibling folders untouched.
  - **Test guard:** every test call to the real entry point asserts that both `--root` and `--out` are present.
  - **First POSIX evidence:** this is also the first evidence that the tool works on a POSIX system.
- **P1-01-C1:** P1-01-C1-V gave **Changes required**, with one finding:
  - **The finding.** Under concurrent requests, a request that joins an in-flight regeneration after expiry can receive the stale page for as long as that regeneration runs. This comes from response batching in Next.js 16.5.1.
  - **What passed.** Everything else in the check:
    - the headers total 300 seconds;
    - with the revalidation hook disabled, the withdrawn page returned 404 from 75 seconds;
    - gates pass with 97 tests;
    - the median cold start is 1.8 seconds.

## Decisions

### F1. G0 passed
Phase Zero (P0-01 to P0-07) is complete, verified and merged. Every finding of P0-02, P0-05 and P0-06-V is closed by P0-04, P0-06 or P0-07.

### F2. P1-02 accepted
P1-02 is Verified by the architect's check described in Context.

### F3. P1-01 accepted with known limitation L-01
- **L-01.** Under concurrent requests, the 300-second origin ceiling can be exceeded by the duration of one in-flight regeneration.
- **Why it is acceptable now.** The site runs only on the owner's laptop, and nothing is public before G3.
- **Task P1-01-C2, verified before G3.** It closes L-01 by:
  - bounding regeneration time with database connection and statement timeouts of at most 10 seconds each;
  - lowering `expireTime`, so that expiry plus the longest regeneration stays at or under 300 seconds;
  - adding a test with overlapping requests across the expiry boundary.
- **P1-04.** The CDN purges on withdrawal and takes the `Age` header into account.

### F4. Application stack accepted (ADR-0003)
- **Stack:** Next.js 16.5.1, React 19.3, Payload 3.95.0 on PostgreSQL (Neon), TypeScript, pnpm and Node 24, as proven by P1-01.
- **Still open:** ADR-0004, ADR-0005 and ADR-0007 stay Proposed until their gates.

### F5. Reviews kept in the repository
The independent reviews, until now kept outside Git in `.scratch/reports/`, are stored in `docs/reports/reviews/`.

### F6. Baseline
- As ADR-0010 D11 decided, `main` is rebuilt as one baseline commit after this integration.
- Commit IDs cited in reports and reviews are historical references.
