# Design system approach

> **Superseded in part (2026-12-15).** The controlling visual standard is now `DESIGN.md` (ADR-0015). This file keeps its general method; where the two differ, `DESIGN.md` wins.

**Status:** Proposed. The visual direction needs owner review in design exploration (track D, see `roadmap.md`).

## 1. Direction under consideration: "Strata"
An editorial, precise design language built on depth: a career read layer by dated layer, the way a geologist reads a core sample. It is a structural idea, not decoration: no rock or earth textures and no brown palette (full rationale in `vision/03-stage-1-strategic-assessment.md` §6).

- Depth as navigation: surface → collection → detail → flagship environment.
- One signature visual: the timeline as a stratigraphic column.
- "Specimen labels": a compact metadata block in monospace on every record (ID, date, status, discipline).
- Hairline rules between sections rather than boxes. Catalogue-style lists rather than card grids.
- AXIIS keeps its own "Signal Console" identity inside its flagship environment, as an endorsed sub-brand.

An alternative ("Instrument": dense precision readouts) is explored for comparison. The owner chooses.

## 2. Building blocks (built in T2, before any page)
| Layer | Contents |
| --- | --- |
| Tokens | Colour (near-monochrome light and dark, plus one signal colour), type scale, font families (three at most, self-hosted), spacing scale, radius (one small value), elevation (minimal), motion durations and easing, breakpoints |
| Primitives | Stack, Cluster, Grid, Container, Rule, Text, Heading, Link, Button, Icon, VisuallyHidden, Image (responsive), Media frame |
| Patterns | Specimen label, Catalogue list, Filter bar, Breadcrumbs, Connected block, Command palette, Timeline column, Status badge, Reading layout (long-form), Figure and caption, Code block, Maths block |
| Templates | Home, Section landing, Collection, Detail (one variant per type), Flagship environment, Reading page, Search, About, Contact, Error |

Agents build pages **only** from these. A missing piece becomes a design-system task, never a one-off style.

## 3. Rules against the "generic AI site" look
- No decorative gradients, glows or glassmorphism. Light appears only in photography.
- No repetitive card grids by default. Lists and tables are the primary patterns.
- Every animation explains a change of state or place. No scroll-jacking.
- Specific, dated, linked statements. No promotional copy.
- One type scale. Components cannot set arbitrary sizes.

## 4. Owner configurability (within the design)
The owner chooses from designed options: theme (light, dark or system), motion level, homepage section order and featured items, announcement, and flagship accent colours from a curated set. The owner never edits raw CSS. This protects design integrity (vision §10).

## 5. Review method
Screenshots, visual regression and design review, as in `engineering/standards.md` §4. Design decisions that change tokens go through a design-system task and are recorded in the changelog.
