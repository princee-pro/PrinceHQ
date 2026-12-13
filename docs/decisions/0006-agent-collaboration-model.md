# ADR-0006: Multi-agent collaboration model

| Field | Value |
| --- | --- |
| Status | Accepted (ADR-0008 R14), with the concurrency rule ADR-0008 R12 |
| Date | 2026-12-10 |
| Decided by | Lead architect; the owner approved the model on 2026-12-10 (D-03), and ADR-0008 R14 accepted it |
| Reversibility | Easy |
| Related | `governance/agent-collaboration.md`, `governance/engineering-governance.md`, ADR-0008 |

## Requirement
Brief §2 to §5 and §14. Use Claude Code and Codex without collisions or duplicated effort, make verification independent, keep continuity across sessions, and support the owner relaying files to ChatGPT.

## Options considered
| Option | Disadvantages |
| --- | --- |
| Fixed roles (Claude Code always builds, Codex always reviews) | One reviewer's blind spots become permanent. Codex's strengths in tooling and tests go unused. |
| Both agents build in parallel on the same branch | Conflicting edits; no independent review |
| **Per-task roles with a two-key rule, isolated worktrees and file-based hand-overs** | A little more set-up per task |

## Decision
- Implementer and verifier are named per task. The same agent never verifies its own work.
- The default pairing mirrors FXIL (Claude Code implements, Codex verifies) and is deliberately swapped for tooling, test and hardening tasks.
- Isolation: one branch and one worktree per task, declared write scopes, and a single owner for shared hot files.
- Continuity: the repository is the only shared memory. `AGENTS.md` is the canonical onboarding file. `CLAUDE.md` imports it (`@AGENTS.md`), which Claude Code's documentation lists as a supported way to share AGENTS.md. Codex reads `AGENTS.md` natively.
- Hand-overs are files: task file, report, review, and a review packet for ChatGPT.
- **Concurrency on the 8 GB laptop (ADR-0008 R12).** At most one agent runs installs, builds, development servers or test suites at a time. A second agent may run alongside for reviews, documentation, and zero-dependency tools and their tests.
- **Reviews and merges (ADR-0008 R5).** Every review report names the exact commit it reviewed. If the branch moves before merge, the verifier reviews the difference. The owner runs merges into `main`, with commands from the architect, after the verifier's verdict.

## Differences from the FXIL methodology
- **Kept:** the architect, implementer and verifier split; owner approval of merges; staged gates; honest status labels.
- **Simplified:** risk tiers, so R1 documentation changes skip the separate verifier.
- **Extended:** written write scopes, worktrees, a fixed status vocabulary, a review-packet format for external review, and a privacy boundary for owner resources.

## Sources (checked 2026-12-10)
- Claude Code reads AGENTS.md, and how it interacts with CLAUDE.md: https://code.claude.com/docs/en/memory
- Claude Code worktrees: https://code.claude.com/docs/en/worktrees
- Codex on Windows (sandbox): https://developers.openai.com/codex/windows
