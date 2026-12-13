# content-workbench (private)

This folder is where your raw materials are turned into verified, approved content. It is private and lives outside the Git repository. Its process is defined in `platform/docs/content/resource-pipeline.md`.

```
content-workbench/
├── inventory/        resource-inventory.csv: one row per file found in owner-resources
├── extracted/        structured facts pulled from resources, one file per record, with sources cited
├── reconciliation/   conflict reports: where sources disagree, and what is missing
├── derived/          optimized or redacted COPIES (resized photos, PDFs with ID numbers removed)
└── approved/         content you have approved, ready to import into PrinceHQ
```

## Rules

- Nothing here is ever served by the website directly. Approved content is imported into the control center.
- Originals in `owner-resources/` are never modified. Derived copies go in `derived/`.
- Every extracted fact records its source file. Facts that sources disagree on go to `reconciliation/` until you decide.
- Files from `owner-resources/90-restricted/` are never inventoried or read.
- AI agents work here only during a content task that names the exact folders it may read.
