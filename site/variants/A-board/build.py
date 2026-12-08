#!/usr/bin/env python3
"""Build Variant A (Departures board).

Reads the real collections from the repo and writes index.html and figure.html with
CSS, JS and data inlined (so each page can be pasted into Hashmeta as one HTML block).

src/figure.src.html uses {{field}} placeholders, the same shape a Hashmeta collection
template would use. Run:  python3 site/variants/A-board/build.py
"""
import html
import json
import pathlib
import re
from datetime import date

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
REVS = json.loads((ROOT / "site/collections/revisions.json").read_text())
INDS = {i["slug"]: i for i in json.loads((ROOT / "site/collections/indicators.json").read_text())}
GOLDEN = "sg-gdp-manufacturing-yoy-2025-q3"
CHECKED = "2026-11-19"

# Platform order on the board, with plain-language names for a non-economist.
PLATFORMS = [
    ("sg-gdp-overall-qoq", "Overall economy", "growth on the quarter", "GDP Q"),
    ("sg-gdp-overall-yoy", "Overall economy", "growth on the year", "GDP Y"),
    ("sg-gdp-manufacturing-qoq", "Manufacturing", "growth on the quarter", "MFG Q"),
    ("sg-gdp-manufacturing-yoy", "Manufacturing", "growth on the year", "MFG Y"),
    ("sg-gdp-services-qoq", "Services", "growth on the quarter", "SVC Q"),
    ("sg-gdp-services-yoy", "Services", "growth on the year", "SVC Y"),
    ("sg-gdp-construction-qoq", "Construction", "growth on the quarter", "CON Q"),
    ("sg-gdp-construction-yoy", "Construction", "growth on the year", "CON Y"),
    ("sg-employment-change", "Jobs", "change in employment", "JOBS"),
    ("sg-unemployment", "Unemployment", "rate", "UNEMP"),
]
PLAT_NO = {p[0]: n + 1 for n, p in enumerate(PLATFORMS)}

NOTABLE = [
    "sg-gdp-manufacturing-qoq-2025-q1",
    "sg-gdp-manufacturing-yoy-2025-q3",
    "sg-employment-change-2026-q1",
    "sg-gdp-overall-qoq-2026-q1",
    "sg-gdp-overall-yoy-2026-q2",
    "sg-gdp-manufacturing-yoy-2025-q2",
    "sg-gdp-construction-qoq-2025-q3",
    "sg-gdp-construction-yoy-2026-q1",
    "sg-gdp-overall-yoy-2025-q4",
    "sg-unemployment-2026-q2",
]

MINUS = "−"


def fmt(v, unit):
    if unit == "%":
        s = f"{abs(v):.1f}%"
    else:
        s = f"{abs(int(round(v))):,}"
    return (MINUS + s) if v < 0 else s


def fmt_people(v, unit):
    return fmt(v, unit) + ("" if unit == "%" else " people")


def dfmt(iso):
    d = date.fromisoformat(iso)
    return f"{d.day} {d.strftime('%b %Y')}"


def qlabel(period):  # 2025-Q3 -> Q3 2025
    y, q = period.split("-")
    return f"{q} {y}"


def clean(s):
    """Visible copy rules: no 'cutoff', 'archived', 'record' (as data)."""
    s = s.replace("that cutoff", "that line").replace("cutoff", "line")
    s = s.replace("first archived figure", "first published figure")
    return s


def changes(e):
    return sum(1 for v in e["vintages"] if v["change_from_previous"] not in (None, 0, 0.0))


def status(e):
    if e["crossed_sign"]:
        return ("flipped", "Flipped")
    if e["crossed_threshold"]:
        th = e["threshold"]
        return ("flipped", "Crossed " + (f"{th:.1f}%" if e["unit"] == "%" else f"{th:,}"))
    if e["ever_revised"]:
        return ("changed", "Changed")
    return ("same", "Never changed")


