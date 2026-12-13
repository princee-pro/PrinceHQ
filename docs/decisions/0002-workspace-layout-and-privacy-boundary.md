# ADR-0002: Workspace layout and privacy boundary

| Field | Value |
| --- | --- |
| Status | Accepted (final). See ADR-0008 R14. |
| Date | 2026-12-10 |
| Decided by | Lead architect; made final by ADR-0008 R14, under the owner's delegated authority |
| Reversibility | Easy before content is collected; moderate afterwards (folders would move) |
| Related | `content/resource-pipeline.md`, `security/security-baseline.md`, ADR-0008 |

## Requirement
Brief §8, §9 and §12. Everything lives in one `PrinceHQ` workspace. Private owner materials must never be versioned, published, served or sent to additional external services. Agents should not read private material unless a task needs it.

## Options considered
| Option | Advantages | Disadvantages |
| --- | --- | --- |
| A. `PrinceHQ` is the Git repository; `owner-resources/` inside it is git-ignored | One folder for everything; simple | Privacy depends on ignore rules staying correct. Agents launched at the repository root can read private files. One `git add -f` leaks material. |
| **B. `PrinceHQ` is a plain folder; the repository is `PrinceHQ/platform/`; private folders are siblings of it** | Private files are physically outside the repository, so no ignore rule can fail. Agents launched in `platform/` have the private folders outside their working directory by default. | The workspace has one more level of folders |
| C. Private materials outside `PrinceHQ` entirely | Strongest separation | Breaks the owner's requirement of a single workspace |

## Decision
Option B:

```
PrinceHQ/                  plain folder, never a Git repository
├── START-HERE.md
├── owner-resources/       private raw materials (with 90-restricted/ for material no AI agent may read)
├── content-workbench/     private prepared content
├── platform/              the Git repository
└── worktrees/             per-task Git worktrees
```

There are three layers of defense. A failure in any one is still contained by the others.

1. **Physical separation.** Private folders are outside the repository.
2. **Ignore rules.** `.gitignore` also excludes those folder names, in case they are ever copied inside the repository.
3. **Pre-commit guard.** `.githooks/pre-commit` blocks private paths, secret-like files, personal document and media types outside approved asset folders, files over 5 MB, and secret-shaped strings.

`tools/workspace/init-workspace.mjs` refuses to run if `PrinceHQ` itself is inside a Git repository.

## Consequences
- Agents start in `PrinceHQ/platform`. Content tasks name the exact private folders they may read.
- `90-restricted/` is never read, never inventoried and never imported.
- The website never depends on these folders at runtime. Approved content is imported into the content management system (brief §12).
