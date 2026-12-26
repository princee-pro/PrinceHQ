# Recovery: getting everything back

**Updated:** 2026-12-26, after the first drill.

## What a backup is
One folder with `database.json` (every row of every table at one moment, with drafts, earlier versions, messages and the login of the Control Room), `media/`, `files/`, and `list.json` with a fingerprint of each. It is readable without PrinceHQ. It holds private notes, so it stays where only the owner can open it.

| Command, from the main folder of the repository | What it does |
| --- | --- |
| `pnpm backup take <new folder>` | Takes one, and checks it |
| `pnpm backup check <folder>` | Says whether it is complete and unchanged |
| `pnpm backup restore <folder>` | Puts it into the **empty** database that `RESTORE_DATABASE_URL` names. It refuses the database in use, and any that is not empty |

The owner's step of every wave takes one before it changes anything. Neon's free plan can also go back a few hours by itself; that is a convenience, not the backup.

## From nothing to a running site
1. A new, empty database: a new branch or project at Neon.
2. The tables: `pnpm --filter web payload migrate`, with both database settings naming the new one.
3. The content: `pnpm backup restore <folder>`, with `RESTORE_DATABASE_URL` naming the new one. It reads everything again and compares it row for row.
4. `media/` and `files/` from the backup into `apps/web/`.
5. The new address of the database into the settings, then open the site.
6. If there is a live site: `pnpm live prepare <settings file> --new-password`, `pnpm live sync`, and the new line into the hosting company's settings.

Use the version of the code the backup was taken with, or a later one. The script says when a table of the backup has no place. In a later version, a column the backup does not know gets its own default, and is no difference.

Tried on 26 December with a backup from before wave 19 and the code after it: 4,220 rows, the same row for row. The first try failed. The content was back, but the comparison called the new column a mistake, and the notes of the newer migrations were lost, so they would have run twice. Both are fixed and have a test.

## The drill of 26 December 2026
A copy of the owner's content (4,619 rows, 102 files, 3.6 MB), into a database that did not exist before, on the build machine:

| Step | Result |
| --- | --- |
| Tables and content back | 4 seconds; compared row for row, the same |
| Site built and answering | 58 seconds from the beginning |
| Compared with the original | 151 pages, 50 pictures and the download: identical, but for the name of the build |
| Logging in to the Control Room | Works with the same password |

The first try found something: the comparison reported 18 tables as different, because their columns stood in another order in a database made by migrations. The rows were the same. The comparison now ignores the order of columns, and nothing else.

Not drilled: the same steps against Neon over the internet from the owner's laptop. That is slower, and belongs to the rehearsal.
