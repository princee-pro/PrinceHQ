# Roadmap: phases, gates and dependencies

**Status:** Proposed at Phase Zero. Dates are set after P0-01 establishes the available tools and hours.

## Build track (one phase at a time)

| Phase | Goal | Main contents | Exit gate |
| --- | --- | --- | --- |
| **T0: Readiness** (now) | Disciplined start | Governance, docs, workspace and privacy boundary, research, P0-01 environment, P0-02 independent check | **G0:** owner and external reviewer accept the readiness report; P0-01 Verified |
| **T1: Architecture proof** | Validate the stack before committing | P1-01 local POC (Payload 3.73 or later, Next.js 16.2 or later, Postgres: relationships, access rules, public-data module, drafts and versions, laptop memory; scheduled publishing deferred, ADR-0008 R6); P1-04 hosting POC on the candidate hosts (needs owner accounts). Hosting measurements belong to P1-04 only; P1-01 measures the laptop only (ADR-0008 R5). | **G1:** ADR-0003 and ADR-0004 Accepted, and ADR-0007's token and CSS decisions confirmed, with measured evidence (ADR-0008 R5) |
| **T2: Foundations** | Production-grade base | Repository scaffold, CI quality gates, design tokens and primitives, content model v1, admin hardening (Access, second factor, private-by-default), publish jobs, backups and a restore drill | **G2:** foundation Verified; security checklist passed; ADR-0007's motion approach confirmed (ADR-0008 R5) |
| **T3: Credible core, then the first launch** | A small, finished public site | Home and portrait, About, Work with AXIIS and FXIL landings, Record (experience, education, credentials), Contact, search, content import, launch checklist | **G3** requires meeting the quality budgets, completing the security review, writing the recovery runbook and rehearsing one restore of the database and media (ADR-0009 C3), and obtaining the owner's approval for production deployment. |
| T4: Depth | Research, writing, Lab | Reading experience (maths, code, citations), Lab, Now page, timeline, skill evidence pages, flagship sub-sections, feeds | G4 |
| T5: Intelligence | Assistant | Layered assistant (ADR-0005), evaluation set, content-gap view, structured data API | G5: evaluation set passes; spending cap tested |
| T6: Expansion | Refinement | Payload 4 upgrade and premium admin, interactive flagship demos, role matching, extra languages if chosen | Ongoing: each item passes its own task verification (R2 or R3) |

## Parallel tracks

| Track | Runs alongside | Contents |
| --- | --- | --- |
| **C: Content** (owner and content tasks) | Every phase | C0 collect into `owner-resources/` → C1 inventory (P1-02 tool) → C2 extraction and reconciliation → C3 owner approval → import in T3 |
| **D: Design** (architect and owner) | T1 and T2 | D1 explore the visual direction (Strata vs. an alternative) as mock-ups → D2 owner chooses → D3 tokens and primitives (in T2) |

## Dependencies: what must come first

- P0-02 runs after P0-01, not at the same time.
- T1 cannot start until G0 is passed and P0-01 is Verified, because the POC depends on the actual machine.
- P1-04 (hosting POC) needs owner-created accounts, so it runs after P1-01 and after the owner's approval.
- T2 cannot start until G1 is passed, because the stack and host must be Accepted.
- Design tokens (D3) must come before any page template.
- The content model must come before admin views and templates.
- T5 (the assistant) cannot start until published content and the search index exist (T3 and T4).
- The content import (T3) needs content-model v1 (T2) and approved content (C3).

## What can run at the same time

- **P1-01** (Claude Code, the app POC in `worktrees/P1-01`) **and P1-02** (Codex, the zero-dependency inventory tool in `tools/content/`): their write scopes do not overlap, and they follow the concurrency rule ADR-0008 R12. P1-01 is the only agent running installs, builds, development servers or test suites; P1-02, a zero-dependency tool with its own tests, may run alongside it.
- **The design track and the content track** run at any time, alongside everything else.
