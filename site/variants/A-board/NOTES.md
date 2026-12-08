# Variant A · Departures board

## The world in 5 lines
- A station concourse at 7am on a Singapore release morning: tall dark cladding, a warm skylight, a hanging sign with a live SGT clock.
- Every official figure is a train. The ten measures are ten numbered platforms (1 Overall economy, quarter … 10 Unemployment).
- Each reading is a row on the timetable. When a figure is revised its flaps turn over and it is posted "Changed", the way a delayed train is.
- Amber split-flap numerals on plum-black boards. Barlow / Barlow Condensed (DIN-like) with tabular numerals throughout.
- The reader's own sentence is a cream paper ticket on the concourse, punched and struck through when the board changes under it.

## Copy decisions
- The H1 is the promise in plain words: "Singapore's official numbers change after they're published." The lede finishes the brief's sentence.
- The lookup asks the reader's question ("Did the number in your slide change?"), not "search the database".
- Headings are claims ending in a period: "Every figure, first published and now." · "Ten changes that would break a briefing." · "Recall Press keeps your briefing right."
- Banned words are gone from visible copy. The JSON's `answer` says "first archived figure", so the record page answer is rebuilt from the fields in `build.py`. `slide_impact` says "cutoff"; `build.py` changes it to "line".
- Status words come from the board: "Changed", "Flipped", "Crossed 5.0%", "Never changed", "First published", "Same".
- Measures are named for a non-economist: "Manufacturing · growth on the year" rather than "Manufacturing GDP · year on year".

## Small details (ledger)
1. Every flap module has a seam with a 1px highlight under it and two pivot pins at the ends.
2. Flaps animate in two halves: the top leaf falls and darkens, then the bottom leaf rises with a slight overshoot.
3. Digits cycle through the digits in between before they land, as a real board does. Punctuation flips straight to its new glyph.
4. Blank leading modules are dimmed empty cards, not missing, so every cell keeps the board's fixed width.
5. The board settles row by row and left to right the first time it scrolls into view.
6. Changed cells get a coral corner flag. Flipped or crossed-a-line cells get a larger flag and a coral rim on each flap. Never-changed cells get a mint lamp.
7. The hero's reading counter is nine tick bars. Ticks for revised readings turn coral and the current tick glows.
8. The hero's status chip blinks three times when a revision lands, like a "delayed" lamp, and then holds.
9. The coral strike across the slide sentence is drawn about 650ms after the first revision flips.
10. The ticket has notched edges, a dotted perforation and a slight tilt. On the record page it is checked against the official figure for the date the scrubber is on.
11. A live SGT station clock sits in the hanging sign. Two hanging rods go up from the sign.
12. The ticker shows "Next arrival GDP, 3Q 2026 · Tue 24 Nov 2026 · 08:00 SGT" behind a slowly pulsing lamp.
13. Board housings have four screw heads, a double bezel and an inner shadow.
14. The scrubber thumb is a little cream flap with its own seam. Stops for revised readings are ticked in coral.
15. The timetable row for the scrubber's reading gets an amber "now boarding" pointer, and later readings fade out.
16. The step chart draws the 0.0% line ("flat") and the 5.0% headline line with condensed signage labels.
17. "Checked 19 Nov 2026" in the footer is a dashed inspection stamp, rotated slightly.
18. The focus ring is an amber outline with a soft glow, like a platform light. The board grid moves with the arrow keys, Home and End.
19. When you click a platform sign, its row lights up on the board, its number chip turns amber and focus moves to its first quarter.
20. In the drawer, the "Now" flaps start from the first published value and flip to today's.

## Widgets
- **Home · the live board** (`#board`) shows all 60 figures as a 10 × 6 grid. The First published / Now lever flips every cell with a stagger. Filters: All 60 / Changed 57 / Flipped or crossed a line 18 / Never changed 3; matching cells stay lit and the rest dim. A platform filter comes from the signs below the board. Hovering or focusing a cell writes first → now, the number of changes and the slide impact to a readout. Enter opens a drawer with every reading and its source link.
- **Home · lookup** is a combobox. "manufacturing q3 2025", "jobs Q1 2026" or "unemployment" rank the matching figures, and choosing one opens its timetable drawer.
- **Record page · replay scrubber** has play, previous, next and a range input with aria-valuetext. Moving it flips the big number, redraws the step chart, moves the boarding pointer in the timetable, and decides whether "Manufacturing stalled in Q3 2025." is still true on that date.

## Real data vs placeholder
- **Real:** all 60 figures, every reading with its date, release name and URL, slide impact text, platform counts ("6 of 6 changed") and the headline counts (57, 18, 3). All are computed in `build.py` from `site/collections/revisions.json` and `indicators.json` and inlined. The record page fields and the 9-row timetable come from the real entry `sg-gdp-manufacturing-yoy-2025-q3`.
- **Real, from the brief or files:** next GDP release 24 Nov 2026, 08:00 SGT (the time comes from the shared brief; the calendar file has the date only). Also the "Checked 19 Nov 2026" date and the source and licence lines.
- **Composed:** the record page answer sentence, built from real fields because the JSON answer contains "archived". The example sentences "Manufacturing stalled in Q3." and "Manufacturing grew 4.6% on the year in Q3 2025." are illustrations, not quotes.
- **Placeholder links:** `/cover-my-briefing/`, `/how-corrections-work/` and `/sources-and-licences/` are Hashmeta paths. The drawer's "Open the full page" for figures other than the example points to `/revisions/<slug>/` (the planned collection path). Only `figure.html` exists here.
- The Recall Press steps describe the service from the brief and `cover-my-briefing.md`. They make no claims about customers or price ("The fee is agreed before coverage starts").

## Build and portability
- Edit `src/*.src.html` and `assets/*`, then run `python3 site/variants/A-board/build.py`. The output pages are self-contained: CSS, JS and data are inlined, and the only external resource is Google Fonts.
- `src/figure.src.html` is the collection template. It uses `{{title}}`, `{{answer}}`, `{{first_value_fmt}}`, `{{readings_rows}}` and similar placeholders, plus one `FIG` object that drives the widget.
- `out/drawer.png` is an extra screenshot showing a figure's timetable drawer opened from the board.
