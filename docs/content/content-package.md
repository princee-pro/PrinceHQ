# Content packages and `pnpm import:content`

**Status:** Implemented in P2-01 and hardened in P2-01-C1. See the [P2-01-C1 report](../reports/P2-01-C1-report.md) for verification results.

A content package is how approved content (state 5 in `resource-pipeline.md`) reaches the CMS. The import turns a folder of JSON files into **drafts**: new records are private, existing records keep their visibility. It never publishes. The owner reviews each draft in the admin, sets its visibility and publishes it (state 6).

## 1. Running it

From the repository root, one command at a time:

```powershell
pnpm import:content apps/web/content-examples/demo-package --dry-run
pnpm import:content apps/web/content-examples/demo-package
pnpm import:content apps/web/content-examples/demo-package --verbose
```

- The folder is resolved against the directory you type the command in.
- `--dry-run` checks the whole package and reports what would be created or updated. It writes nothing.
- `--verbose` adds a line for each record and referenced media outcome. It uses record positions and schema field names. Counts identify the importable collections, globals and media.
- It needs `apps/web/.env.local` and runs against the database in that file (the Neon `dev` branch). It takes a few seconds for a small package.
- Exit code 0 when the import finished, 1 when the package was refused or the import stopped, 2 for a usage error.

## 2. What a package contains

```
my-package/
  package.json          the manifest (required)
  *.json                records, one object or a list of objects per file (any sub-folder except media/)
  media/                optional: images referred to by the records
```

`package.json`:

```json
{ "name": "my-package", "contentFormat": 1, "description": "Optional." }
```

Do not name a record file `credentials*.json` or `service-account*.json`: `.gitignore` and the pre-commit guard refuse those names, so such a file is never committed. The example package uses `credential-records.json` (P2-03).

A collection record carries `collection` and `slug`, then the fields as they are named in the Payload config:

```json
{ "collection": "projects", "slug": "my-project", "title": "My project", "gallery": "collection" }
```

A global carries `global` and no slug:

```json
{ "global": "contact", "bookingLabel": "Book a 30-minute conversation" }
```

| Can be imported | |
| --- | --- |
| Collections | `organizations`, `skills`, `projects`, `credentials`, `education`, `experience`, `notes`, `decision-records` |
| Globals | `profile`, `site-settings`, `wings`, `contact`, `profiles`, `about` |

Users, Media (except through `media/`) and Inquiries cannot be imported.

### Values

| Field type | In the package |
| --- | --- |
| Text, textarea, email | A string |
| Number, checkbox | A number, `true` or `false` |
| Date | An ISO 8601 date, for example `"2024-03-01"` |
| Select | One of the option values in `apps/web/src/content/options.ts`; a list where the field takes several |
| Rich text | Lexical JSON, as the admin stores it |
| Relationship | The **slug** of the target record, or a list of slugs. The target must exist in the database or in the package. |
| Upload | `{ "file": "cover.jpg", "alt": "What the image shows" }`; the file must be in `media/` (`.jpg`, `.png`, `.webp`, `.avif`) |
| Array, group, blocks | Objects with the same rules; each block names its `blockType` (`narrative`, `specimen`, `diagram`, `pipeline`, `principles`, `figure`, `interfaceStudy`, `metrics`, `evidence`, `timeline`) |

## 3. What the import refuses

The importer validates the package before writing. Diagnostics report a fixed code and, where applicable, a record position and schema field path. For example, `records[1][0].cover.file: MEDIA_FILE_MISSING` identifies the first record in the second record JSON file. Both indices start at zero. The importer sorts record JSON files by path and excludes the manifest, the root media directory and dot-prefixed subdirectories. Media directory entries reported as `media[n]` use a separate zero-based order by name.

- an unknown collection, global, field or block type;
- a missing required field;
- a value of the wrong type, or a select value that is not one of the options;
- a slug that is not lower-case letters, digits and single hyphens, or the same slug twice;
- a **metric without a source** (P2-01 section 3; also checked in the admin when publishing);
- a diagram whose graph is not valid;
- a relationship to a slug that is neither in the database nor in the package;
- a media file that is not in `media/`, a name with a path in it, or a symbolic link or junction at `media/` or a media entry;
- the schema-managed keys `visibility`, `_status`, `verification`, `id`, `createdAt`, `updatedAt` and `deletedAt` in record fields. The import, the owner or Payload sets them.

Rich text and JSON are imported as data. Only values validated against a relationship or upload field can trigger a reference lookup. The importer rechecks media containment before lookup and reads uploads from a checked regular file handle.

Unexpected import errors use the fixed code `IMPORT_FAILED`. Cleanup failures use `IMPORT_CLEANUP_FAILED`. If an import stops during writes, earlier writes may already exist as drafts or private media.

## 4. What the import writes

- **Upsert by collection and slug.** A slug that does not exist is created; one that exists is updated.
- **Always a draft, never published.** A new record is created as a private draft. An existing record keeps its current visibility: the import never writes that field on an update. A record that is already published keeps its published version untouched; the import only adds a new draft version, which the owner can review, compare and publish or discard.
- **Idempotent.** A record whose latest version already holds every value in the package is left alone and counted as unchanged. Running the same package twice writes nothing the second time.
- **Globals** are written as drafts too (every global has drafts).
- **Media** are uploaded as private Media documents. The Media collection re-encodes every upload, which strips EXIF, GPS and other metadata. A file whose name is already in Media is reused, not uploaded again.
- Writes skip the revalidation hooks: drafts change nothing on the public site.

## 5. The example

`apps/web/content-examples/demo-package/` is a synthetic package. Every value is invented, and nothing in it describes the owner. Use it to try the command against the `dev` database; the records it creates are private drafts, which the owner can delete in the admin.

## 6. Where it lives

| File | Role |
| --- | --- |
| `apps/web/scripts/import-content.ts` | The command: arguments, output, exit codes |
| `apps/web/src/import/content-package.ts` | The check (`checkContentPackage`) and the writes (`importContentPackage`) |
| `apps/web/tests/unit/content-package.test.ts` | The check, against the real Payload config, without a database |
| `apps/web/tests/integration/import.int.test.ts` | Dry run, private drafts, idempotence, refused metric, published records keeping their visibility, media metadata |
