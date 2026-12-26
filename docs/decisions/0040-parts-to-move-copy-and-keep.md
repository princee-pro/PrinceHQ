# ADR-0040: Parts to move, copy and keep

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-26 |
| Decider | Lead architect, on the owner's request of 26 December: templates, easier duplication and order, safe undo, a visual library and publishing checks, "extend it and make it better" |
| Builds on | ADR-0021 (parts of a page), ADR-0025 (Control Room), ADR-0034 (edit beside the page), ADR-0035 (pages of his own) |

## Context
The owner could already write beside the real page, at the width of a phone, a tablet or a computer, with a panel he can resize. Three things were still hard: he had to find a part in the form to move it, every new page began empty, and every part of every page stood the same way, its heading on the left and its content on the right.

## Decisions
1. **A part chosen on the page can be worked on there.** One line under the bar names it and moves it up or down, copies it, keeps it as a template, takes it away, or adds something after it. It uses the form's own steps, so there is still one editor and one set of rules.
2. **Undo is for the whole form** (`src/admin/history.ts`): sixty steps of a sitting, backwards and forwards, also with Ctrl+Z outside a text. Going back is itself a new draft, so nothing that was kept is lost. Versions and their restore stay as they are.
3. **A template is a copy** (`src/collections/Templates.ts`). One part or all parts of a page, private, and no page depends on one. Six ready-made ones come with the code: a page of a project, a research page, an article, and three sections.
4. **A ready-made template states nothing.** Where his words belong stands a question in ⟦ ⟧. The server refuses to publish a record that still holds one (`src/hooks/guide-words.ts`), whichever way it is asked to.
5. **A part has a look** (`src/content/looks.ts`): beside its heading, across the page, on its own ground, or both. Across, the same content becomes something else: steps stand on one line, a list of layers becomes three columns, standings stand side by side. The words do not change, so a look can be tried and taken back. The fourth and fifth look were left out: more choices would make pages less alike and less of one hand.
6. **Publishing says what it would bring.** The checks of Website health run over the site as it would be with everything that waits published. Only what is new shows, on the change that brings it.
7. **The library is shelves:** certificates, pictures on pages, files, and what nothing uses. A certificate without a picture has an empty frame. A picture opens large, with where it is used.

## Consequences
- One migration (`s20d_parts`): the table of the templates and one text column for each kind of part.
- Visitors get CSS for the new looks and no script. The ground of a part reaches both edges of the window without leaving its column; in an article, with its contents beside it, it is a sheet.
- Payload may put an old list of rows back when a check began just before the whole form was set. So the form is looked at once it is quiet, and set again if it was (`src/admin/components/Parts.tsx`).
- Reusing one text in several places at once was left out: a change in one place that silently changes others is what the owner asked us to avoid.
