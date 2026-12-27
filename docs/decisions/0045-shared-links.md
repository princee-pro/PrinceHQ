# ADR-0045: What a shared link shows, page by page

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-27 |
| Decider | The owner asked for it on 26 and 27 December ("Shared-link previews"). Lead architect for the rest |
| Builds on | ADR-0032 (one address, a card for every page) |

## Context
Every page already has a title, a sentence and a drawn picture for its link. He could not see them together, could not see them before the site has an address, and could not say "for a message I want other words than for the page".

## Decisions
1. **A page speaks for itself.** Other words are the exception, kept by the address of the page in the site settings. An empty entry is no entry.
2. **What he sees is read from the page,** in the browser, the way a chat or a search engine reads it (`ShareDesk.tsx`). Nothing is worked out a second time, so the desk cannot show something that is not true.
3. **Three kinds of place** (a chat, a professional network, a search result) are drawn roughly. They are not copies of a product, and change while he writes.
4. **The title of the page stays.** Other words change the message and the picture; the sentence also serves search engines.
5. **It waits under Publishing** like every change.
6. **"Read all pages"** finds a page without a sentence, a title that gets cut, and two pages with the same title. The first run found that About and Contact had no sentence of their own; they have one now.

## Consequences
- One migration (`s21d_shares`): a list in the site settings and its versions.
- A place that has shown a link before keeps its own copy of the picture for some days. The page says so.
