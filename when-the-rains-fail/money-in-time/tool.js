// Can the money reach the right people in time? Nothing typed here is stored, sent or put in an address; it goes when the page does.
(function () {
  "use strict";
  var root = document.getElementById("mit"), V = window.CS_MITV, C = window.CS_MIT; if (!root || !V || !C) return;
  var T = JSON.parse(document.getElementById("mit-data").textContent), $ = function (s, r) { return (r || root).querySelector(s); }, all = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }, own = false;
  all(".wtr-js").forEach(function (n) { n.hidden = false; });
  function read(f) { var o = {}; Array.prototype.forEach.call(f.elements, function (e) { if (e.name) o[e.name] = e.value; }); return o; }
  function put(f, x) { Array.prototype.forEach.call(f.elements, function (e) { if (e.name) e.value = x[e.name] === undefined ? "" : x[e.name]; }); }
  function show(id, h) { var n = $(id), open = $("[data-mit-tab][open]", n); if (n.innerHTML !== h) n.innerHTML = h; if (open) $("[data-mit-tab]", n).open = true; }
  function mark(id, mine) { var n = $(id); n.textContent = mine ? T.UI.yours : T.UI.made; }
  function same(a, b) { return Object.keys(b).every(function (k) { return String(a[k]) === String(b[k]); }); }
  var ft = $("#mit-time"), fp = $("#mit-press"), fy = $("#mit-year"), C0 = { plan: "none", late: "0", milk: "1", crop: "1" };
  function choice() { var o = read(fy); return { plan: o.plan, late: +o.late, milk: +o.milk, crop: +o.crop }; }
  function time() { var x = read(ft); show("#mit-time-out", V.timing(T.TIME, T.UI, x)); mark("#mit-time-tag", !same(x, T.TIME.ex)); }
  function press() { var x = read(fp); show("#mit-press-out", V.pressure(T.PRESS, T.UI, x)); mark("#mit-press-tag", !same(x, T.PRESS.ex)); }
  function year() { var c = choice(); own = !same(read(fy), { late: "0", milk: "1", crop: "1" }); show("#mit-year-out", V.year(T.F, T.YEAR, c)); show("#mit-cmp", V.compare(T.F, T.YEAR, c)); mark("#mit-year-tag", own); }
  function reset() { put(ft, T.TIME.ex); put(fp, T.PRESS.ex); put(fy, C0); time(); press(); year(); }
  [[ft, time], [fp, press], [fy, year]].forEach(function (p) { p[0].addEventListener("input", p[1]); p[0].addEventListener("change", p[1]); p[0].addEventListener("submit", function (e) { e.preventDefault(); }); });
  $("#mit-early").addEventListener("click", function () { var early = ft.elements.moneyOn.value !== T.TIME.early; if (early) ft.elements.moneyOn.value = T.TIME.early; else put(ft, T.TIME.ex); this.textContent = early ? T.TIME.back : T.TIME.early1; time(); });
  $("#mit-reset").addEventListener("click", function () { reset(); $("#mit-early").textContent = T.TIME.early1; $("#mit-st").textContent = T.UI.cleared; });
  $("#mit-print").addEventListener("click", function () { window.print(); });
  $("#mit-csv").addEventListener("click", function () {
    var u = URL.createObjectURL(new Blob([C.csv(V.rows(T, choice(), own))], { type: "text/csv;charset=utf-8" })), a = document.createElement("a"); a.href = u; a.download = T.UI.file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); $("#mit-st").textContent = T.UI.csvNote;
  });
  // the table opens for paper and closes again; coming back to the page starts afresh
  var opened = []; window.addEventListener("beforeprint", function () { opened = all("details[data-mit-tab]:not([open])"); opened.forEach(function (d) { d.open = true; }); }); window.addEventListener("afterprint", function () { opened.forEach(function (d) { d.open = false; }); });
  window.addEventListener("pagehide", reset); window.addEventListener("pageshow", function (e) { if (e.persisted) reset(); }); reset();
})();
