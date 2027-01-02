# Project status

**Last updated:** 2026-12-29 by the lead architect (the owner rejected the look of wave 22; phase A of the correction, ADR-0050 and ADR-0051, is built on `design/professional` and waits for his approval; before that: S4-A and S4-B merged; S5-A merged: plain names, two levels of navigation, page openings, connection maps and the search, ADR-0020; S5-B merged: project rooms with pages of their own and exhibits a visitor can work, ADR-0021; S6-A merged: the owner's preview of the real site before publishing, ADR-0022, and pages without unused browser code or shifting text, ADR-0023; S6-B merged: materials with a checked download, and citations, ADR-0024; S6-C merged: four exhibits for RealMall, RENZ and PrinceHQ, a page that lists every exhibit, and technical words explained; S6-D: the CV as a printable sheet with selected projects, and its PDF; S7-A, S7-B and S7-C merged: the Control Room as a workplace, forms in the owner's words where off means off, and a search that is ready when it opens, ADR-0025 to ADR-0027; S7-D: an exhibit for each design study, articles made for reading, projects side by side and reading comfort, ADR-0028, and the plan for help to the owner, ADR-0029; S7-E merged: help while a record is written; S7-V, the independent review by Codex, answered and its findings fixed in S8-A, ADR-0030; S8-B merged: programme pages, ADR-0031; S8-C merged: one address, share cards, sitemap and feed, ADR-0032; S8-D merged: a live site without the Control Room, with a database login of its own, ADR-0033; S8-E merged: backup and restore, drilled; S9-A merged: edit beside the page, ADR-0034; S9-B merged: pages of his own and the site as a tree, ADR-0035; S9-C merged: skills in the order he met them, switched off until the records carry it, ADR-0036; S20-A to S20-E merged: the credential library, guided tours, one place to confirm skills, parts to move, copy and keep with templates and undo, and pages without their long lists, ADR-0037 to ADR-0041; S21-A to S21-G merged: a tour for any skill, prepared confirmations, many records at once, shared links, histories, every number with its proof and what was public, ADR-0042 to ADR-0048; next: `roadmap.md`).
**Current stage:** 1 and 2 of seven (`roadmap.md`). **Process:** ADR-0012 (light process). **Dates and content branch:** ADR-0013.

## Completed work
| Item | Status | Evidence |
| --- | --- | --- |
| Phase Zero kit: governance, ADRs 0001 to 0007, templates, workspace initializer | Verified | `reports/P0-00-phase-zero-readiness-report.md`; `reports/reviews/P0-02-review.md` |
| Environment discovery, workspace install and repository (P0-01) | Verified | `reports/P0-01-report.md`; `reports/reviews/P0-02-review.md`. Its findings are closed by P0-04, P0-06 and P0-07. |
| Phase Zero close-out, ADR-0008 (P0-04) | Verified | `reports/P0-04-report.md`; `reports/reviews/P0-05-review.md`. Its findings are closed by P0-06. |
| Review corrections, ADR-0009 (P0-06) | Verified | `reports/P0-06-report.md`; `reports/reviews/P0-06-V-review.md`. AC4 was waived (ADR-0010 D1). |
| Guard follow-ups and owner data correction, ADR-0010 (P0-07) | Verified with notes | `reports/P0-07-report.md`; `reports/reviews/P0-07-V-review.md` |
| Pre-commit privacy guard | Verified | `tools/guard/test-guard.sh`: 22 cases (17 blocked, 5 allowed), all passing on Git for Windows (P0-07, P0-07-V) |
| Content inventory CLI (P1-02 with C1) | Verified | `reports/P1-02-report.md`; `reports/reviews/P1-02-V-review.md`; the architect's check in ADR-0011 F2 |
| Application foundation: Next.js 16.5.1 and Payload 3.95.0 on Neon, local (P1-01 with C1) | Accepted with known limitation L-01 | `reports/P1-01-report.md`; `reports/reviews/P1-01-V-review.md`; `reports/reviews/P1-01-C1-V-review.md`; ADR-0011 F3 |
| Integration and history baseline | Implemented | ADR-0010 D11, ADR-0011 F6 |

