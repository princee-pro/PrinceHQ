# ADR-0035: Pages of his own, and the site as a tree

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-26 |
| Decider | Lead architect, within the owner's brief of 26 December ("create and manage pages and subpages", without changing source code) |
| Builds on | ADR-0008 (boundaries), ADR-0020 (navigation), ADR-0021 (project rooms), ADR-0033 (the live site), ADR-0034 (edit beside the page) |

## Context
The owner could add a page inside a project, and nowhere else. A page like "Now" needed a developer. And nothing in the Control Room showed the whole site: to know which pages exist, which are private and where a link to them stands, he had to open six lists.

## Decisions
1. **A new kind of record, "Page of your own"** (`src/collections/Pages.ts`). It has an address of the first level (`/now`), an opening, and the same seventeen parts as a project page. It has drafts, versions, preview, editing beside the page, search, sitemap, share card and health checks like everything else, because it goes through the same code.
2. **One level of subpages:** `/now/2025`. Two levels would need a navigation of their own; nobody asked for that. A page below another is listed at its end, and is public only while that one is. The live site's database applies the same rule by itself.
3. **He says where the link stands:** under Projects, Experience, Education or About, in the header, in the footer, or nowhere. The entries of the site itself stay where the Navigation page puts them.
4. **Addresses the site uses are refused.** `src/content/own-pages.ts` holds the list, and a test compares it with the routes, the moved addresses and the public folder. A new route that is missing there fails the build.
5. **No catch-all route.** A catch-all would answer every wrong address, and with it every robot that tries `/wp-login.php`, by asking the database. Instead, Next.js asks its own routes first. Only then, and only for an address that looks like one of ours, does a rewrite lead to the page's real place, `/site-pages/now`. That place itself moves permanently to `/now`, so a page has one address.
6. **"All pages"** (`/admin/map`): the site as a tree, read from the records and the menu, so nobody keeps it up to date. One line per page: state, address, the way to its form. It can show only what visitors cannot open.
7. **The menu under About, and "Across them all" under Projects.** "How this site works", "Things to try" and "In plain words" were reachable on a computer only through the search or a link in a text. They stand in the panels now.

## What stays in code
The site's own pages (Projects, Research, Experience and so on), because each is made of records in its own way. He can name them, order them, and take them out of the header. He cannot delete one, so no wrong button takes a section of the site away.

## Consequences
- One migration (`s9b_pages`): new tables only.
- A wrong address that looks like one of ours now goes to `/not-found` with a redirect, as under `/projects/`; the answer there is 404.
- Known limit: a refused address is always refused and always named in the message at the top. The reason beside the field is sometimes missing when Publish is pressed within a moment of another change (1 of 6 tries by a script): a late answer of Payload's form state replaces it. Nothing is saved either way.
