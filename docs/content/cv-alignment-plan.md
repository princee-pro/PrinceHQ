# Plan: align the site with the owner's CV (S4)
**Date:** 2026-12-23. **Decisions:** ADR-0018, ADR-0019. Each part is one pull request. The parts run in order.

| Part | What it does | Done when |
| --- | --- | --- |
| S4-A Alignment | Private backup; removal of withdrawn employment and education with their versions; the four roles, the four education entries, programmes, skills and About text; dates on the site; contact channels off by default; one project library at `/projects` | A check finds exactly the approved roles, education and programmes; a scan of the database finds no withdrawn name |
| S4-B Journey | About with an overlapping timeline; the Record; a page per role | Every role opens, shows its dates and arrangement, and links to related skills and projects |
| S4-C Main rooms | FXIL and AXIIS as small sites of their own, rebuilt from evidence | Each architecture statement has a source in an approved repository, and separates what works from what is planned |
| S4-D Library rooms | DHS, RealMall, RENZ, PrinceHQ and the design studies, each with an exhibit of its own | No findings, samples or metrics without a source; synthetic data labelled |
| S4-E Credentials and résumé | Programme pages, document viewer, a public CV without private details, links between rooms | Every room leads to a related one; the assistant's source is public content only |

## Model changes (S4-A)
- `experience`: engagement types for contract, freelance and self-employed; dates, arrangement and place become public. A field for connected projects, education and credentials.
- `education`: a level for a diploma and for O-Level; relations to projects; a relation to the IBM Full Stack credential instead of a copy.
- `credentials`: a programme period (start and end) and a short narrative.
- `skills`: the CV's five groups. One skill may belong to several groups and is stored once.
- `projects`: `category`, `nature`, `question`, `figure`; a status that may be empty; a basis on each diagram.

## Not planned
Publications, findings, awards and testimonials stay unsupported by content. The system can hold them; no empty page is shown.

## Corrected on 24 December 2026: the schools
The CV lists two schools before university. The owner confirmed a third, and LinkedIn's version of it is wrong.

| School | Stage | Dates on the site | On the CV page |
| --- | --- | --- | --- |
| Gabiro High School | O-Level | January 2018 to July 2020 | Yes |
| Lycée du Lac Muhazi ASPEJ (one institution) | Networking, Level 4 | September 2021 to 2022 | No |
| Mount Kigali APACE | Diploma in Software Development | January 2022 to July 2025 | Yes |

These are the owner's final dates (24 December 2026). They replace the CV of 22 December, which says July 2021 for Gabiro. Nothing is said about the year between the two schools.