def compact(e):
    st = status(e)
    return {
        "s": e["slug"], "i": e["series_id"], "p": e["period"], "u": e["unit"],
        "f": e["first_value"], "fd": e["first_date"], "n": e["current_value"], "nd": e["current_date"],
        "r": e["ever_revised"], "cs": e["crossed_sign"], "ct": e["crossed_threshold"],
        "th": e["threshold"], "k": st[0], "kl": st[1], "c": changes(e),
        "im": clean(e["slide_impact"]),
        "v": [[v["value"], v["published"], v["release"], v["url"]] for v in e["vintages"]],
    }


def platforms_payload():
    out = []
    for sid, name, basis, code in PLATFORMS:
        ind = INDS[sid]
        out.append({
            "id": sid, "no": PLAT_NO[sid], "name": name, "basis": basis, "code": code,
            "revised": ind["revised_periods"], "periods": ind["periods"],
            "cross": ind["sign_or_threshold_crossings"],
        })
    return out


def esc(s):
    return html.escape(str(s), quote=True)


ARROW = ('<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h15M12 5l7 7-7 7" '
         'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg>')


def notable_html():
    by = {e["slug"]: e for e in REVS}
    rows = []
    for n, slug in enumerate(NOTABLE, 1):
        e = by[slug]
        sid = e["series_id"]
        p = next(x for x in PLATFORMS if x[0] == sid)
        k, kl = status(e)
        rows.append(f"""
      <li class="dep" data-slug="{esc(slug)}">
        <button type="button" class="dep-btn" data-open="{esc(slug)}" aria-label="{esc(p[1] + ', ' + p[2] + ', ' + qlabel(e['period']))}: first published {esc(fmt(e['first_value'], e['unit']))}, now {esc(fmt(e['current_value'], e['unit']))}. Open its timetable.">
          <span class="dep-no">{n:02d}</span>
          <span class="plat">{PLAT_NO[sid]}</span>
          <span class="dep-name"><b>{esc(p[1])}</b> <span>{esc(p[2])}</span></span>
          <span class="dep-q">{esc(qlabel(e['period']))}</span>
          <span class="dep-vals"><s class="dep-was">{esc(fmt(e['first_value'], e['unit']))}</s>{ARROW}<span class="dep-now">{esc(fmt(e['current_value'], e['unit']))}</span></span>
          <span class="chip {k}">{esc(kl)}</span>
        </button>
        <p class="dep-impact">{esc(clean(e['slide_impact']))}</p>
      </li>""")
    return "".join(rows)


def platform_signs_html():
    out = []
    for sid, name, basis, code in PLATFORMS:
        ind = INDS[sid]
        out.append(f"""
        <li><button type="button" class="psign" data-plat="{sid}">
          <span class="plat">{PLAT_NO[sid]}</span>
          <span class="psign-txt"><b>{esc(name)}</b><span>{esc(basis)}</span></span>
          <span class="psign-meta">{ind['revised_periods']} of {ind['periods']} changed</span>
          {ARROW}
        </button></li>""")
    return "".join(out)


def readings_rows_html(e):
    rows = []
    for idx, v in enumerate(e["vintages"]):
        ch = v["change_from_previous"]
        if ch is None:
            tag = '<span class="chip same">First published</span>'
            chs = ""
        elif ch == 0:
            tag = '<span class="chip">Same</span>'
            chs = "no change"
        else:
            tag = '<span class="chip changed">Changed</span>'
            unit = "pts" if e["unit"] == "%" else "people"
            chs = ("+" if ch > 0 else MINUS) + (f"{abs(ch):.1f}" if e["unit"] == "%" else f"{abs(int(ch)):,}") + " " + unit
        rows.append(f"""
          <li class="tt-row" data-i="{idx}">
            <span class="tt-date">{esc(dfmt(v['published']))}</span>
            <span class="tt-val">{esc(fmt(v['value'], e['unit']))}</span>
            <span class="tt-ch">{esc(chs)}</span>
            <span class="tt-src"><a href="{esc(v['url'])}" rel="noopener">{esc(v['release'])}</a><small>{esc(v['locator'])}</small></span>
            <span class="tt-tag">{tag}</span>
          </li>""")
    return "".join(rows)


