# Variant B · Errata

## The world in 5 lines
1. A printed reference almanac on warm paper: one serif (Newsreader, optical sizes), hairline rules, a double rule under the masthead, § section marks in the outer margin.
2. The editor's red pencil is the only colour. It strikes the wrong figure, writes the right one above it with a proofreader's caret, and leaves notes in the margin.
3. Errata slips are small printed pieces of paper glued in at a slight angle, set in the classic "For … read …" form.
4. The home hero is a page from a briefing: "Manufacturing stalled in Q3 2025." gets struck and corrected to "grew 4.6%", with every reading pencilled in the margin.
5. The figure page reads like an encyclopedia entry, with a question title, a one-line answer, an infobox, a footnoted history of readings and a note on where each number sits in its release.

## Copy decisions
- H1 is the reader's situation: "Did the number in your slide change?" The lede is the brief's one sentence, word for word in substance.
- No banned words appear on screen. The data's own text ("first archived figure", "cutoff") is cleaned at render time by `RP.plain()`: "first published figure" and "level/line".
- "Crossed a threshold" is said as "would change a headline": a shrink became growth, or a round number was crossed.
- Recall Press is pitched as what it does (three numbered steps), with "Cover my briefing" as the only CTA and the next real GDP release date (24 Nov 2026, 08:00 SGT) beside it.
- Status lines are honest and dated: "Checked 19 Nov 2026 against SingStat and MTI releases."
- Verdict words in the widget come from proofreading: *Stet* (let it stand), *Revised*, *Now wrong*, *Never published*.

## Small details (the ledger)
1. A dateline strip above the masthead, like a newspaper: checked date, coverage, next GDP release.
2. The wordmark is "Revision*pedia*", with the second half in red-pencil italic.
3. The pencil strike is two hand-drawn strokes, one heavy and one faint, drawn in sequence like a real pencil pass.
4. The correction is "written" left to right (stepped clip reveal) and sits on a proofreader's caret.
5. The errata slip has a faint glue band along its top edge and drops in last, settling at −1.1°.
6. The briefing sheet has a red double margin rule, like ruled foolscap.
7. The margin note ends "Nobody told you." The tension lands in the editor's own hand.
8. Section marks (§1–§4) hang in the outer margin column, the way a reference book is foliated.
9. The table of all 60 shows the first figure small and struck through, above today's figure, with a red dagger (†) on the 18 that would change a headline. The key under the table explains it like an almanac note.
10. Selecting a cell writes a footnote under the table (every reading with its date, and changed readings in bold).
11. In the Errata list, the real ten from `revision-highlights.md` are set in "for X read Y" form. The 5.7% → 6.9% → 5.7% case reads "became … then … again" instead.
12. Example sentences are little slips of paper, alternately tilted ±0.5°.
13. On the figure page the big "0.0% → 4.6%" has the old number struck in pencil.
14. The step chart labels only the first, the biggest jump and the latest (no number on every point). A tooltip in slip style shows on hover and keyboard focus.
15. Footnote numbers in the readings table jump to "Where each number sits in its release", which uses the real table locators (e.g. "Annex B, Real Sectoral Growth Rates… column 3Q25"). The target footnote highlights in pencil wash.
16. The infobox is an encyclopedia sidebar: measure, first, now, net change, readings, times changed, turned a headline, source.
17. A fleuron (❦) in the colophon. Old-style numerals in running text, lining tabular numerals in tables.
18. Paper grain is a very faint SVG fibre noise, not a gradient.
19. With reduced motion on, every pencil mark appears in its final state.

## The widget: "Check a sentence"
In §3 on the home page. Type a sentence or click one of six example slips. A small parser finds:
- the indicator (GDP/economy, manufacturing/factory, services, construction, jobs/employment, unemployment)
- the quarter ("Q3 2025", "3Q25", "third quarter of 2025")
- the measure ("quarter on quarter", "from the previous quarter", "year on year"; for GDP it defaults to year on year and says so)
- a number and/or a direction verb (stalled, shrank, grew…)

It looks the figure up in the 60 inlined figures and marks the sentence up: a pencil strike plus a correction ("contracted 0.3%" → "grew 1.4%"), or a dotted *stet* underline when the sentence still holds. The margin shows the verdict, first and latest values with dates, a link to the latest official release, and every reading. It works by keyboard (form submit and buttons), and results are announced via `aria-live`. The examples cover each verdict: revised (GDP, jobs, unemployment, manufacturing), wrong direction (stalled), and stet (services 3.5%).

## Real data vs placeholder
- **Real:** all 60 figures, all readings, dates, release names, URLs, slide-impact lines (`assets/data.js`, generated from `site/collections/revisions.json`); the hero entry inlined in `figure.html` as `FIGURE`; counts 57/60 and 18 (match `revision-highlights.md` and recomputed); the ten highlighted revisions; next GDP release date; sources and licence text; the attribution line.
- **Illustrative:** the "Members' briefing · October 2025 · p. 3" sheet and the line "Written the day after the first official estimate. Still being forwarded." are an example document, not a real publication. The caption calls it "An example line".
- **Links that only resolve on the live site:** `/cover-my-briefing/`, `/how-corrections-work/`, `/sources-and-licences/`, `/about/`. Figures other than the hero link to `https://revisionpedia.geo.hashmeta.tech/revisions/<slug>/`. The lookup sends non-hero results to their cell in the table.
- **Hashmeta port:** `figure.html` renders everything in `#entry` from the one `FIGURE` object, so it maps to collection fields (`{{title}}`, `{{answer}}`, `{{vintages}}`…). The home page needs `assets/data.js` (71 KB) plus `errata.js`/`home.js`. These can be pasted inline.
- Fonts: Newsreader and Caveat from Google Fonts.
