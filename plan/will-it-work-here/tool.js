// Page script (docs/will-it-work-here.md). Answers stay in this open page: nothing is stored, sent or put in an address.
(function () {
  "use strict";
  var C = window.CS_WIW, $ = function (id) { return document.getElementById(id); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  if (!C || !$("wiw-data")) return;
  var D; try { D = JSON.parse($("wiw-data").textContent); } catch (e) { return; }
  var U = D.ui, W = D.note, A = {}, cur = D.options[0], skip = {}, tried = null, ex = false, st = $("wiw-st"), two = function (n) { return (n < 10 ? "0" : "") + n; };
  function el(t, s, c) { var e = document.createElement(t); if (s !== undefined && s !== null) e.textContent = s; if (c) e.className = c; return e; }
  function btn(t, f, c) { var b = el("button", t, c || "wtr-btn"); b.type = "button"; b.addEventListener("click", f); return b; }
  function today() { var n = new Date(); return n.getFullYear() + "-" + two(n.getMonth() + 1) + "-" + two(n.getDate()); }
  function ctx() { return { today: today(), second: $("wiw-2").checked, away: $("wiw-away").checked }; }
  function mine() { return A[cur.id] = A[cur.id] || {}; }
  function view() { return C.view(cur, mine(), ctx()); }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function opt(id) { return D.options.filter(function (o) { return o.id === id; })[0]; }
  all(".wtr-js").forEach(function (e) { e.hidden = false; });

  D.options.forEach(function (o) { o.checks.forEach(function (c) {
    var li = $(o.id + "-" + c.id); c.q = li.querySelector("h4").textContent; all("[data-t]", li).forEach(function (e) { c[e.getAttribute("data-t")] = e.textContent; });
    var box = li.querySelector("[data-ctl]"), s = el("select"), more = el("div", null, "wtr-ctl"), n = el("input"), d = el("input"), ln = el("label", U.note), ld = el("label", U.on), why = el("p", null, "wtr-src");
    C.STATES.forEach(function (k) { var x = el("option", U.st[k]); x.value = k; s.appendChild(x); });
    s.setAttribute("aria-label", c.q); s.autocomplete = n.autocomplete = d.autocomplete = "off"; n.type = "text"; n.maxLength = C.MAX; d.type = "date"; ln.appendChild(n); ld.appendChild(d); more.appendChild(ln); more.appendChild(ld);
    box.className = "wiw-ctl"; box.appendChild(s); box.appendChild(more); box.appendChild(why);
    function set() { var m = A[o.id] = A[o.id] || {}; if (s.value === "unknown") { n.value = ""; d.value = ""; delete m[c.id]; } else m[c.id] = { s: s.value, note: n.value, on: d.value }; tried = null; draw(); }
    s.addEventListener("change", function () { ex = false; st.textContent = ""; set(); }); n.addEventListener("change", set); d.addEventListener("change", set);
    c.ui = { li: li, s: s, n: n, d: d, more: more, why: why, ln: ln.firstChild };
  }); });

  function panel(v) {
    var box = $(cur.id).querySelector("[data-now]"), had = box.contains(document.activeElement); box.textContent = ""; box.setAttribute("data-s", v.state);
    box.appendChild(el("p", W.states[v.state].h, "wiw-h")); box.appendChild(el("p", W.states[v.state].p));
    if (v.lean) box.appendChild(el("p", W.lean.replace("{x}", cur.alts[v.lean] ? low(cur.alts[v.lean]) : low(cur.name)) + (v.lean === "less" ? " " + W.proof : ""), "wiw-lean")); else if (v.state === "other") box.appendChild(el("p", W.none, "wiw-lean"));
    if ((v.state === "hold" || v.state === "other") && v.next) { box.appendChild(el("p", v.next.c.q)).className = "wiw-q"; box.appendChild(el("p", v.next.why === "away" ? U.why.away : v.next.c.no)); }
    if (v.state === "split" && v.next) { box.appendChild(el("p", v.next.c.q)).className = "wiw-q"; if (v.next.note) box.appendChild(el("p", v.next.note)); }
    var rank = function (x) { return x === v.next ? 0 : x.c.gate ? 1 : x.c.core ? 2 : 3; }, open = v.open.slice().sort(function (a, b) { return rank(a) - rank(b); }), left = open.filter(function (x) { return !skip[cur.id + x.id]; }), q = left[0];
    if (q) {
      var g = el("p", null, "wtr-yn"); box.appendChild(el("p", W.nextH, "wiw-k")); box.appendChild(el("p", q.c.q, "wiw-q")); box.appendChild(el("p", W.needH + ": " + low(q.c.need) + " " + W.whoH + ": " + low(q.c.who) + ".", "wtr-src"));
      ["documented", "constraint", "disputed"].forEach(function (k) { g.appendChild(btn(U.st[k], function () { ex = false; st.textContent = ""; tried = null; mine()[q.id] = { s: k, note: "", on: "" }; draw(); }, "wtr-chip")); });
      g.appendChild(btn(U.st.unknown, function () { skip[cur.id + q.id] = 1; draw(); }, "wtr-chip")); box.appendChild(g);
    } else if (open.length) box.appendChild(btn("Go back to what isn’t known (" + open.length + ")", function () { open.forEach(function (x) { delete skip[cur.id + x.id]; }); draw(); }));
    if (had) { box.tabIndex = -1; box.focus({ preventScroll: true }); }
    if (v.state !== "start") box.appendChild(turn(v));
  }
  // "What could change this view?"
  function turn(v) {
    var d = el("details", null, "wtr-fold"), l = C.changes(cur, mine(), ctx()), ul = el("ul"); d.appendChild(el("summary", U.changeH)); d.open = !!tried;
    if (tried) d.appendChild(btn(U.undo + ": " + tried.q, function () { A[cur.id] = tried.was; tried = null; draw(); }));
    if (!l.length) d.appendChild(el("p", U.changeNone));
    l.forEach(function (x) { var li = el("li"); li.appendChild(el("b", x.c.q)); li.appendChild(document.createTextNode(" " + U.changeTo[x.to] + ": " + low(W.states[x.state].h) + (x.lean && x.lean !== v.lean ? ". " + W.lean.replace("{x}", low(cur.alts[x.lean] || cur.name)) : ".") + " "));
      var b = btn(U.changeGo, function () { var was = mine(), a = {}; Object.keys(was).forEach(function (k) { a[k] = was[k]; }); a[x.id] = { s: x.to, note: "", on: "" }; tried = { was: tried ? tried.was : was, q: x.c.q }; A[cur.id] = a; draw(); }, "wtr-chip"); b.appendChild(el("span", ": " + x.c.q + " " + U.changeTo[x.to], "visually-hidden")); li.appendChild(b); ul.appendChild(li); });
    if (l.length) d.appendChild(ul); return d;
  }
  function note(v) {
    var n = $("wiw-note"), b = $("wiw-note-b"), ul = null; n.hidden = v.state === "start"; b.textContent = "";
    C.plain(cur, v, W, ctx()).split("\n").forEach(function (t) { if (!t) { ul = null; return; } if (t.slice(0, 2) === "- ") { if (!ul) { ul = el("ul"); b.appendChild(ul); } ul.appendChild(el("li", t.slice(2))); } else { ul = null; b.appendChild(el("p", t)); } });
  }
  function draw() {
    var v = view(), x = ctx();
    D.options.forEach(function (o) { $(o.id).hidden = o !== cur; });
    all("#wiw-tool [data-o]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-o") === cur.id)); });
    cur.checks.forEach(function (c) { c.ui.li.hidden = !!c.second && !x.second; var a = mine()[c.id] || { s: "unknown" }, r = C.read(c, a, x.today, x.away); c.ui.s.value = a.s; c.ui.more.hidden = a.s === "unknown"; if (document.activeElement !== c.ui.n) c.ui.n.value = a.note || ""; if (document.activeElement !== c.ui.d) c.ui.d.value = a.on || ""; c.ui.ln.nodeValue = a.s === "na" ? U.naNote : U.note; c.ui.why.textContent = r.why ? U.why[r.why] : ""; c.ui.li.setAttribute("data-s", r.s); });
    panel(v); note(v); $("wiw-copy-st").textContent = "";
  }
  function pick(id, go) { var o = opt(id); if (!o) return; if (o !== cur) { cur = o; tried = null; st.textContent = ""; } draw(); if (go) $(id).scrollIntoView(); }
  function clear() { A = {}; skip = {}; tried = null; ex = false; st.textContent = ""; $("wiw-2").checked = $("wiw-away").checked = false; draw(); }
  function dirty() { return !ex && (Object.keys(A).some(function (k) { return Object.keys(A[k]).length; }) || (led && all("input", led).some(function (i) { return i.name !== "unit" && i.value; }))); }
  $("wiw-tool").addEventListener("click", function (e) { var b = e.target.closest("[data-o]"); if (b) pick(b.getAttribute("data-o")); });
  ["wiw-2", "wiw-away"].forEach(function (i) { $(i).addEventListener("change", draw); });
  $("wiw-clear").addEventListener("click", clear);
  $("wiw-ex").addEventListener("click", function () { if (dirty() && !window.confirm("This replaces your answers for " + low(cur.name) + ". Go on?")) return; var a = {}; Object.keys(cur.ex).forEach(function (k) { a[k] = cur.ex[k]; }); A[cur.id] = a; tried = null; ex = !Object.keys(A).some(function (k) { return k !== cur.id && Object.keys(A[k]).length; }); st.textContent = U.exOn; draw(); });
  $("wiw-print").addEventListener("click", function () { $("wiw").classList.add("wiw-print"); window.print(); });
  window.addEventListener("afterprint", function () { $("wiw").classList.remove("wiw-print"); });
  $("wiw-copy").addEventListener("click", function () { var s = $("wiw-copy-st"), no = function () { s.textContent = U.copyNo; }; try { navigator.clipboard.writeText(C.plain(cur, view(), W, ctx())).then(function () { s.textContent = U.copied; }, no); } catch (e) { no(); } });

  var led = $("wiw-led"), ls = $("wiw-led-st"), L = D.led;
  function count() {
    var x = {}, any = false; all("input", led).forEach(function (i) { x[i.name] = i.value; if (i.value && i.name !== "unit") any = true; });
    var r = C.ledger(x), u = C.clean(x.unit).slice(0, 20), f = function (t, n) { return t.replace("{n}", n).replace("{u}", function () { return u; }); };
    ls.textContent = !any ? "" : r.why ? L[r.why] : f(L.left, r.closing) + (r.short === null ? "" : " " + (r.short ? f(L.short, r.short) : L.enough));
  }
  led.addEventListener("submit", function (e) { e.preventDefault(); }); led.addEventListener("input", count);

  var off = {}, none = $("wiw-none");
  function reread() {
    var r = C.reread(D.village, off); r.reads.forEach(function (x) { var li = document.querySelector('[data-read="' + x.id + '"]'), b = li.querySelector("button"); li.classList.toggle("wtr-off", !x.on); li.querySelector("[data-ask]").hidden = x.on; b.setAttribute("aria-pressed", String(!x.on)); b.firstChild.nodeValue = x.on ? U.off : U.back; });
    all("[data-then]").forEach(function (li) { li.hidden = r.then.indexOf(li.getAttribute("data-then")) < 0; }); none.hidden = r.then.length > 0;
  }
  all("[data-read] button").forEach(function (b) { b.addEventListener("click", function () { var id = b.closest("[data-read]").getAttribute("data-read"); if (off[id]) delete off[id]; else off[id] = 1; reread(); }); });

  // an address opens the plan it sits in; coming back starts afresh; leaving with answers asks first
  function hash() { var t = $(location.hash.slice(1)), w = t && t.closest(".wiw-opt"), d = t; if (!w) return; pick(w.id); while ((d = d.parentElement)) if (d.tagName === "DETAILS") d.open = true; t.scrollIntoView(); }
  window.addEventListener("hashchange", hash);
  window.addEventListener("pageshow", function (e) { if (e.persisted) { clear(); led.reset(); count(); off = {}; reread(); } });
  window.addEventListener("beforeunload", function (e) { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });
  led.reset(); clear(); reread(); hash();
})();
