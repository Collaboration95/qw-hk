/* Split-flap modules. No dependencies. window.Flap.make / .set / .instant */
(function () {
  var GLYPHS = "0123456789";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function half(cls, ch) {
    var h = document.createElement("span");
    h.className = "h " + cls;
    var i = document.createElement("i");
    i.textContent = ch === " " ? " " : ch;
    h.appendChild(i);
    return h;
  }
  function setHalf(h, ch) { h.firstChild.textContent = ch === " " ? " " : ch; }

  function module(ch) {
    var el = document.createElement("span");
    el.className = "fl";
    el.setAttribute("aria-hidden", "true");
    el.appendChild(half("t", ch));
    el.appendChild(half("b", ch));
    el._ch = ch; el._tok = 0;
    if (ch === " ") el.classList.add("sp0");
    return el;
  }

  function make(box, text) {
    box.textContent = "";
    box.classList.add("flaps");
    for (var k = 0; k < text.length; k++) box.appendChild(module(text[k]));
    label(box, text);
    return box;
  }

  function label(box, text) {
    var l = box.getAttribute("data-label");
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", (l ? l + ": " : "") + text.trim());
  }

  function ensure(box, len) {
    while (box.children.length < len) box.insertBefore(module(" "), box.firstChild);
    while (box.children.length > len) box.removeChild(box.firstChild);
  }

  function flipOnce(el, from, to, dur, tok) {
    return new Promise(function (res) {
      var t = el.children[0], b = el.children[1];
      var lt = half("t lf", from), lb = half("b lf", to);
      el.appendChild(lt); el.appendChild(lb);
      setHalf(t, to);
      lb.style.transform = "rotateX(90deg)";
      var a1 = lt.animate(
        [{ transform: "rotateX(0deg)", filter: "brightness(1)" }, { transform: "rotateX(-90deg)", filter: "brightness(.55)" }],
        { duration: dur / 2, easing: "cubic-bezier(.55,0,.9,.45)", fill: "forwards" }
      );
      a1.onfinish = function () {
        lt.remove();
        if (tok !== el._tok) { lb.remove(); return res(); }
        var a2 = lb.animate(
          [{ transform: "rotateX(90deg)", filter: "brightness(1.5)" }, { transform: "rotateX(-6deg)", offset: 0.82 }, { transform: "rotateX(0deg)", filter: "brightness(1)" }],
          { duration: dur / 2 + 30, easing: "cubic-bezier(.2,.6,.35,1)", fill: "forwards" }
        );
        a2.onfinish = function () { lb.remove(); if (tok === el._tok) setHalf(b, to); res(); };
      };
    });
  }

  function path(from, to, max) {
    var a = GLYPHS.indexOf(from), z = GLYPHS.indexOf(to);
    if (a < 0 || z < 0) return [to];
    var seq = [], n = (z - a + GLYPHS.length) % GLYPHS.length;
    for (var s = 1; s <= n; s++) seq.push(GLYPHS[(a + s) % GLYPHS.length]);
    if (seq.length <= max) return seq;
    var out = [];
    for (var q = 1; q < max; q++) out.push(seq[Math.floor((q * seq.length) / max) - 1]);
    out.push(to);
    return out;
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function setModule(el, to, delay, opts) {
    if (to === el._ch) return Promise.resolve();
    var tok = ++el._tok, from = el._ch;
    Array.prototype.slice.call(el.querySelectorAll(".lf")).forEach(function (n) { n.remove(); });
    setHalf(el.children[0], from); setHalf(el.children[1], from);
    el._ch = to;
    if (reduce || opts.instant) {
      setHalf(el.children[0], to); setHalf(el.children[1], to);
      el.classList.toggle("sp0", to === " ");
      return Promise.resolve();
    }
    el.classList.remove("sp0");
    var steps = path(from, to, opts.cycles || 4);
    var dur = opts.step || 150;
    var p = wait(delay);
    steps.forEach(function (g, idx) {
      p = p.then(function () {
        if (tok !== el._tok) return;
        var prev = idx === 0 ? from : steps[idx - 1];
        return flipOnce(el, prev, g, dur, tok);
      });
    });
    return p.then(function () { if (tok === el._tok) { setHalf(el.children[0], to); setHalf(el.children[1], to); el.classList.toggle("sp0", to === " "); } });
  }

  /* set(box, text, {delay, stagger, step, cycles, instant}) */
  function set(box, text, opts) {
    opts = opts || {};
    ensure(box, text.length);
    var mods = box.children, all = [];
    for (var k = 0; k < text.length; k++) {
      all.push(setModule(mods[k], text[k], (opts.delay || 0) + k * (opts.stagger == null ? 40 : opts.stagger), opts));
    }
    label(box, text);
    return Promise.all(all);
  }

  window.Flap = { make: make, set: set, reduce: reduce, pad: function (s, n) { s = String(s); while (s.length < n) s = " " + s; return s; } };
})();
