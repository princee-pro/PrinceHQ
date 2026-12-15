# ADR-0014: A public GitHub repository is the source of truth

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-15 |
| Decider | The owner, on 15 December 2026 ("make PrinceHQ a fully public engineering project on GitHub"); implemented by the lead architect |
| Supersedes | D-07 ("a private GitHub repository, created at G3") |

## Requirement
The owner wants PrinceHQ to be a fully public engineering project at `github.com/princee-pro/PrinceHQ`, with maximum transparency. The complete history and the existing progress are kept. No credentials, environment secrets, passwords, API keys or sensitive personal documents may ever enter the repository or its history. GitHub becomes the central source of truth, and the laptop stays the development environment.

## Options
1. **Push the history exactly as it was.** No secret was ever committed, but the history named private projects and providers, the owner's personal email address in every commit, and an education entry the owner has since corrected.
2. **Start a new repository from the current tree.** This is clean, but it discards the record of how the project was built, which the owner asked to keep.
3. **Rewrite the history once, before the first push (chosen).** Each commit keeps its content, message, order and date. A fixed list of replacements removes the private names and the incorrect entry, and the author identity becomes the owner's GitHub no-reply address.

## Decision
- **Publication.** The repository is published once, from a history rewritten with `git filter-repo`. The rewrite changed only:
  - 11 documentation and test files, where private project and provider names, an incorrect education entry and references to the owner's private tooling were reworded or removed;
  - three commit messages;
  - the author and committer email, now `164745199+princee-pro@users.noreply.github.com`.

  The rewritten history was scanned again before publication, and none of the removed terms remains in any file of any commit or in any commit message.
- **Never again.** History on GitHub is never rewritten. A secret that reaches GitHub is treated as compromised and rotated; rewriting history does not undo a public leak.
- **Branches and merges.**
  - `main` is protected: changes arrive only through pull requests that pass CI, with no force-push and no deletion. The protection applies to administrators too, because the agents push with the owner's credentials.
  - Each task keeps its own branch, `task/<id>-<name>`. Claude Code pushes its branch and opens the pull request; Codex's branches are pushed by the owner's wave script, because its sandbox has no network.
  - The lead architect reviews pull requests through GitHub. The owner merges.
- **Continuous integration** (`.github/workflows/ci.yml`), on every push to `main` and every pull request:
  - typecheck, lint, and the unit and exhibit tests;
  - the 22 privacy-guard cases;
  - a gitleaks scan of the full history.

  CodeQL runs on the same events and weekly. Integration tests, which need a database, stay a local gate until a CI database is chosen.
- **Private terms.** The names of private projects and providers no longer appear in the repository. The exhibit test reads them from the repository secret `PRINCEHQ_PRIVATE_TERMS` and reports only a count, so a failure never prints a name in a public log.
- **Versioning.**
  - Semantic versions, starting at `v0.1.0` for the state at publication. The minor version rises with each milestone; `v1.0.0` is the first public launch.
  - Each version is a signed-off GitHub Release, with notes drawn from the reports.
  - Milestones on GitHub match the roadmap.
- **Continuous deployment.** Deferred to the hosting task (P1-04), within D-09 ($0 a month). No deployment secret exists yet.
- **Licence.** All rights reserved, with the source published to be read (D-13). The owner can grant an open-source licence later without a code change.

## Trade-offs
- Commit IDs changed once, so the old IDs cited in earlier chat messages no longer resolve. The reports cite task IDs, not commit IDs, so nothing in the repository broke.
- A small number of documentation sentences now read "[private project]" or "[provider]". This is honest about the removal, and better than leaving the names.
- Public CI logs are public. No step prints environment values, and the private-terms check prints only a count.

## Reversibility
The repository can be made private at any time. The rewrite itself is final for the public copy, and that is intended.

## Cost
$0. GitHub Actions minutes are free for public repositories, and so are CodeQL, secret scanning and private vulnerability reporting.

## Consequences
- The pre-commit guard stays the first line of defence. CI, GitHub secret scanning and push protection are the second.
- Each agent's task file ends with "push the branch and open a pull request" in place of "stop and report".
- The merge scripts in the wave hand-offs are replaced by pull-request merges on GitHub, followed by `git pull` on the laptop.
