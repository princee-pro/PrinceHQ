# PrinceHQ documentation map

This folder is the project's memory. Any person or agent who has never seen our conversations should be able to rebuild the full picture from these files. Each topic has exactly one authoritative file. Other files link to it instead of repeating it.

| Area | Authoritative file | Changes when |
| --- | --- | --- |
| Product vision (owner's words) | `vision/01-master-project-vision.md` | Never edited. A new owner document is added instead. |
| Technical brief (owner's words) | `vision/02-technical-foundation-brief.md` | Never edited |
| Stage 1 strategic assessment | `vision/03-stage-1-strategic-assessment.md` | Kept as a historical record |
| Current state | `status/project-status.md` | At the end of every task |
| Roadmap, phases, gates | `status/roadmap.md` | When a gate passes or the plan changes |
| Governance (statuses, lifecycle, decision boundaries) | `governance/engineering-governance.md` | Through an ADR only |
| Agent collaboration and relay protocol | `governance/agent-collaboration.md` | Through an ADR only |
| Task, report and review templates | `governance/templates/` | As needed |
| Architecture | `architecture/architecture-overview.md` | When an ADR changes the structure |
| Content model | `architecture/content-model.md` | When record types or relationships change |
| Decisions and their reasons | `decisions/NNNN-*.md` (ADRs) | Never rewritten. Superseded by a newer ADR. |
| Security | `security/security-baseline.md` | Through security review |
| Owner resources and content preparation | `content/resource-pipeline.md` | Through an ADR only |
| Engineering standards (code, tests, evidence) | `engineering/standards.md` | Through an ADR only |
| GitHub workflow: pull requests, CI, versions and releases | `engineering/github-workflow.md` | Through an ADR only |
| Design system approach | `design/design-system-approach.md` | During design work |
| Machine setup | `operations/environment.md` | When tooling changes |
| Costs | `operations/cost-model.md` | Before any paid commitment |
| Task assignments | `tasks/<task-id>-*.md` | Written before work starts. Frozen once assigned. |
| Task and review reports | `reports/<task-id>-*.md` | Written at the end of the task or review |

## Decision records

Each record states its own status. This list gives only the number and the subject.

| ADR | Subject |
| --- | --- |
| `decisions/0001-record-architecture-decisions.md` | Record architecture decisions as ADRs in the repository |
| `decisions/0002-workspace-layout-and-privacy-boundary.md` | Workspace layout and privacy boundary |
| `decisions/0003-application-stack.md` | Application stack |
| `decisions/0004-data-storage-and-hosting.md` | Data, storage and hosting |
| `decisions/0005-assistant-architecture.md` | Public assistant architecture |
| `decisions/0006-agent-collaboration-model.md` | Multi-agent collaboration model |
| `decisions/0007-styling-and-motion.md` | Styling and motion approach |
| `decisions/0008-phase-zero-review-resolutions.md` | Phase Zero review resolutions (amends ADR-0002 to ADR-0007) |
| `decisions/0009-wave-2-review-corrections.md` | Wave 2 review corrections |
| `decisions/0010-wave-3-decisions.md` | Wave 3 decisions |
| `decisions/0011-integration-baseline.md` | Integration baseline |
| `decisions/0012-light-process.md` | Light process for building the site |
| `decisions/0013-dates-and-content-branch.md` | No dates for education, work and projects; a separate database branch for the owner's content |

## Rules

- The owner's documents in `vision/` are never edited. Interpretations go in ADRs and in the architecture documents.
- If two documents disagree, the ADR with the most recent status of Accepted wins. Then fix the other document in the same task.
- Commands always state the directory they run from.
