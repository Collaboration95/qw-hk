# C · Aftershocks

## The world, in 5 lines
1. Revisionpedia is a recording instrument: a graphite faceplate with screws, engraved scale ticks and a green "checked" LED.
2. Every official figure is a trace on a strip chart, from its first release to now. The value holds flat until the next release, then jumps.
3. Each jump is an aftershock. Amber marks a revision; red marks a revision that flipped the headline (shrink to growth, or across a round number a headline would use).
4. A bone-coloured pen draws the trace like paper feeding under it. Rings spread from each jump. The sentence the jump broke gets struck through in red.
5. Type: Instrument Sans for words, JetBrains Mono for readings, dates and scales. One amber, one red, nothing else in colour.

## Copy decisions
- The H1 is the brief's one sentence: "Singapore's official numbers change after they're published." The lede finishes it: "…what it means for anything you already wrote."
- The search is labelled with the reader's own question: "Did the number in your slide change?"
- The hero's proof is a sentence, not a statistic. "Manufacturing output stalled in Q3 2025." (written 14 Oct 2025) gets struck through when the pen reaches 21 Nov 2025.
- "Revised", "reading", "first published", "now" and "headline flipped" are used throughout. None of these words appear in visible copy: series, vintage, archived, record, dataset, threshold, cutoff. The data's `answer` says "first archived figure", so the generator rewrites it to "first published figure". The `slide_impact` lines say "that cutoff", so they are rewritten to "it".
- Section headings are claims: "Every figure since Q1 2025, still moving." · "The biggest aftershocks so far." · "Find the number you quoted." · "Put your briefing on watch."
- On the figure page, the slide sentences come from a template applied to the first and current values (`RP.sentence`). They are built from data, not hand-written per figure.

## Interactive widget: the seismic map (home, #map)
- A 10 × 6 grid holds all 60 figures. Each cell shows its value as a mono reading and its own trace in miniature. A warm glow rising from the bottom shows how far the figure has moved from its first reading, in 5 steps: 0.2 / 0.5 / 1.0 / 2.5+ pts, or 300 / 1,000 / 2,000 / 4,000+ people. A red corner notch means the headline flipped. The notch is a shape as well as a colour, so it does not rely on colour alone.
- "What did the official numbers say on …": a slider stepped by the 17 real release dates rewinds every cell. Cells not yet published show hatching and "not out". Counters (published / revised / flipped) update with the date. Prev/next knobs step one release; the play knob replays all 17.
- Hovering or focusing a cell fills the detail panel: the reading on that date, the first reading, a full trace up to that date, how many revisions so far, why the headline flipped, and the slide impact (shown on today's date only). Click or Enter opens `figure.html?f=<slug>`.
- Keyboard: the grid uses role=grid with a roving tabindex. Arrows move, Home/End jump within a row, Ctrl+Home/End jump to the corners, and Enter or Space opens a figure. The slider is a native range input with aria-valuetext set to the date. Pressing "/" focuses the search, which is a combobox driven by arrow keys.

## Small details (ledger)
1. The wordmark is a tiny trace: a flat line, a red jump, then a settling tail.
2. The status LED and "Checked 19 Nov 2026 · Next GDP release 24 Nov, 08:00 SGT" in the top bar both come from data/release-calendar.json.
3. Four screw heads sit on every panel, each slot turned to a different angle.
4. Holds are drawn in ink and jumps in signal colour, so the eye sees the revisions first.
5. Rings spread from each jump as the pen passes it (two rings, staggered).
6. The pen has a soft amber glow and a "Reading n / 9" counter that ticks as it passes each release.
7. The zero line is labelled "FLAT", which is the word the broken sentence used.
8. A "NOW" hairline marks 19 Nov 2026 on every chart.
9. The baseline carries weekly minor ticks and monthly engraved ticks. Month labels thin out by pixel density, and the year shows only when there is room.
10. The red strike is a background gradient, so it follows the quote across line breaks.
11. The slider has one engraved tick per real release date, with longer ticks at the year change and "NOW" at the end.
12. "Not out" cells are hatched with a dashed border, like blank chart paper.
13. The search accepts "q3 25", "2025 q3", "jobs", "factory" and "economy", and each result shows first → now.
14. In the ten-aftershocks log, the first value is struck in red and the arrow leads to the current value, next to a mini trace with dots at each release.
15. The figure page's history table colours the change column amber or red. It says "Repeated" when a release confirmed the number, and the latest row is highlighted.
16. The footer serial reads "RP · 60 FIGURES · 397 OFFICIAL READINGS", counted from the data at runtime.
17. The headline counts (57, 18) are computed from the data and agree with site/revision-highlights.md.
18. Under prefers-reduced-motion, every trace renders finished and the quote is already struck.

## Real data vs placeholder
- Real: every number, date, release name, link and locator comes from `site/collections/revisions.json`, generated into `assets/data.js` (all 60, slimmed). The golden entry is inlined in `figure.html` as `window.RECORD`. The ten notable figures follow the order in `site/revision-highlights.md`. The next release date and time come from `data/release-calendar.json`.
- Derived wording: answer lines and slide impacts are from the JSON with banned words swapped out. The slide sentences ("Manufacturing output stalled in Q3 2025.") come from a template over real values.
- Illustrative: the Recall Press "Slide 4" card on home is an example of what a flag looks like. It is not a real customer document, although its numbers and source link are real.
- Links to `/cover-my-briefing/`, `/how-corrections-work/`, `/sources-and-licences/` and `/about/` point at the live Hashmeta paths and return 404 when served locally.
- Hashmeta port: `figure.html` reads one object (`RECORD`). Every visible field is filled from it, so the template can replace the inline object with `{{field}}` values. The `?f=` override that loads any of the 60 figures from data.js is a preview convenience.
- Fonts load from Google Fonts (Instrument Sans, JetBrains Mono). There are no other external requests.
