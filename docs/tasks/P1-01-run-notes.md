# P1-01 run notes (architect's addendum; overrides the P1-01 task file where they differ)

The task file is `docs/tasks/P1-01-app-foundation.md` in the P1-01 worktree (the same text as `platform\.scratch\handoff\wave-2\P1-01-app-foundation.md`).

1. **Base (ADR-0009 C8).**
   - The worktree `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-01` already exists on `task/P1-01-app-foundation`. Reuse it.
   - PowerShell, from the worktree: `git rev-parse HEAD` must be `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43`, and `git status --short` must be empty.
   - If either check fails, stop.
   - This replaces step A2 and step A3 of the task file.
2. **Development database only.** The owner has created a Neon branch named `dev` and rebuilt `C:\Users\princ\source\repos\PrinceHQ\secrets\web.env.local` from it.
   - `apps/web/scripts/check-env.mjs` must also print the **endpoint ID** of each URL: the first label of the host, for example `ep-abc-123`, with any `-pooler` suffix removed. An endpoint ID is not a secret. Print it, never the password or the full URL.
   - If either endpoint ID equals `ep-lively-dawn-bgtujb6k` (the **production** branch), **stop**. Tell the owner to re-run the secrets script with the `dev` branch strings.
3. **Shells (ADR-0008 R10).**
   - Commands in the task file run in PowerShell from the worktree root unless they say otherwise.
   - `sh …` commands run in Git Bash.
   - Use `curl.exe`, never `curl`.
4. **Measurement protocol (ADR-0008 R10).**
   - During step M, this session is the only one running heavy commands.
   - At most one Chrome window is open.
   - Codex may be running a light task. Record what else was open, from the top 8 processes by working set.
5. **Running alongside.** Codex runs P0-06 (guard and docs) in `worktrees\P0-06` at the same time. No file overlaps your write scope. Ignore it.
6. **Finish.** Your summary must include:
   - the final commit SHA;
   - the exact PowerShell commands the owner uses to start the site from the worktree and open `http://localhost:3000/admin` to create his own account.
