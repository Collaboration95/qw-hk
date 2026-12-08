# Revisionpedia redesign · shared brief for the variants

The live site (https://revisionpedia.geo.hashmeta.tech, source text in `site/pages/*.md`) is bland and unclear. A visitor cannot tell within five seconds what it is, who it is for, or why they should care. The copy reads like a data dictionary ("series–quarter records", "vintages", "archived figure"). This brief fixes the story first; each variant then gives it its own world and look.

## 1. What the site is (say this, in plain words)

**One sentence:** Singapore's official economic numbers change after they are published. Revisionpedia shows every change, and what it means for anything you already wrote.

- **The problem, felt:** you put "manufacturing stalled in Q3" in a members' briefing. A month later the official figure was revised from 0.0% to 5.0%. Your briefing is still out there, now wrong, and nobody told you.
- **What the site gives, free:** one page per official figure (e.g. "Manufacturing growth, Q3 2025"). It shows every number that figure has had, the date of each, a link to the official release, and one line on what it means for a sentence written at the time ("A slide saying output was flat would now be wrong").
- **What it leads to (the business):** Recall Press. Send us your published deck or briefing; it watches every number in it and, when one is revised, points to the exact sentence and hands back a sourced fix. The site's call to action is "Cover my briefing" (existing Hashmeta form at `/cover-my-briefing/`).
- **Who it is for:** people who publish about Singapore's economy and keep their documents in circulation: trade-association and chamber editors, analysts, corporate comms, journalists, students. Not economists; write for a smart non-specialist.
- **Second audience:** AI search engines. Each record page must open with a direct one-sentence answer to its question (title is a question, first line answers it, with dates and source). Keep that pattern.

## 2. Copy rules

- Lead with the reader's situation, not the dataset. "Did the number in your slide change?" beats "Look up a Singapore economic figure".
- Banned words on visible copy: series, vintage, archived, record (as a noun for data), dataset, threshold, cutoff, "series–quarter". Say: figure, number, reading, first published, now, changed, revised.
- Numbers: one decimal for rates (5.0%, not 5%). People counts with commas.
- Every claim must come from the data files below. Never invent numbers, users, customers, testimonials, logos or quotes. No "trusted by". No "AI-powered".
- Short: a heading plus at most two short sentences per block. No paragraph longer than three lines at desktop width.
- Honest status lines are fine and good: "Checked 19 Nov 2026 against SingStat and MTI releases."

## 3. Facts you may use (only these, or values read straight from the files)

- `site/collections/revisions.json`: 60 figures (one per indicator × quarter), each with `title` (question), `answer`, `first_value/date/url`, `current_value/date/url`, `vintages[]` (every reading with date, release name, url), `slide_impact`, `direction`, `crossed_sign`.
- `site/collections/indicators.json`: 10 indicators (Overall/Manufacturing/Services/Construction GDP, quarter-on-quarter and year-on-year; employment change; unemployment).
- `site/revision-highlights.md`: headline counts (57 of 60 changed at least once; 18 flipped direction or crossed a line that changes a headline) and the ten notable revisions.
- `data/release-calendar.json`: next scheduled releases (next GDP release 24 Nov 2026, 08:00 SGT).
- Hero example (the golden story): Manufacturing growth, year on year, Q3 2025: first 0.0% (14 Oct 2025) → 5.0% (21 Nov 2025) → later readings to 4.6% now. Read the exact readings from the JSON.
- Second example: Manufacturing, quarter on quarter, Q1 2025: −4.9% → +0.6% (a shrink became growth).
- Sources: SingStat via data.gov.sg (Singapore Open Data Licence) and MTI Economic Survey releases. Built by Recall Press.

## 4. Pages each variant must deliver

Plain HTML + CSS + vanilla JS only. No framework, no build step, no external JS except fonts (Google Fonts or self-hosted woff2). Must be portable into Hashmeta later: a page is pasted as HTML, and the record page becomes a collection template with `{{field}}` placeholders, so keep the record page's structure driven by one data object.

1. `index.html` · home. In the first screen: the one-sentence promise, the golden example shown visually (not described), and a search/lookup. Then: the notable revisions, browse by indicator, what Recall Press does + "Cover my briefing" CTA, sources.
2. `figure.html` · the record page for Manufacturing growth, year on year, Q3 2025, fed from the real JSON entry (inline the entry as a JS object). Question title, direct answer line, the full history of readings with sources, the "what this means for your slide" line, CTA.
3. At least one **interactive widget** that makes the idea click. Ideas (pick or invent): paste a sentence like "Manufacturing stalled in Q3 2025" and see it struck and corrected with the source; a scrubber that replays the readings release by release; a 10 × 6 grid of all 60 figures you can hover/filter (changed / flipped direction); a "what did we believe on date X" time slider. It must work on real data from the JSON (inline it).

Optional: `browse.html` (all 60, filterable).

## 5. Craft bar

- Read `deck/kit/references/taste.md` and `deck/kit/references/look.md` (the owner's taste rules for decks; the parts about worlds, detail, restraint, type and no-generic-gradients apply here). The bar: it should look designed by a strong studio for this exact subject, with a world of its own and many small, specific touches. Not a SaaS template, not a dashboard kit, not "AI startup".
- No emoji, no sparkle icons, no three identical icon cards, no purple-blue gradient, no stock illustrations. Icons only if drawn for this world.
- Responsive: works at 390 px wide (no horizontal scroll) and at 1440 px.
- Accessible: real text, contrast ≥ 4.5:1 on body copy, focus states, the widget usable by keyboard, `prefers-reduced-motion` respected.
- Motion: purposeful, short, and the page is fully readable without it.

## 6. Output

Folder `site/variants/<letter>-<name>/` with `index.html`, `figure.html`, assets, `NOTES.md` (the world in 5 lines, the copy decisions, a list of at least 12 small details, what is real data vs placeholder), and screenshots in `out/`: `home-1440.png` (full page), `home-390.png` (full page), `figure-1440.png`, plus one `widget.png` showing the widget mid-interaction.

Screenshots: playwright-core is installed in `deck/node_modules`; Chrome is at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` (launch with `executablePath`). Serve with `python3 -m http.server <port>` from the variant folder, not `file://`. Look at your own screenshots and fix what's ugly before you finish (at least two look-and-fix rounds).
