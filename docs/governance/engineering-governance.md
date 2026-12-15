# Engineering governance

**Status:** Accepted (provisional, until Gate G0). **Owner of this document:** lead architect. Changes are made through an ADR.

This file defines how work moves from an idea to accepted, verified software. The process scales with risk: a typo fix and an authentication change do not get the same ceremony.

## 1. Roles and authority

| Role | Held by | Authority |
| --- | --- | --- |
| Owner | Prince | Final say. Approves gates, merges to `main`, decides everything in §6, approves all publication. |
| Lead architect | Claude (chat) | Architecture, ADRs, task design, review of reports and gate recommendations. Accepts reversible decisions inside the boundaries of §6. |
| Implementer | Assigned per task (default: Claude Code) | Executes one assigned task in its own branch and worktree, and writes the task report. |
| Verifier | Assigned per task (default: Codex) | Independently checks the work against its acceptance criteria and writes a review report. Never verifies its own work. |
| External reviewer | ChatGPT | Challenges reports, proposals and gate readiness through the owner. Advisory only. |

**Two-key rule:** the agent that implemented a task never verifies that task. Roles are assigned per task, not per agent (see `agent-collaboration.md`).

## 2. Status words

These words have exactly the meanings below, in every report, task and status file.

| Status | Meaning | Evidence required |
| --- | --- | --- |
| Planned | Defined and agreed, but no work started | A task file or roadmap entry |
| In progress | Work has started on a branch | The branch exists |
| Implemented | The implementer says it is done | A task report with the commands run and their real outputs |
| Verified | An independent verifier confirmed the acceptance criteria | A review report with its own commands and outputs, by a different agent |
| Accepted | The owner accepted it and it is merged to `main` | A merge commit, with the gate or task marked accepted in `project-status.md` |
| Blocked | Cannot proceed | The blocker, what unblocks it, and who must act |
| Known limitation | Deliberately left as is, for now | Recorded in `project-status.md` with its impact |

"It looks like it works" is never evidence. Compiling successfully proves only that the code compiles.

## 3. Task lifecycle

```
Planned → Assigned → In progress → Implemented → In verification → Verified → Accepted
                                        │                │
                                        └── Changes required ←┘  (a correction task is created)
                         any state → Blocked (with reason)
```

1. **Assign.** The architect writes `docs/tasks/<id>-<name>.md` from the task template. Once assigned, the task file is frozen. Scope changes happen through a new task or an addendum the owner approves.
2. **Implement.** The implementer works only in its branch and worktree and only inside the write scope, then writes `docs/reports/<id>-report.md`.
3. **Verify.** The verifier reads the code, runs the checks itself, and tests the acceptance criteria one by one. It writes `docs/reports/<id>-review.md`. The verdict is one of: Verified, Verified with notes, or Changes required.
4. **Correct.** For "Changes required", the findings become a correction task with id `<id>-C1`. The original implementer usually takes it, and the same verifier re-checks.
5. **Accept.** The owner merges and the status file records Accepted. The external reviewer may be consulted before acceptance.

### Risk tiers: process proportional to risk

| Tier | Examples | Verification |
| --- | --- | --- |
| R1, low | Docs, copy, comments, small non-functional changes | Implementer self-check and owner glance. No separate verifier needed. |
| R2, standard | Features, UI, content model changes, tooling | Independent verifier (two-key rule) |
| R3, high | Authentication, authorization, publication workflow, uploads, assistant boundaries, data migrations, secrets, deployment, anything touching private data | Independent verifier, a security checklist from `security/security-baseline.md`, explicit owner sign-off and, where useful, external review |

## 4. Phases and gates

Phases and their gates are listed in `docs/status/roadmap.md`. A gate passes only when all of the following are true:

- every task in the phase is Verified, or explicitly deferred with a reason,
- the gate's acceptance criteria are met with evidence,
- open risks are written down,
- the owner records the decision in `project-status.md`.

A proof of concept (POC) is never promoted to production code silently. Its report states what it proved and what it did not prove.

## 5. Definition of Done (R2 and R3)

- [ ] Acceptance criteria met, each with evidence (a command and its output, a test name, or a screenshot path)
- [ ] Type check, lint, and the unit and integration tests relevant to the change pass, with real output in the report
- [ ] For UI: accessibility checks pass, and screenshots are taken at 375, 768 and 1440 px in light and dark themes
- [ ] No secrets, no private material and no new dependencies without justification in the report
- [ ] Documentation and `project-status.md` updated where the task owns them
- [ ] Known limitations listed honestly

## 6. Decision boundaries: what needs the owner's explicit approval

Agents and the architect may decide routine engineering matters on their own. The following always need the owner's explicit approval, recorded in writing:

1. Significant architectural commitments (ADRs that are hard to reverse)
2. Irreversible or destructive operations (deleting data or branches, rewriting history, dropping tables)
3. Publishing any private information, or any previously unpublished project information
4. Any financial commitment: paid plans, subscriptions, domains, usage-based services above zero
5. Creating external accounts or registrations in the owner's name
6. Transferring confidential information to any additional external service
7. Production deployments
8. Significant changes to the product vision
9. Changes that add substantial maintenance obligations
10. Changes affecting ownership (repository hosting, domain registrant, data location)
11. Major security trade-offs (for example disabling a control, or accepting a known vulnerability)

## 7. Architecture decision records

- Location: `docs/decisions/NNNN-title.md`, from `0000-template.md`.
- Status flow: `Proposed → Accepted | Rejected`, and later `Superseded by NNNN`. Accepted ADRs are never edited, except to mark them superseded.
- Who accepts: the owner accepts ADRs that fall under §6. The architect may accept reversible, low-impact ADRs and must notify the owner in the next report.
- Every ADR states: the requirement, the options, trade-offs, the decision, reversibility, cost and consequences.

## 8. Branches, commits, merges

- `main` is always releasable. Nobody commits to it directly, agents included.
- Branch per task: `task/<task-id>-<short-name>`, for example `task/P1-01-architecture-poc`.
- Commit messages use Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`) and include the task id.
- Every change reaches `main` through a pull request on GitHub that passes CI (ADR-0014). The owner merges. Squash or merge commits are both fine.
- History on `main`, and any history pushed to GitHub, is never rewritten. The single pre-publication rewrite is recorded in ADR-0014.
- The full workflow: `docs/engineering/github-workflow.md`.

## 9. Disagreements

If the verifier and the implementer disagree, both positions go to the architect, with evidence. The architect recommends a resolution. The owner decides if the issue falls under §6 or stays contested. Disagreements are recorded in the review report, never hidden.

## 10. Keeping the process light

Process exists to protect the foundation, not to produce paperwork. Any rule that costs more than it protects should be challenged through an ADR. Templates are maximums: leave out sections that do not apply, and say so.
