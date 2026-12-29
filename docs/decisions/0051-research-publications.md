# ADR-0051: Research publications

| Field | Value |
| --- | --- |
| Status | **Proposed**, with ADR-0050 |
| Date | 2026-12-29 |
| Decider | The owner asked for research as "a major destination" with real computational investigations. Lead architect for the form |

## Decisions
1. **A collection of its own**, `publications`, at `/research/<slug>`. Its kinds are investigation, experiment, technical report, literature review, educational article, engineering note, demonstration, working paper, open question and proposal. Every page says which one it is, and that it is not peer-reviewed.
2. **Nothing with a result is public without its ground.** The Control Room refuses to publish an investigation without an abstract, a question, the source of its data, its limits, a way to repeat it and its references.
3. **Nothing is public before the owner has read it.** The switch "I have read it and stand behind it" is his. The private preview on his computer may show a text he has not read; the page then says so above everything else, and names no author. No request from outside can do this.
4. **Every page says how it was made**: what an AI assistant did and what he did.
5. **A chart is its numbers.** It is stored as rows copied from the output of the experiment, drawn by the server, and shows the same rows as a table below it. Nobody can publish a picture of a curve without its values.
6. **Formulas are MathML**, made on the server with Temml from TeX. No script, no picture, readable by a screen reader. Every formula also has a sentence.
7. **Something to try is a second writing of the model**, and a test compares it with the results of the first.
8. **Code, data and results are not in this repository** until the owner approves their publication. The page says so.

## Not chosen
- **Notebooks as pages.** They are long, need scripts, and hide the argument between cells.
- **A chart library in the browser.** 60 to 300 KB for lines a server can draw.
- **PDF papers.** They suggest a review that has not happened, and they cannot be read well on a phone.
