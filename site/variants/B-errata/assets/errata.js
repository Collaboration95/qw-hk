/* Shared helpers for variant B "Errata". No dependencies. */
(function () {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const NAMES = {
    "sg-gdp-overall-yoy": ["GDP growth", "year on year"],
    "sg-gdp-overall-qoq": ["GDP growth", "quarter on quarter"],
    "sg-gdp-manufacturing-yoy": ["Manufacturing growth", "year on year"],
    "sg-gdp-manufacturing-qoq": ["Manufacturing growth", "quarter on quarter"],
    "sg-gdp-services-yoy": ["Services growth", "year on year"],
    "sg-gdp-services-qoq": ["Services growth", "quarter on quarter"],
    "sg-gdp-construction-yoy": ["Construction growth", "year on year"],
    "sg-gdp-construction-qoq": ["Construction growth", "quarter on quarter"],
    "sg-employment-change": ["Employment change", ""],
    "sg-unemployment": ["Unemployment rate", ""]
  };

  const RP = {
    MONTHS,
    NAMES,
    date(iso) { // "2025-10-14" -> "14 Oct 2025"
      const [y, m, d] = iso.split("-").map(Number);
      return d + " " + MONTHS[m - 1] + " " + y;
    },
    shortDate(iso) { const [y, m, d] = iso.split("-").map(Number); return d + " " + MONTHS[m - 1] + " ’" + String(y).slice(2); },
    quarter(p) { // "2025-Q3" -> "Q3 2025"
      const [y, q] = p.split("-"); return q + " " + y;
    },
    isPeople(u) { return u === "persons"; },
    val(v, unit, signed) {
      if (unit === "persons") {
        const s = Math.abs(Math.round(v)).toLocaleString("en-GB");
        return (v < 0 ? "−" : "") + s + " people";
      }
      const s = Math.abs(v).toFixed(1) + "%";
      if (v < 0) return "−" + s;
      return (signed && v > 0 ? "+" : "") + s;
    },
    bare(v, unit) { // value without the "people" word
      if (unit === "persons") return (v < 0 ? "−" : "") + Math.abs(Math.round(v)).toLocaleString("en-GB");
      return RP.val(v, unit);
    },
    delta(v, unit) {
      if (unit === "persons") return (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(Math.round(v)).toLocaleString("en-GB");
      return (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v).toFixed(1) + " pt";
    },
    name(f) { return (NAMES[f.ser] || [f.ind, ""]); },
    label(f) { const n = RP.name(f); return n[0] + (n[1] ? ", " + n[1] : ""); },
    /* Data text uses a few internal words; the visible copy does not. */
    plain(s) {
      return String(s)
        .replace(/first archived figure/g, "first published figure")
        .replace(/archived/g, "published")
        .replace(/at or above that cutoff/g, "now at or above that level")
        .replace(/below that cutoff/g, "now below that level")
        .replace(/cutoff/g, "line");
    },
    changes(vs) { let n = 0; for (let i = 1; i < vs.length; i++) if (Math.abs(vs[i][0] - vs[i - 1][0]) > 1e-9) n++; return n; },
    flipped(f) { return f.xs || f.xt; },
    strikeSVG() {
      return '<svg class="strike" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">' +
        '<path class="p1" pathLength="1" d="M1 6.2 C 18 4.6, 34 6.9, 52 5.3 S 84 4.4, 99 5.6"/>' +
        '<path class="p2" pathLength="1" d="M3 7.4 C 25 6.1, 47 7.6, 70 6.4 S 92 6.0, 98 6.6"/></svg>';
    },
    rel(s) { // "Advance GDP estimates — 2025-Q3" -> "Advance GDP estimates, Q3 2025"
      return String(s).replace(/\s+—\s+(\d{4})-Q(\d)/, ", Q$2 $1");
    },
    esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); },
    liveUrl(slug) { return "https://revisionpedia.geo.hashmeta.tech/revisions/" + slug + "/"; }
  };
  window.RP = RP;
})();
