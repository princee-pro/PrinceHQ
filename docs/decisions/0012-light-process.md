# ADR-0012: Light process for building the site

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-12 |
| Decider | Lead architect, on the owner's instruction of 12 December 2026 ("focus on the website") |

## Decision
From phase T2 onwards:
- **Reviews.**
  - Feature work is reviewed by the lead architect directly in the repository. A separate verification task is used only for changes to the privacy guard, authentication, the public-data boundary, secrets handling or deployment.
  - Automated tests remain mandatory for those areas.
- **Concurrency.** The memory rule is reduced to one: no two builds or development servers at the same time.
- **ADRs.** They are written only for real architecture or product decisions, not for review bookkeeping.
- **Content.** Content packages (`pnpm import:content`) are written by the architect from the owner's form answers, and imported as private drafts. The owner publishes.

## Consequences
- **Fewer owner steps per wave**, and faster delivery.
- **Unchanged guarantees:** the privacy boundary, private-by-default content and the history of decisions.