def figure_fields():
    e = next(x for x in REVS if x["slug"] == GOLDEN)
    p = next(x for x in PLATFORMS if x[0] == e["series_id"])
    last = e["vintages"][-1]
    n_changes = changes(e)
    words = {1: "once", 2: "twice", 3: "three times", 4: "four times", 5: "five times"}
    verb = "grew" if e["current_value"] > 0 else ("shrank" if e["current_value"] < 0 else "was flat")
    answer = (
        f"{'Yes' if e['current_value'] > 0 else 'No'}. Singapore’s manufacturing sector {verb} "
        f"{fmt(abs(e['current_value']), '%')} from a year earlier in {qlabel(e['period'])}, by the latest official reading "
        f"({last['release'].split(' —')[0]}, {dfmt(e['current_date'])}). It was first published as "
        f"{fmt(e['first_value'], '%')} on {dfmt(e['first_date'])} and has changed {words.get(n_changes, str(n_changes) + ' times')} since."
    )
    fig = {
        "slug": e["slug"], "title": e["title"], "indicator": f"{p[1]} · {p[2]}", "code": p[3],
        "platform": PLAT_NO[e["series_id"]], "period": e["period"], "unit": e["unit"],
        "first_value": e["first_value"], "first_date": e["first_date"], "first_url": e["first_url"],
        "current_value": e["current_value"], "current_date": e["current_date"], "current_url": e["current_url"],
        "crossed_sign": e["crossed_sign"], "threshold": e["threshold"], "slide_impact": clean(e["slide_impact"]),
        "readings": [{"value": v["value"], "date": v["published"], "release": v["release"], "url": v["url"],
                      "change": v["change_from_previous"]} for v in e["vintages"]],
    }
    return {
        "slug": e["slug"],
        "title": e["title"],
        "answer": answer,
        "indicator_name": p[1],
        "indicator_basis": p[2],
        "indicator_code": p[3],
        "platform_no": str(PLAT_NO[e["series_id"]]),
        "period_label": qlabel(e["period"]),
        "first_value_fmt": fmt(e["first_value"], e["unit"]),
        "first_date_fmt": dfmt(e["first_date"]),
        "first_url": e["first_url"],
        "first_release": e["vintages"][0]["release"],
        "current_value_fmt": fmt(e["current_value"], e["unit"]),
        "current_date_fmt": dfmt(e["current_date"]),
        "current_url": e["current_url"],
        "current_release": last["release"],
        "readings_count": str(len(e["vintages"])),
        "changes_count": str(n_changes),
        "slide_impact": clean(e["slide_impact"]),
        "attribution": e["attribution"],
        "dataset_url": e["dataset_url"],
        "licence_url": e["licence_url"],
        "checked_fmt": dfmt(e["last_checked"]),
        "readings_rows": readings_rows_html(e),
        "fig_json": json.dumps(fig, ensure_ascii=False),
    }


def shell(src):
    css = (HERE / "assets/site.css").read_text()
    flap = (HERE / "assets/flap.js").read_text()
    return src.replace("/*@CSS*/", css).replace("/*@FLAPJS*/", flap)


def build_index():
    src = (HERE / "src/index.src.html").read_text()
    payload = {
        "checked": CHECKED, "golden": GOLDEN,
        "platforms": platforms_payload(),
        "figs": [compact(e) for e in REVS],
    }
    out = shell(src)
    out = out.replace("/*@DATA*/", "window.RP = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";")
    out = out.replace("<!--@NOTABLE-->", notable_html())
    out = out.replace("<!--@PLATFORMS-->", platform_signs_html())
    (HERE / "index.html").write_text(out)


def build_figure():
    src = (HERE / "src/figure.src.html").read_text()
    fields = figure_fields()
    out = shell(src)
    raw = {"readings_rows", "fig_json"}

    def sub(m):
        k = m.group(1)
        if k not in fields:
            raise KeyError(k)
        return fields[k] if k in raw else esc(fields[k])

    out = re.sub(r"\{\{(\w+)\}\}", sub, out)
    (HERE / "figure.html").write_text(out)


if __name__ == "__main__":
    build_index()
    build_figure()
    print("built index.html, figure.html")
