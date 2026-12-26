# ADR-0034: Edit beside the page

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-26 |
| Decider | Lead architect, within the owner's brief of 26 December ("a more visual and flexible editing experience") |
| Builds on | ADR-0022 (the owner's preview), ADR-0025 (Control Room), ADR-0026 (editing) |

## Context
The owner could write in a form, save, open the preview in a second tab, and go back. He knew what a page would look like only after leaving the place where he writes it. The picker for a new part of a page showed the same grey placeholder seventeen times.

## Options
| Option | For | Against |
| --- | --- | --- |
| Payload's live preview | Ready made | It loads the page in a frame with its own save rhythm, and a new version for every save. Its panel has no way back from the page to the form |
| Write directly on the page | Nothing is closer to the result | A second editor beside the form: every rule (honesty checks, sources, relations) twice, and scripts on pages that have none |
| **The real page beside the form** | One editor, one set of rules, and the page visitors will get, made by the same code | About three seconds between writing and seeing |

## Decisions
1. **"Edit beside the page" opens the real page next to the form.** It is the page of the Preview button (ADR-0022), so what he sees is what will be published, at the width of a phone, a tablet or a computer.
2. **Every pause keeps the draft,** through the same save as "Save Draft". It never publishes, and says so in words the whole time. When a draft cannot be kept, it says that too, and the text stays in the form.
3. **The two follow each other.** A click on a part of the page opens that part in the form. The part he is writing in is marked on the page.
4. **One sitting leaves one version** (`src/hooks/thin-versions.ts`). Twenty versions are kept of each record. A save at every pause would push out the ones made on purpose. So an automatic save replaces the automatic save before it. A draft saved by hand, a publication and a restore are never removed.
5. **Only this page may be framed, and only by us.** The site forbids every frame. The exception needs four things at once: an address of the Control Room, the owner's preview cookie, a request from a page of the same address, and that request being for a frame (`mayBeFramed`). The policy itself has one source now (`src/content/policy.ts`).
6. **Seventeen drawings and four groups** for the parts of a page: Words, Showing how it works, Facts, Pictures and files. A test fails when a new part has neither.

## Consequences
- Nothing changes for visitors: no script, no request, no byte.
- On a window narrower than 1100 pixels the page covers the form, and one button goes back.
- A save made by another window in between is not detected, as with any draft of one author.
- **Measured** on the build machine with a copy of the owner's content: 3.2 seconds from the last key to the changed page, 1.1 of them the pause itself. The first measurement of the preview showed the same lists read up to eight times in one request. One reader now answers a question once per request (`src/server/preview.ts`): 10 reads instead of 30.
- In development mode the same takes 15 seconds and more, because everything is compiled and traced. So the owner's start script builds the site once after each update and opens the built one.
