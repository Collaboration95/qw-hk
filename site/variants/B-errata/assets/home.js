/* Home page: lookup, the table of 60 figures, the errata list and "Check your sentence". */
(function () {
  const F = window.RP_FIGURES, RP = window.RP;
  const HERO = "sg-gdp-manufacturing-yoy-2025-q3";
  const bySlug = Object.fromEntries(F.map(f => [f.s, f]));
  const href = s => (s === HERO ? "figure.html" : RP.liveUrl(s));

  /* ------------ Sentence parsing (shared by lookup and checker) ------------ */
  const ORD = { first: 1, second: 2, third: 3, fourth: 4, "1st": 1, "2nd": 2, "3rd": 3, "4th": 4 };
  function findQuarter(t) {
    let m;
    if ((m = t.match(/\bq([1-4])\s*(?:of\s*)?'?(?:20)?(2[5-6])\b/i))) return { q: +m[1], y: 2000 + +m[2] };
    if ((m = t.match(/\b([1-4])q\s*'?(?:20)?(2[5-6])\b/i))) return { q: +m[1], y: 2000 + +m[2] };
    if ((m = t.match(/\b(first|second|third|fourth|1st|2nd|3rd|4th)\s+quarter\s*(?:of\s*)?(?:20)?(2[5-6])\b/i))) return { q: ORD[m[1].toLowerCase()], y: 2000 + +m[2] };
    if ((m = t.match(/\bq([1-4])\b/i))) return { q: +m[1], y: null };
    if ((m = t.match(/\b(first|second|third|fourth)\s+quarter\b/i))) return { q: ORD[m[1].toLowerCase()], y: null };
    if ((m = t.match(/\b(20)?(2[5-6])\b/))) return { q: null, y: 2000 + +m[2] };
    return null;
  }
  function findIndicator(t) {
    if (/unemploy|jobless/i.test(t)) return "unemployment";
    if (/employ|\bjobs?\b|hiring|hired|workforce|headcount|workers/i.test(t)) return "employment-change";
    if (/manufactur|factor(y|ies)|industrial output/i.test(t)) return "manufacturing";
    if (/construct|building sector/i.test(t)) return "construction";
    if (/services?\b/i.test(t)) return "services";
    if (/\bgdp\b|econom|overall growth|\bgrowth\b|output/i.test(t)) return "overall";
    return null;
  }
  function findMeasure(t) {
    if (/quarter[\s-]on[\s-]quarter|q-?o-?q|previous quarter|prior quarter|preceding quarter|quarter before|sequential|seasonally/i.test(t)) return "qoq";
    if (/year[\s-]on[\s-]year|y-?o-?y|year earlier|year ago|a year before|annual|from last year/i.test(t)) return "yoy";
    return null;
  }
  const VERBS = [
    { re: /\b(stalled|stagnated|flatlined|was flat|were flat|flat|held flat|no growth|zero growth|did not grow|didn['’]t grow)\b/i, sign: 0 },
    { re: /\b(shrank|shrunk|shrink|shrinking|contracted|contraction|contracting|fell|declined|dropped|slipped|slumped|lost|shed|down)\b/i, sign: -1 },
    { re: /\b(grew|grown|growing|growth of|rose|risen|expanded|expansion|increased|climbed|jumped|rebounded|added|gained|up)\b/i, sign: 1 }
  ];
  function findVerb(t) {
    let best = null;
    for (const v of VERBS) { const m = t.match(v.re); if (m && (!best || m.index < best.index)) best = { index: m.index, text: m[0], sign: v.sign }; }
    return best;
  }
  function findNumber(t, people) {
    let m;
    if (people) {
      const re = /([-−]?\d{1,3}(?:,\d{3})+|[-−]?\d+(?:\.\d+)?)\s*(k\b|thousand)?/gi;
      while ((m = re.exec(t))) {
        let n = parseFloat(m[1].replace(/,/g, "").replace("−", "-"));
        if (m[2]) n *= 1000;
        if (!m[2] && /^20\d\d$/.test(m[1])) continue;          // a year
        if (!m[2] && Math.abs(n) < 100) continue;               // "Q1", "3Q25"
        return { index: m.index, text: m[0].trim(), value: n };
      }
      return null;
    }
    m = t.match(/(minus\s+|[-−+])?(\d+(?:\.\d+)?)\s*(%|\s?per\s?cent|\s?percent)/i);
    if (!m) return null;
    let n = parseFloat(m[2]);
    if (m[1] && /minus|-|−/.test(m[1])) n = -n;
    return { index: m.index, text: m[0], value: n, explicitSign: !!m[1] };
  }

  function parse(text) {
    const t = text.trim();
    const ind = findIndicator(t), q = findQuarter(t), meas = findMeasure(t);
    return { t, ind, q, meas };
  }

  /* ------------ "Check your sentence" ------------ */
  const same = (a, b, unit) => unit === "persons" ? Math.abs(a - b) < 50 : Math.abs(a - b) < 0.05;

  function check(text) {
    const p = parse(text);
    if (!p.ind) return { kind: "none", msg: "No Singapore figure found in that sentence. Name GDP, manufacturing, services, construction, employment or unemployment, and a quarter." };
    if (!p.q || !p.q.q || !p.q.y) return { kind: "none", msg: "Which quarter? Add one, such as “Q3 2025”." };
    const period = p.q.y + "-Q" + p.q.q;
    const labour = p.ind === "unemployment" || p.ind === "employment-change";
    const people = p.ind === "employment-change";
    const num = findNumber(p.t, people);
    let verb = labour && !people ? null : findVerb(p.t);
    let claim = null;
    if (num) {
      claim = num.value;
      if (!labour && verb && verb.sign < 0 && claim > 0 && !num.explicitSign) claim = -claim;
      if (people && verb && verb.sign < 0 && claim > 0) claim = -claim;
    }
    // Pick the figure
    let candidates = labour ? ["sg-" + p.ind + "-" + period.toLowerCase()] :
      (p.meas ? ["sg-gdp-" + p.ind + "-" + p.meas + "-" + period.toLowerCase()] :
        ["sg-gdp-" + p.ind + "-yoy-" + period.toLowerCase(), "sg-gdp-" + p.ind + "-qoq-" + period.toLowerCase()]);
    candidates = candidates.filter(s => bySlug[s]);
    if (!candidates.length) return { kind: "none", msg: "Revisionpedia covers Q1 2025 to Q2 2026. " + RP.quarter(period) + " is outside that range." };
    let f = bySlug[candidates[0]], assumed = !labour && !p.meas;
    if (candidates.length > 1 && claim !== null) {
      const hit = candidates.find(s => bySlug[s].v.some(v => same(v[0], claim, "%")));
      if (hit) { f = bySlug[hit]; }
    }
    const unit = f.u, cur = f.c, vs = f.v;
    const res = { f, assumed, period, text: p.t };

    if (claim !== null) {
      const evIdx = vs.findIndex(v => same(v[0], claim, unit));
      res.claimText = num.text;
      // strike span: include the verb if it sits just before the number
      let s0 = num.index, s1 = num.index + num.text.length;
      if (verb && verb.index < num.index && num.index - (verb.index + verb.text.length) <= 4 && !labour) s0 = verb.index;
      res.span = [s0, s1];
      if (same(claim, cur, unit)) {
        res.kind = "stet";
        res.note = evIdx === 0 ? "Unchanged since it was first published." : "First published as " + RP.val(vs[0][0], unit) + "; your figure matches the latest release.";
      } else {
        res.kind = evIdx >= 0 ? "revised" : "never";
        res.repl = s0 === verb?.index ? phrase(cur, unit) : RP.bare(cur, unit);
        res.note = evIdx >= 0
          ? "Correct when published on " + RP.date(vs[evIdx][1]) + ". Revised since."
          : "No official release showed " + RP.val(claim, unit) + " for this quarter.";
      }
    } else if (verb) {
      res.span = [verb.index, verb.index + verb.text.length];
      const s = cur > 0.04 ? 1 : cur < -0.04 ? -1 : 0;
      if (s === verb.sign) {
        res.kind = "stet";
        res.note = "The direction still holds. The latest figure is " + RP.val(cur, unit) + ".";
      } else {
        res.kind = "direction";
        res.repl = phrase(cur, unit);
        const fs = vs[0][0] > 0.04 ? 1 : vs[0][0] < -0.04 ? -1 : 0;
        res.note = fs === verb.sign
          ? "True when first published (" + RP.val(vs[0][0], unit) + ", " + RP.date(vs[0][1]) + "). The figure has since turned."
          : "The official figure never showed that direction.";
      }
    } else {
      res.kind = "info";
      res.note = "No number or direction to check. Here is the figure.";
    }
    return res;
  }
  function phrase(v, unit) {
    if (unit === "persons") return (v >= 0 ? "added " : "lost ") + RP.bare(Math.abs(v), unit);
    if (v > 0.04) return "grew " + RP.val(v, unit);
    if (v < -0.04) return "shrank " + RP.val(Math.abs(v), unit);
    return "was flat (0.0%)";
  }

  const out = document.getElementById("check-out");
  const input = document.getElementById("check-input");
  function render(r) {
    if (r.kind === "none") {
      out.innerHTML = '<div class="proof proof-empty"><p>' + RP.esc(r.msg) + "</p></div>";
      return;
    }
    const f = r.f, unit = f.u, vs = f.v, last = vs[vs.length - 1];
    let sentence;
    if (r.span) {
      const [a, b] = r.span, t = r.text;
      const pre = RP.esc(t.slice(0, a)), mid = RP.esc(t.slice(a, b)), post = RP.esc(t.slice(b));
      if (r.kind === "stet") sentence = pre + '<span class="stet-mark">' + mid + "</span>" + post;
      else sentence = pre + '<span class="strike-wrap">' + mid + RP.strikeSVG() + '<span class="ins">' + RP.esc(r.repl) + "</span></span>" + post;
    } else sentence = RP.esc(r.text);
    const verdict = { stet: "Stet", revised: "Revised", never: "Never published", direction: "Now wrong", info: "For reference" }[r.kind];
    const readings = vs.map((v, i) => {
      const changed = i > 0 && Math.abs(v[0] - vs[i - 1][0]) > 1e-9;
      return '<li class="' + (changed ? "chg" : "") + (i === vs.length - 1 ? " now" : "") + '"><span class="num">' + RP.bare(v[0], unit) + '</span><small class="num">' + RP.shortDate(v[1]) + "</small></li>";
    }).join("");
    out.innerHTML =
      '<div class="proof draw" style="--d:.05s;--d2:.5s">' +
        '<div class="proof-text"><p class="proof-sentence">' + sentence + "</p>" +
          '<p class="proof-impact">' + RP.esc(RP.plain(r.kind === "stet" ? r.note : f.imp)) + "</p>" +
          '<ol class="proof-readings" aria-label="Every reading of this figure">' + readings + "</ol>" +
        "</div>" +
        '<aside class="proof-margin">' +
          '<p class="proof-verdict hand">' + verdict + (r.kind === "stet" ? " <span aria-hidden=\"true\">✓</span>" : "") + "</p>" +
          '<p class="proof-fig"><b>' + RP.esc(RP.label(f)) + "</b>, " + RP.quarter(f.p) + "</p>" +
          (r.kind !== "stet" ? '<p class="proof-note">' + RP.esc(r.note) + "</p>" : "") +
          '<p class="proof-src"><span class="num">First ' + RP.val(vs[0][0], unit) + "</span>, " + RP.date(vs[0][1]) + '<br><span class="num">Now ' + RP.val(f.c, unit) + "</span>, " + RP.date(last[1]) +
          '<br><a href="' + RP.esc(last[3]) + '" rel="noopener">' + RP.esc(RP.rel(last[2])) + " ↗</a></p>" +
          (r.assumed ? '<p class="proof-assume">Read as year on year, the usual headline measure. Add “quarter on quarter” to check the other.</p>' : "") +
          '<p><a class="proof-more" href="' + href(f.s) + '">All ' + vs.length + " readings →</a></p>" +
        "</aside>" +
      "</div>";
  }
  function run(text) { if (text.trim()) render(check(text)); }
  document.getElementById("check-form").addEventListener("submit", e => { e.preventDefault(); run(input.value); });
  document.querySelectorAll("[data-example]").forEach(b => b.addEventListener("click", () => {
    input.value = b.dataset.example; run(input.value);
    document.querySelectorAll("[data-example]").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
  }));
  // Preload the first example so the widget never sits empty.
  const first = document.querySelector("[data-example]");
  if (first) { input.value = first.dataset.example; first.setAttribute("aria-pressed", "true"); render(check(input.value)); }

  /* ------------ Lookup ------------ */
  const qIn = document.getElementById("lookup-input"), qOut = document.getElementById("lookup-out");
  function lookup(q) {
    q = q.trim();
    if (!q) { qOut.innerHTML = ""; return; }
    const p = parse(q);
    const words = q.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !/^(q[1-4]|20\d\d|\d+)$/.test(w));
    const scored = F.map(f => {
      const hay = (RP.label(f) + " " + f.ind + " " + f.ser).toLowerCase();
      let s = 0;
      if (p.ind && f.ser.includes(p.ind === "employment-change" ? "employment-change" : p.ind)) s += 5;
      if (p.meas && f.ser.endsWith(p.meas)) s += 2;
      if (p.q) { const [y, qq] = f.p.split("-Q"); if (p.q.y && +y === p.q.y) s += 2; if (p.q.q && +qq === p.q.q) s += 2; if (p.q.y && +y !== p.q.y) s -= 3; if (p.q.q && +qq !== p.q.q) s -= 3; }
      words.forEach(w => { if (hay.includes(w)) s += 1; });
      if (f.s === HERO) s += 0.1;
      if (Math.abs(f.c - f.f) > 1e-9) s += 0.05;
      return [s, f];
    }).filter(x => x[0] > 0.5).sort((a, b) => b[0] - a[0]).slice(0, 5);
    if (!scored.length) { qOut.innerHTML = '<li class="lk-none">Nothing matches. Try “GDP Q1 2026” or “jobs”.</li>'; return; }
    qOut.innerHTML = scored.map(([, f]) => {
      const chg = Math.abs(f.c - f.f) > 1e-9;
      return '<li><a href="' + (f.s === HERO ? "figure.html" : "#t-" + f.s) + '"><span class="lk-name">' + RP.esc(RP.label(f)) + ' · <span class="num">' + RP.quarter(f.p) + '</span></span>' +
        '<span class="lk-val num">' + (chg ? '<s>' + RP.bare(f.f, f.u) + "</s> " : "") + RP.bare(f.c, f.u) + "</span></a></li>";
    }).join("");
  }
  qIn.addEventListener("input", () => lookup(qIn.value));
  document.getElementById("lookup-form").addEventListener("submit", e => { e.preventDefault(); const a = qOut.querySelector("a"); if (a) a.click(); });
  document.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => { qIn.value = b.dataset.q; lookup(qIn.value); qIn.focus(); }));

  /* ------------ Table of all 60 ------------ */
  const ROWS = [
    ["Growth, year on year", ["sg-gdp-overall-yoy", "sg-gdp-manufacturing-yoy", "sg-gdp-services-yoy", "sg-gdp-construction-yoy"]],
    ["Growth, quarter on quarter", ["sg-gdp-overall-qoq", "sg-gdp-manufacturing-qoq", "sg-gdp-services-qoq", "sg-gdp-construction-qoq"]],
    ["Jobs", ["sg-employment-change", "sg-unemployment"]]
  ];
  const PERIODS = ["2025-Q1", "2025-Q2", "2025-Q3", "2025-Q4", "2026-Q1", "2026-Q2"];
  const tbody = document.getElementById("tbl-body");
  let html = "";
  ROWS.forEach(([group, sers]) => {
    html += '<tr class="grp"><th colspan="7" scope="colgroup">' + group + "</th></tr>";
    sers.forEach(ser => {
      const n = RP.NAMES[ser][0].replace(" growth", "").replace("GDP", "Whole economy");
      html += '<tr><th scope="row">' + n + (ser === "sg-employment-change" ? ' <small>people</small>' : "") + "</th>";
      PERIODS.forEach(p => {
        const f = F.find(x => x.ser === ser && x.p === p);
        const chg = Math.abs(f.c - f.f) > 1e-9, ever = RP.changes(f.v) > 0, flip = RP.flipped(f);
        html += '<td><button type="button" class="cell' + (chg ? " chg" : "") + (flip ? " flip" : "") + '" id="t-' + f.s + '" data-slug="' + f.s + '" data-ever="' + (ever ? 1 : 0) + '" aria-label="' + RP.esc(RP.label(f) + ", " + RP.quarter(p) + ": first " + RP.val(f.f, f.u) + ", now " + RP.val(f.c, f.u)) + '">' +
          '<span class="was num">' + (chg ? RP.bare(f.f, f.u) : "&nbsp;") + "</span>" +
          '<span class="now num">' + RP.bare(f.c, f.u) + (flip ? '<sup class="dag" aria-hidden="true">†</sup>' : "") + "</span></button></td>";
      });
      html += "</tr>";
    });
  });
  tbody.innerHTML = html;

  const foot = document.getElementById("tbl-foot");
  function openCell(slug, scroll) {
    const f = bySlug[slug]; if (!f) return;
    document.querySelectorAll(".cell[aria-pressed]").forEach(c => c.removeAttribute("aria-pressed"));
    const btn = document.getElementById("t-" + slug); if (btn) btn.setAttribute("aria-pressed", "true");
    const vs = f.v;
    foot.innerHTML = '<p class="fn-head"><span class="fn-mark">' + (RP.flipped(f) ? "†" : "*") + '</span> <b>' + RP.esc(RP.label(f)) + ", " + RP.quarter(f.p) + "</b>. " + RP.esc(RP.plain(f.imp)) + "</p>" +
      '<p class="fn-list num">' + vs.map((v, i) => (i && Math.abs(v[0] - vs[i - 1][0]) > 1e-9 ? "<b>" : "<span>") + RP.bare(v[0], f.u) + "</" + (i && Math.abs(v[0] - vs[i - 1][0]) > 1e-9 ? "b" : "span") + '> <small>' + RP.shortDate(v[1]) + "</small>").join('<span class="fn-sep"> → </span>') + "</p>" +
      '<p class="fn-links"><a href="' + href(slug) + '">Every reading, with sources →</a></p>';
    if (scroll && btn) btn.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  tbody.addEventListener("click", e => { const b = e.target.closest(".cell"); if (b) openCell(b.dataset.slug); });
  function fromHash() { const m = location.hash.match(/^#t-(.+)$/); if (m) openCell(m[1], true); }
  window.addEventListener("hashchange", fromHash);
  openCell(location.hash.startsWith("#t-") ? location.hash.slice(3) : HERO, location.hash.startsWith("#t-"));

  const tbl = document.getElementById("tbl");
  document.querySelectorAll('input[name="show"]').forEach(r => r.addEventListener("change", () => { tbl.dataset.show = r.value; }));

  /* ------------ Errata list (the editor's ten) ------------ */
  const TEN = ["sg-gdp-manufacturing-qoq-2025-q1", "sg-gdp-manufacturing-yoy-2025-q3", "sg-employment-change-2026-q1", "sg-gdp-overall-qoq-2026-q1", "sg-gdp-overall-yoy-2026-q2",
    "sg-gdp-manufacturing-yoy-2025-q2", "sg-gdp-construction-qoq-2025-q3", "sg-gdp-construction-yoy-2026-q1", "sg-gdp-overall-yoy-2025-q4", "sg-unemployment-2026-q2"];
  document.getElementById("errata-list").innerHTML = TEN.map((s, i) => {
    const f = bySlug[s];
    let readAs;
    if (Math.abs(f.c - f.f) < 1e-9) {
      const mid = f.v.find(v => Math.abs(v[0] - f.f) > 1e-9);
      readAs = '<span class="num">' + RP.bare(f.f, f.u) + '</span> <i>became</i> <span class="num">' + RP.bare(mid[0], f.u) + '</span>, <i>then</i> <span class="num">' + RP.bare(f.c, f.u) + "</span> <i>again</i>";
    } else {
      readAs = '<i>for</i> <s class="num">' + RP.bare(f.f, f.u) + '</s> <i>read</i> <b class="num">' + RP.bare(f.c, f.u) + "</b>";
    }
    return '<li><a href="' + href(s) + '"><span class="er-no num">' + (i + 1) + '</span><span class="er-body"><span class="er-fig">' + RP.esc(RP.label(f)) + ", " + RP.quarter(f.p) + '</span><span class="er-read">' + readAs + '</span><span class="er-imp">' + RP.esc(RP.plain(f.imp)) + "</span></span></a></li>";
  }).join("");
})();
