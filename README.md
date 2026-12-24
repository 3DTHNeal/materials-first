# Materials First

The pages served at https://3dthneal.github.io/materials-first/.

*Materials First* is a capstone strategy report on Stratasys Ltd. for a Quantic Executive MBA, submitted on 15 November 2026 with data to the close of business on 11 November 2026. It asks how Stratasys should use its capital over the next three years, to September 2029, to return to profitable growth. The answer is a materials-led organic build, staged and gated against an 11% hurdle.

The site presents the report in three ways: the full text, a short version, and deep dives into the parts worth a closer look. The pages need only a browser, load their typefaces from Google Fonts, and send nothing anywhere.

## What is here

- `index.html` is the short version: the question, the answer, the plan and how the evidence was gathered.
- `report.html` is the full report as submitted, with its references and appendices. Its exhibits are drawn live.
- `exhibits.html` gives each of the twelve exhibits a page section: the finding, how to read the chart, what it leaves out, its source and its data.
- `chapters/` holds six deep dives: the industry, the deal record, the installed base, the certified printer-and-material pair, capital and the options, and the plan.
- `assets/` holds the shared styles, the chart code and the chart data. The data comes from the research notes behind the report, by the same code that drew its exhibits.

Everything here but this README is built in the report's own workspace and copied in, so a hand edit here is overwritten the next time the site is published.

## How the evidence was checked

Before it was submitted, the report's evidence was checked with [Drillcore](https://github.com/3DTHNeal/drillcore), a fact checker by the same author. It was built alongside the report, and improved whenever proofreading found an error it could have caught ([section 13](https://3dthneal.github.io/materials-first/report.html#s13)). Its verdicts come from code, not from a language model.

These counts are for the research notes behind the report, not for the report's own text. They are from [the check record in Appendix C](https://3dthneal.github.io/materials-first/report.html#check-record), run on 15 November 2026:

- **Sources kept:** a stored copy of each of the 626 source addresses the notes cite.
- **Quotations and figures held to those copies:** 4,147 judged, 0 failed, 9 waived by the author with reasons. The run also gave 498 warnings, most of them on items the checker couldn't tie firmly to a source.
- **Workings recomputed:** 1,668, none wrong. Another 83 couldn't be recomputed as written.
- **Figures compared with the companies' own tagged facts at the SEC:** 1,593. Of these, 1,582 match, none mismatch, and 11 had no tagged fact to compare with.

The report's own figures were also checked against the notes ([section 4](https://3dthneal.github.io/materials-first/report.html#s4)). The site gives no count for that step.

What this doesn't show:

- "0 failed" doesn't mean the report is right. A figure can be in its source and still be misread, or used to argue the wrong thing. The ratings, scores and recommendation are judgments, which Drillcore can't check.
- Some of the notes weren't judged at all, among them 1,134 inputs to worked-out figures and 97 rows of figures with no source key. Appendix C lists each kind.
- The report's own tables were checked by hand, not by Drillcore.
- Rereading, by the author and by Claude, still found errors. In Appendix A alone it led to 33 corrections, then 54 more ([Appendix B](https://3dthneal.github.io/materials-first/report.html#appendix-b), entries 59 and 67).

That work ended with the submission. Nothing in this repository runs Drillcore. Drillcore has changed since: its first release, 0.1.0, came on 11 December 2026, so a run today could count differently. Appendix B calls it private because it was at the time.

## What this is not

It is an academic analysis of public filings and other cited sources. It is not investment advice, and it is not affiliated with or endorsed by Stratasys Ltd. or any other company named.

This repository holds the site's files only, and grants no licence to them.
