# S3-A report: education and skills
**Date:** 2026-12-23. **Author:** the lead architect. **Branch:** `task/S3-education-skills`. Not independently verified yet.

**What it adds**
- `/education`: the learning map (courses, the skills they taught, the projects that use them), the schools, and the programme's courses in completion order.
- `/education/[school]` and `/education/[school]/[subject]`. A subject gets a page only when it has a summary or topics.
- `/skills` and `/skills/[skill]`: what taught each skill, and where it is used. No levels or percentages.
- `/archive/[credential]`, redesigned: topics beside the certificate, skills, projects, previous and next course.
- Education fields in the Control Room: `overview`, and per subject `summary`, `topics` and `skills`.
- Every link in the map comes from a relationship recorded in the database (`src/server/public-data/learning.ts`). None is inferred from text.

**Fixed**
- A missing record under `/work`, `/record`, `/writing`, `/archive`, `/education` or `/skills` showed a blank page (S2 report, known issue). It now redirects (307) to an address that answers 404 with the designed page. A private record and a missing one get the same answer.
- `/record/[school]` redirects permanently to `/education/[school]`.

**Evidence** (Linux, Node 22, PostgreSQL 16, Google Chrome)
- Typecheck and lint: no errors. Unit, exhibit and integration: 440 tests, all passing after one fix (a nested relationship that Payload left empty under `modules: true`).
- Browser suite on synthetic data: 76 of 76, including axe on the five new page types at 390 and 1440 px.
- On a local copy of the owner's content: no serious or critical axe violation on 22 addresses, and all 63 addresses in the search index answer 200.

**Not done:** the PowerShell smoke test and Lighthouse. Below 1000 px the map shows the skills only; the courses are listed under it.
