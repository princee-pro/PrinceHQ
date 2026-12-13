# PrinceHQ: start here

This folder is the workspace for PrinceHQ, your personal digital headquarters. You only need to know three things.

1. **Your materials go in `owner-resources/`.** It is private: nothing in it is ever published automatically, and it is never stored in Git.
2. **If you are not sure where something belongs, use `owner-resources/00-inbox/`.**
3. **Highly sensitive documents go in `owner-resources/90-restricted/`.** These are things like your ID, contracts, and transcripts that show ID or student numbers. AI agents are instructed never to open that folder.

## What is in this workspace

```
PrinceHQ/
├── START-HERE.md          ← this guide
├── owner-resources/       ← YOUR materials (private, never in Git)
├── content-workbench/     ← prepared content: inventory, extracted facts, conflicts (private)
├── platform/              ← the software: code, documentation, agent instructions (Git repository)
└── worktrees/             ← temporary copies of the code used by agents working in parallel
```

You never need to edit anything in `platform/` or `worktrees/` to add content. Once the control center exists, you will manage the website from there, and this folder becomes a source for imports only.

## Where to put your materials

{{FOLDER_TABLE}}

## Templates you can fill in

Fill-in forms are in `owner-resources/_templates/`. To use one, copy it into the right folder, rename it if you like, and fill in what you know. Leave anything you do not know blank. Do not edit the originals in `_templates/`.

| Template | Use it for |
| --- | --- |
| `profile.md` | Your professional profile and story |
| `links.md` | LinkedIn, GitHub and other profiles |
| `contact.md` | Contact details (all private unless you mark them public) |
| `project.md` | One per project, including AXIIS and FXIL |
| `certificate.md` | One per certificate or certificate program |
| `education.md` | One per degree, diploma or program |
| `experience.md` | One per job or role |
| `research.md` | One per research item |
| `publication.md` | One per article, paper or report |
| `achievement.md` | One per achievement |
| `resource-note.md` | A short note beside any file that needs explaining |
| `photo-guidance.md` | What makes a good homepage portrait |
| `collection-checklist.md` | What to collect first |

## Simple rules

- **Originals stay untouched.** Optimized or redacted versions are made as copies in `content-workbench/`.
- **Nothing becomes public by being here.** Every fact is extracted, checked against your other sources, and shown to you for approval before it reaches the website.
- **Conflicts are reported, not guessed.** If your CV and LinkedIn disagree, you will be asked which is right.
- **Name files with dates where possible**, for example `2026-11-cv-ai-engineering.pdf`.
- **Add material whenever you find it.** Work on the software does not wait for content.
- **Do not put materials inside `platform/`.** That folder is the code repository.

## What happens next

1. Claude Code runs task P0-01. It checks your computer's tools, installs this workspace safely without overwriting anything, starts the Git repository and tests the privacy guard.
2. Codex runs task P0-02 and independently checks P0-01's work.
3. You and your external reviewer review the Phase Zero report. After that, implementation begins.

The task instructions are in `platform/docs/tasks/`.
