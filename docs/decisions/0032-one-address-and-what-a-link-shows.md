# ADR-0032: One address, and what a link to it shows

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-26 |
| Decider | The owner approved the ideas "Share cards", "Tell search engines" and "Follow without an account"; design by the lead architect |
| Builds on | ADR-0008 (boundaries, withdrawal), ADR-0022 (preview), ADR-0024 (citations and `SITE_URL`), ADR-0027 (search index) |

## Context
Nothing told a search engine what the site is, a shared link showed a bare address, and nobody could follow the articles. The site has no address yet, the same server answers on the owner's own address, and a hosting company adds an address of its own.

## Decisions
1. **The site has one address, `SITE_URL`.** Until it is set, every answer asks not to be listed. Once it is, only requests to that host are free of `noindex`; the owner's host and the hosting company's stay out of search engines, so no page is found twice.
2. **Every page names its address, a title and a sentence** (`_components/shared.ts`). A sentence too long for a result ends at the end of a sentence.
3. **Every page has a card,** drawn from its title, its sentence and the drawing that belongs to it: `/share/<the page's path>.png`. Nobody makes or uploads one. A private or withdrawn page has none. The Control Room shows it beside the record.
4. **The sitemap and the cards come from the index of the search.** There is no second list to keep, and what leaves the site leaves them too.
5. **Structured data says only what the page says:** who he is and his public profiles on the homepage, the way to a page, and what an article is. No private contact, no age, no claim that is not on the page. It is a data block that no browser runs, so the content security policy stays as strict as it was.
6. **A feed once there is an article** (`/feed.xml`, Atom). An article without a date is not in it.
7. **`robots.txt` does not mention the Control Room.** A list of what to keep out tells where to look.
8. **The mark is the site's own type.** It was a serif from a design that is gone, with a blue line; it also depended on fonts the visitor may not have.
9. **A design uses nothing yet, in the search as well** (ADR-0031): the line of a skill names projects that exist, and designs are marked in every map.

## Rejected
- **Dates of change in the sitemap.** They would publish when each project was edited, and a project shows no dates (ADR-0019).
- **Asking AI crawlers to stay away.** The site exists to be found, by whatever a recruiter asks. It is one line in `robots.txt` if the owner decides otherwise.