## Next work
| Item | Status | Note |
| --- | --- | --- |
| P2-01: the museum. Site architecture, exhibit system and every wing (Claude Code) | Merged | `tasks/P2-01-museum-architecture.md`; `reports/P2-01-report.md`. Merged into `main` by the owner after the lead architect's review (ADR-0012), together with P2-02. Its privacy boundary is verified separately by P2-01-V. |
| P2-02: flagship exhibits. AXIIS interface study, FXIL research pipeline, PrinceHQ build ledger (Codex) | Merged | `tasks/P2-02-flagship-exhibits.md`. Merged through P2-01. |
| P2-01-V: verify the privacy boundary of the merged museum (Codex, read-only) | Merged | `reports/reviews/P2-01-V-review.md`: Not verified, six findings. F1 to F4 and F6 are fixed by P2-01-C1; F5 (trusted client IP) waits for hosting (P1-04). |
| P2-03: the Control Room, and a Record without dates (Claude Code) | Merged | `reports/P2-03-report.md`; ADR-0013. Verified with one finding (`reports/reviews/P2-03-V-review.md`, on the P2-01-C1 branch): plain Publish can carry a draft's visibility into a live record. A correction task follows. |
| P2-01-C1: hardening of content imports and public reads (Codex) | Merged | `reports/P2-01-C1-report.md`; pull request #1, released in v0.1.0. |
| P2-04: Strata II (Claude Code) | Superseded | Kept as branch `archive/P2-04-strata-ii`. Its token architecture, contrast test and smoke checks are reused by the Strata / Studio work. |
| GitHub publication (lead architect) | Done | ADR-0014; `engineering/github-workflow.md`. Published 2026-12-15 with release v0.1.0. One known exposure: the squash commit of #1 carries the owner's personal email, because GitHub's email privacy was off at that moment. Not rewritten (ADR-0014); every later merge sets the no-reply author explicitly. |
| D0: design intelligence research (Codex, read-only) | Merged | `design/research/`; its shortlist is adopted in ADR-0016. |
| S1: Strata / Studio foundation and homepage slice (Claude Code) | Implemented, not verified | Branch `task/S1-V` (S1 commits plus the review). The session stopped before its tests, report and push. |
| S1-V: independent design, browser and privacy review (Codex) | Done: **Not verified** | `reports/reviews/S1-V-review.md`, seven findings (search freshness, media containment, missing tests, mobile menu, two accessibility issues, showcase composition) |
| S1-C1: corrections to S1, and its missing tests, evidence and report (Claude Code) | Merged | Engineering accepted. The design fell short by its own rubric (composition and originality 3.0) and was rejected by the owner as generic. Replaced by the Studio II reference (ADR-0017). |
| S2: Studio II homepage from the architect's reference, and certificates on the site (Claude Code) | Planned, wave 11 | `tasks/S2-studio-ii-homepage.md`; `design/reference/home.html` |
| M1: dependency advisories, and the P2-03-V publication fix (Codex) | Merged | `reports/M1-report.md`. `pnpm audit`: no known vulnerabilities. Review queue: 12 of 12 integration tests. |
| P2-03-C1: plain Publish must not carry a draft's visibility (finding of P2-03-V) | Merged in M1 | Separate verification folded into S2-V (ADR-0012). |
| Owner: create the admin account | Planned | `engineering/local-development.md` §4 |
| Owner: first inventory run on the real resources | Planned | `content/resource-pipeline.md` §2 |
| P1-03: content import of the approved content packet (drafts only) | Planned | Architect writes the task |
| P1-01-C2: bounded regeneration and a concurrency test (closes L-01) | Planned | Must be verified before G3 |
| P1-05: public media route | Implemented in S1, findings open | ADR-0010 D9. S1-V: the eligibility matrix passes; filesystem containment to be hardened in S1-C1. |
| P1-04: hosting proof of concept | Planned | Needs D-06 and D-09 |

## Open decisions (owner)

The owner approved Addendum A1 (A1.1 to A1.4) in the architect conversation on 2026-12-10. The P0-01 kickoff prompt delivered it verbatim (ADR-0009 C10).

| ID | Decision | Needed by |
| --- | --- | --- |
| D-01 | Name of FX Intelligence Lab. **Resolved:** FXIL (Addendum A1.2, 2026-12-10). | G0 |
| D-02 | Workspace layout and location. **Accepted:** `C:\Users\princ\source\repos\PrinceHQ`, on the SSD. | P0-01 |
| D-03 | Agent collaboration model (ADR-0006). **Accepted** on 2026-12-10. | G0 |
| D-04 | Native Windows or WSL2. **Resolved:** native Windows with Node 24 (ADR-0008 R10, R14). | After P0-01 |
| D-05 | Application stack. **Resolved:** ADR-0003 Accepted (ADR-0011 F4). | G1 |
| D-06 | Hosting and accounts. **Proposed (2026-12-26):** Vercel's free plan for the public pages, Neon as before, the Control Room on the owner's computer (ADR-0033). The host's terms are read again first; no account is needed before stage 3. | Stage 3 |
| D-07 | Code hosting. **Superseded (owner, 2026-12-15):** a public repository, `github.com/princee-pro/PrinceHQ`, as the source of truth (ADR-0014). | Before T2 |
| D-08 | Domain name. **Resolved (owner form, 2026-12-13):** the domain `princegisubizomazimpaka.com` is chosen; the owner is buying it at Cloudflare Registrar. | Before T3 |
| D-09 | Cost ceiling. **Resolved (owner form, 2026-12-13):** hosting on free tiers only, $0 a month. Domain: up to $15 a year. | Before P1-04 |
| D-10 | Visual direction. **Revised (owner, 2026-12-15):** Strata / Studio, from the owner's redesign directive; it supersedes Strata II (P2-04). | End of D2 |
| D-11 | Primary positioning line. **Resolved (owner form, 2026-12-13):** the owner's own positioning line (content; arrives through the import command). | Before T3 |
| D-12 | Public status of Alignvate. **Resolved (owner form, 2026-12-13):** Alignvate is shown as the owner's initiative. **Superseded (owner, 2026-12-23):** not shown; ADR-0018. | Before T3 |
| D-13 | Licence for written content. **Resolved (owner form, 2026-12-13):** all rights reserved. | Before T4 |
| D-14 | Target date for the first launch. **Resolved (owner form, 2026-12-13):** no fixed launch date. | G1 |

## Known issues and limitations
- **L-01:** under concurrent requests, the origin can serve a stale page past 300 seconds for the duration of one regeneration (ADR-0011 F3). Local only; it is closed by P1-01-C2 before G3.
- **No hydration yet:** public pages render fully but do not hydrate until P1-04, because the public CSP is strict (ADR-0010 D3).
- **Git command rules:** the Claude Code rules for Git commands are a convenience, not a boundary (ADR-0009 C2).
- **gitleaks:** its scan layer depends on PATH (ADR-0009 C11).
- **Laptop:** 8 GB of RAM, so only one heavy agent runs at a time (ADR-0008 R12).

## Technical debt
- **Optional harness cases:** guard cases N1 (size on a type change) and N3 (path on a type change), from P0-07-V finding 2.
- **ADR-0008 R4:** its body still says "before G4"; read it with ADR-0009 C3.
