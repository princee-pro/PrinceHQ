@AGENTS.md

# Claude Code specifics

`AGENTS.md`, imported above, is the shared source of truth for every agent. Keep this section to notes that apply only to Claude Code.

- **Where to start.** Start Claude Code from the repository root (`PrinceHQ/platform`), never from the `PrinceHQ` folder above it. That keeps the private folders outside your working directory.
- **Parallel work.** Each task gets its own worktree, under `PrinceHQ/worktrees/<task-id>` or created with `claude --worktree <task-id>`. The folder `.claude/worktrees/` is ignored by Git.
- **Permissions on native Windows.** Claude Code has no operating-system sandbox on native Windows, so it relies on the permission rules in `.claude/settings.json`, which task P0-01 creates and verifies. Do not approve reads outside the repository unless your task names the path.
- **Personal notes.** Instructions for one person that should not be committed go in `CLAUDE.local.md`, which Git ignores.
