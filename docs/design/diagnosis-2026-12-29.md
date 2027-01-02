# Why wave 22 did not look professional: a diagnosis

**Date:** 29 December 2026. **Asked for by the owner** after he saw wave 22 on his laptop.
**What was looked at:** the running site with the real content, at 1366 × 650 px, the visible part of a page on a common laptop at 100 % browser zoom. Numbers were read from the page by a program; the photographs show his portrait and stay outside Git. His own screenshots did not reach the lead architect.

## What was measured

| | Wave 22 | Now |
| --- | --- | --- |
| The size everything is built on | 18.7 px, made from the width of the window | 16 px, the browser's own |
| Page title: homepage, a project, AXIIS | 127, 64, 205 px | 54, 43, 43 px |
| Page title: research, CV, education, skills | 101 px | 43 px |
| Words on one screen, most pages | 60 to 80 | 78 to 176 |
| The second heading begins after | 1.2 to 2.1 screens | 0.4 to 1.0 screens |
| The homepage | 12.9 screens | 8.5 screens, with research added |

## The causes, in order of weight
1. **Sizes followed the window.** The base size of all text was a formula of the window's width. On his laptop everything was 17 % larger than designed, his browser's own setting had no effect, and the usual way to repair it was to zoom out.
2. **A stage before the content.** Pages opened with a dark area as tall as the window, a title and a drawing. A visitor had to scroll before learning anything.
3. **Drawings in the place of evidence.** The sphere, the six rooms and the solid objects were made from ideas, not from the systems. They looked like the output of a generator, and they showed nothing that could be checked.
4. **A colour for each project.** Navy, burgundy, olive, slate and brass made fifteen projects look like fifteen websites.
5. **Large beside small, and nothing between.** Headings of 100 px stood next to text of 16 px.
6. **State as a riddle.** Solid, half drawn and outline had to be learned before they could be read.
7. **Names that hide the subject.** "Fool the lab", "No door", "A heartbeat, not a stare".
8. **Two bars that followed the visitor**, and headings that had to be moved out of their way.
9. **The tests could not see it.** They asked whether a page is accessible, fast and unbroken. None asked how large a title is or how much a screen says.

## What was right and stays
The server pages that work without scripts, the content model, the Control Room, the privacy boundary, the search, the reading settings, print, and the words that say what is not finished.

## What changed so that it cannot return
`tests/browser/design-gate.spec.ts` measures what a page really shows: colours, sizes, the first screen and overflow, at seven sizes and at 200 % zoom. Pictures of each kind of page are compared with the last approved ones. The rules are in `DESIGN.md`.
