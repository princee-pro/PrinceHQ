# ADR-0023: Pages carry only what they use

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-24 |
| Decider | Lead architect |
| Builds on | ADR-0010 D3 (public pages do not hydrate), ADR-0015 (enhancement layer) |

## Context
Public pages are complete HTML, and their content security policy refuses Next.js's inline scripts, so its client runtime can never start. It was still downloaded, about 145 KB compressed on every page, and every page was written a second time inside those scripts. The page also moved when its fonts arrived.

## Decisions
1. **Stored pages leave the runtime out.** `cache-handler.mjs` removes Next.js's own scripts, their early-fetch hints and the second copy of the page before a page is stored or served from the store. Our module script and data blocks stay. It works on what we publish and does not touch Next.js.
2. **The Projects page is static.** Its filter is a set of radio buttons and a stylesheet; the enhancement layer keeps the choice in the address.
3. **Search and Contact stay dynamic.** They answer to a query, are not stored, and so still name the runtime. It is a cost on two pages, not a fault.
4. **Fonts are preloaded, with measured stand-ins.** Geist and the upright Newsreader load first. Until they arrive, system fonts scaled to the same widths and line heights take their place.
5. **A host must run `next start`.** On a platform that replaces the page store, decision 1 has no effect and pages are only heavier. This is a point for the hosting decision.

## Measured
A phone of 390 px, 1.6 Mbit/s, 150 ms delay, processor slowed four times, on a local production build with the owner's content:

| Page | Scripts before | Scripts after | Document before | Document after | Largest paint before | After | Movement before | After |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | 168 KB | 24 KB | 20 KB | 9 KB | 1.60 s | 1.42 s | 0.12 | 0 |
| Projects | 168 KB | 24 KB | 43 KB | 16 KB | 1.94 s | 1.16 s | 0 | 0 |
| FXIL, Fool the lab | 179 KB | 34 KB | 90 KB | 44 KB | 1.10 s | 1.06 s | 0 | 0 |
| CV | 168 KB | 24 KB | 15 KB | 7 KB | 1.02 s | 1.11 s | 0.07 | 0 |

One run each on one machine: enough to see the size of the change, not a certificate. Real hosting has to be measured again.
