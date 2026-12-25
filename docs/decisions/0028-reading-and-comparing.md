# ADR-0028: Reading and comparing, and what a visitor may set

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-25 |
| Decider | The owner (approved ideas "Reading comfort", "Compare projects", "A playable exhibit for each design", "Reading mode for writing"); design by the lead architect |
| Builds on | ADR-0008 (no hydration, strict CSP), ADR-0021 (exhibits), ADR-0024 (citation) |

## Context
Eight design studies had a text and a drawing and nothing to do. Two pages still wore the first design. The Writing section would open one day with an article page made for a paragraph, and a picture placed in any page showed a sentence that it would be shown later, although the public media route had existed for eleven days.

## Decisions
1. **Each design study has one exhibit,** about the one question the study turns on: a gap in the prices, what would have happened anyway, how clever a forecast should be, a decision nobody heard about, when to stay silent, where a number was read, a scratch or its shadow, a sentence in two languages. The numbers and the sentences are in one file (`study-models.js`), used by the server for the first state and by the browser for every later one, so a page without scripts says the same. They load only on a page that shows one.
2. **An article is made for reading:** its length in minutes, its parts beside it, the technical words explained, a citation, a clean printed sheet. Its opening drawing is the article itself, one line for each paragraph, so no two are alike and nobody has to draw them.
3. **A picture in a page is shown.** It is served by the media route only while a published, public page has it among its parts; the route reads the pages the way the pages are read, so what is shown is what is served. A picture that is not public leaves no frame and no sentence behind.
4. **Projects can be put side by side** at `/projects/compare`. It is a form and a list, so it works without scripts and a comparison has an address. A line that says nothing about any of them is left out; where one of them has nothing, it says so. No dates and no score: they are different, not better or worse.
5. **Reading comfort is the visitor's.** Text size, wider lines, stronger contrast, no movement. The choice is one entry in the storage of that browser. It is not a cookie, it is not sent, and the panel says so. "As it was designed" removes the entry.
6. **Applied before the first paint** by one small classic script in the head (`comfort-first.js`), the only script on the site that is not a module: a module would run after the page is drawn and the text would jump on every page for exactly the people who need it larger. It is loaded beside the stylesheet, which blocks the first paint anyway.
7. **Sizes that are read are scaled, sizes that are looked at are not.** One token, `--text-scale`, multiplies the reading sizes. Titles keep theirs, or they would leave the page. The browser's own zoom keeps working on top.

## Not done
A setting for each colour or typeface: the browser and the system have them, and they reach every site. Comparing more than three: it stops being a comparison.
