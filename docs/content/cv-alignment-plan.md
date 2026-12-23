# Plan: align the site with the owner's CV (S4)
**Date:** 2026-12-23. **Decisions:** ADR-0018. Each part is one pull request. The parts run in order.

| Part | What it does | Done when |
| --- | --- | --- |
| S4-A Alignment | Private backup; removal of withdrawn records with their versions and relations; the four roles, four education entries, programmes, skills and About text; dates on the site; contact channels off by default | A test finds exactly the approved records; a scan of every page, the search index and the database finds no withdrawn name |
| S4-B Journey | About with an overlapping timeline; a page per role | Every role opens, shows its dates and arrangement, and links to related skills and projects |
| S4-C Main rooms | FXIL and AXIIS rooms, rebuilt from evidence | Each architecture statement has a source in the CV or an approved repository |
| S4-D Research and RealMall | The DHS research room, the Research section, the RealMall room | No findings, samples or metrics without a source |
| S4-E Credentials and résumé | Programme pages, document viewer, a public CV without private details, links between rooms | Every room leads to a related one; the assistant's source is public content only |

## Model changes (S4-A)
- `experience`: engagement types for contract, freelance, internship and self-employed; dates, arrangement and place become public. A field for connected projects, education and credentials.
- `education`: a level for a diploma and for O-Level; relations to projects; a relation to the IBM Full Stack credential instead of a copy.
- `credentials`: a programme period (start and end) and a short narrative.
- `skills`: the CV's five groups. One skill may belong to several groups and is stored once.
- `projects`: order as in the CV; optional sections for context, role, approach, limitations and tests; a status that may be empty.

## Not planned
Publications, findings, awards and testimonials stay unsupported by content. The system can hold them; no empty page is shown.
