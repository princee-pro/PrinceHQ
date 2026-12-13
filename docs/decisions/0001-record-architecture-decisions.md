# ADR-0001: Record architecture decisions as ADRs in the repository

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-10 |
| Decided by | Lead architect (reversible) |
| Reversibility | Easy |

## Requirement
Brief §7 and §14: decisions must be traceable and must survive any single agent session, model or conversation.

## Decision
Every significant technical decision is a numbered Markdown ADR in `docs/decisions/`, following `0000-template.md`. Accepted ADRs are immutable: a change of mind is a new ADR that supersedes the old one. Agents must not contradict an Accepted ADR. They propose a new one instead.

## Consequences
- Any new engineer or agent can learn why the stack looks the way it does.
- There is a small writing cost per decision. Trivial choices (variable names, local refactors) do not need ADRs.
