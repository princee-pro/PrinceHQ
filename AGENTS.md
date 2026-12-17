# AGENTS.md: onboarding for every engineering agent

This file is deliberately short. It tells you what PrinceHQ is, which rules you must never break, and where the authoritative documents are. If this file and a document in `docs/` disagree, `docs/` is right and this file must be corrected.

## What PrinceHQ is

PrinceHQ is the personal digital headquarters of Prince Gisubizo Mazimpaka (the owner). It has three parts on one structured content record:

- a public website,
- a private control center (admin),
- a public assistant that answers only from published content.

- Product vision: `docs/vision/01-master-project-vision.md`
- Technical brief: `docs/vision/02-technical-foundation-brief.md`
- Strategic assessment: `docs/vision/03-stage-1-strategic-assessment.md`

## Start every session this way

1. Read `docs/status/project-status.md` for the current phase, what is verified and what is open.
2. Read your task file in `docs/tasks/`. You work only on an assigned task.
3. Read the decision records (ADRs) your task touches, in `docs/decisions/`.
4. Run `git status` and confirm that you are on the branch and in the worktree your task names.

## Rules you never break

1. **Privacy boundary.** The folders `../owner-resources/` and `../content-workbench/` are private.
   - Never open, list, read, copy, upload or summarize anything in them, unless your task file names the exact paths you may use.
   - Never open `../owner-resources/90-restricted/` for any reason.
   - Never open `../secrets/` or any `.env*` file except `.env.example`, and never print or copy their contents into a conversation. A worktree receives `apps/web/.env.local` through a file copy whose output is not displayed (ADR-0008 R13).
   - Reading a file sends its contents to your model provider, so a read is a disclosure.
2. **No secrets or private files in Git.** Never commit secrets, `.env` files, private documents, personal photos, or anything from outside this repository. Never bypass or disable the pre-commit guard (`.githooks/pre-commit`).
3. **Stay inside your write scope.** Change only the files your task allows. If you need anything outside that scope, stop and report.
4. **One task, one branch, one worktree.**
   - Never commit or push to `main`.
   - Never merge. The owner merges pull requests on GitHub after review (`docs/engineering/github-workflow.md`).
   - Never force-push, and never rewrite history that has been pushed.
5. **No external commitments.** You may not create accounts, buy domains, deploy, use paid services, provision infrastructure or send data to new external services. Pushing your task branch to the project's GitHub repository and opening its pull request are allowed (ADR-0014). Each of these needs the owner's explicit approval (`docs/governance/engineering-governance.md`, "Decision boundaries").
6. **No invented results.**
   - Report only the commands you actually ran, with their real output.
   - Label everything you did not run or check as Unverified.
   - A successful compile proves only that it compiled.
7. **No invented facts about the owner.** Do not make up qualifications, dates, projects or project capabilities. Content comes only from approved sources (`docs/content/resource-pipeline.md`).
8. **Decisions live in ADRs.** Do not contradict an ADR whose status is Accepted. If you think one is wrong, write a new Proposed ADR that explains why.
9. **Never weaken a control to get a pass.** Do not loosen security controls, tests, lint rules, type checks or accessibility checks to make something pass. Fix the cause, or report it as a blocker.
10. **No destructive operations without explicit authorization.** Deleting files or branches, rewriting history, force-pushing and dropping data all need explicit authorization in your task file.

## Status words

Use these words exactly; `docs/governance/engineering-governance.md` defines each one:

`Planned` · `In progress` · `Implemented` · `Verified` · `Accepted` · `Blocked` · `Known limitation`

## Where things are

| You need | Look in |
| --- | --- |
| Current state, open decisions, known issues | `docs/status/project-status.md` |
| Phases, gates and dependencies | `docs/status/roadmap.md` |
| How work is assigned, reviewed and accepted | `docs/governance/engineering-governance.md` |
| How Claude Code, Codex, ChatGPT and the owner collaborate | `docs/governance/agent-collaboration.md` |
| Task, report and review templates | `docs/governance/templates/` |
| Architecture | `docs/architecture/architecture-overview.md` |
| Content model | `docs/architecture/content-model.md` |
| Why each technology was chosen | `docs/decisions/` |
| Security rules and threat model | `docs/security/security-baseline.md` |
| Coding, testing and verification standards | `docs/engineering/standards.md` |
| Design standard, binding for any frontend work (ADR-0015) | `docs/design/DESIGN.md`, `docs/design/design-loop.md` |
| Design skill: read it before any frontend task (ADR-0016) | `.agents/skills/princehq-design/SKILL.md` |
| GitHub workflow: branches, pull requests, CI, releases | `docs/engineering/github-workflow.md` |
| Owner resources and content preparation | `docs/content/resource-pipeline.md` |
| Machine setup and running locally | `docs/operations/environment.md` |

## Finishing a task

1. Write your report from `docs/governance/templates/task-report.md` to `docs/reports/<task-id>-report.md`.
2. Do not edit `docs/status/project-status.md`: only the architect edits it, so parallel branches cannot conflict. Put your status in your report.
3. Commit on your task branch with a clear message.
4. If your environment can reach GitHub (Claude Code), push after **every** commit, not only at the end. Open the draft pull request at your first push: `git push -u origin <branch>`, then `gh pr create --base main --fill --draft`. If it cannot (Codex), say so in your report; the owner runs the push script.
5. End with exactly one line: `TASK COMPLETE: <task-id>`, or `TASK STOPPED: <task-id>: <reason>`. Then stop. Do not start another task on your own.

## Working conventions

- The owner works on Windows. Files use LF line endings (`.gitattributes` enforces this).
- Any command you document must state the directory it runs from.
- Any instructions you give must say whether the steps can run at the same time or must run one after another.
- If a step will run for more than a minute or two, say so beforehand: what it does, roughly how long it takes, and whether the computer must stay awake and online.
