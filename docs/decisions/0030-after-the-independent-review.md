# ADR-0030: After the independent review

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-26 |
| Decider | Lead architect, after checking each finding of S7-V on the running site |
| Builds on | ADR-0008 (boundaries), ADR-0022 (preview), ADR-0025 and ADR-0026 (Control Room), ADR-0027 (search) |

## Context
Codex reviewed the Control Room, the search and the reading pages without having built them ([report](../reports/reviews/S7-V-review.md)). Every finding was reproduced before anything was changed, and the severities were set again ([answer to each](../reports/reviews/S7-V-response.md)). Two were worse than reported, one could not happen, and one showed that a sentence in ADR-0027 was not true.

## Decisions
1. **Payload's own API answers nobody but the owner.** The public pages read through the server's local API; no visitor has a reason to ask Payload over HTTP. Before, an anonymous question on the admin address got whatever was public, record by record, without the rules the pages add: that a page belongs to a public project, that a picture stands on a public page. Instead of teaching each collection those rules, the question itself is refused (`forPages` in `src/access/index.ts`). The rules below it stay, as a second wall, and are tested as before.
2. **An earlier version comes back as a draft, always** (`src/server/restore.ts`). Payload's button published a published version at once. For a page of the site, bringing back an old draft put that draft in the place of the published page, and the page was empty for every visitor. Our route now asks for a draft whatever the button says, and handles the pages itself. The button and its question say so.
3. **Every control in the Control Room has a name** (`src/admin/name-controls.ts`). Payload draws dates, lists, formatted texts, handles and menus without one. A small provider gives them the words that are already on the screen, for what is there and for what appears later. This is a patch on somebody else's markup: if Payload changes its class names, a unit test and the browser test on all forms fail, and that is their purpose.
4. **The search of the Control Room lives in the header,** which is on the screen at every width. Inside the closed menu of a phone it opened without a box.
5. **The preview shows a draft's picture, to the owner only.** The media route gives a public picture that stands on no public page yet to a logged-in owner on an admin address, never stored. A private picture stays out of the preview too, because it would not be on the page after publishing either.
6. **A preview belongs to the account that opened it** and is not remembered as a page that was read.
7. **The public search uses nothing it has not just confirmed.** Opened again, it shows the pages of the menu until the server has answered. The answer has no body when nothing changed.

## Consequences
Asking `/api/projects` without a login is now an error on every address. Anything that would one day need public data over HTTP (a feed, a widget) gets a route of its own that reads through the public-data module, like the search index.
