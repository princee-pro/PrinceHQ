# worktrees

Agents working at the same time each get their own Git worktree here. A worktree is a separate checkout of the repository on its own branch, so two agents never edit the same files on disk.

- Create one, from `PrinceHQ/platform`: `git worktree add ../worktrees/<task-id> -b task/<task-id>-<short-name>`
- List them, from `PrinceHQ/platform`: `git worktree list`
- Remove one after its branch is merged, from `PrinceHQ/platform`: `git worktree remove ../worktrees/<task-id>`

Each worktree belongs to exactly one task. You never need to put files here yourself.
