# ADR-0017: Design by reference, and previews with real content

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-18 |
| Decider | Lead architect, after the owner rejected the S1 homepage as generic |
| Amends | DESIGN.md (§0 added), design-loop.md (the reference becomes the first critic) |

## Requirement
S1 and S1-C1 met every engineering gate, but by their own scores the homepage stopped at "orderly rather than distinctive". The owner judged it generic. There were three causes:
- **Rules instead of a picture.** Direction came as written rules, which an implementer turns into safe defaults.
- **No real content.** Every screenshot the owner saw carried synthetic "Demo Owner" content.
- **Template habits.** The rules did not exclude all-caps labels, monospace tags, arrows on buttons and decorative numbering.

## Decision
- **The architect draws.** Before a page is built, the lead architect produces a rendered, responsive HTML reference with the real approved copy. It is checked at 1440 px and 390 px. Implementation tasks match it section by section, and verification compares against it first.
- **The first reference** is the homepage, `docs/design/reference/home.html` (Studio II).
- **Real-content previews.** Owner review uses screenshots of the real site from the content database, taken by an owner-run script on the laptop. Agents keep using synthetic data, and never read the content database.
- **Studio II typography rules:**
  - section introductions in sentence case, in Geist;
  - no monospace labels, no all-caps labels;
  - no arrows inside button or link text;
  - numbers or letters only for real sequences (FXIL's stages, the five-step working method).

## Consequences
- S2 implements the homepage reference across the frame and content model.
- Each later wave starts from a reference for the pages in its scope.
