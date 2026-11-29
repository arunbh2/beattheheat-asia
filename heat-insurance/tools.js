// Common Shade: the heat insurance learning tools (/paying-when-heat-strikes/insurance/tools/). Every calculation is
// heat-insurance/insurance-core.js (window.HXINS), the same functions tools/check-heat-insurance.js tests and the MCP
// contracts describe. The weather and loss series are synthetic and labelled so; concept inputs stay in this browser.
(function () {
  "use strict";
  var C = window.HXINS; if (!C) return;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fmt = function (n) { return Number(n).toLocaleString("en-GB"); };

  // A fixed, invented 60-day season (1 April to 30 May of a fictional year): three hot spells, one missing day.
  var BASE = [37, 38, 38.5, 39, 40, 41.5, 42.5, 43, 42, 40.5, 39, 38, 39, 40, 41, 41.5, 42, 41, 40, 39.5, 38, 37.5, 38, 39, 40.5, 42, 43.5, 44, null, 43, 42.5, 41, 40, 39, 38.5, 38, 39, 40, 41, 42, 41.5, 40, 39, 38, 37.5, 38, 39.5, 41, 42.5, 42, 42.5, 43, 41, 40, 39, 38, 37, 38, 39, 40];
  var day = function (i) { var d = new Date(Date.UTC(2001, 3, 1 + i)); return d.toISOString().slice(0, 10); };
  var SERIES = BASE.map(function (v, i) { return { date: day(i), value: v }; });
  // Invented daily income losses: they rise with heat, but also fall on cooler days (indoor heat, hot nights, illness after a spell).
  var LOSS = BASE.map(function (v, i) { var l = v == null ? 120 : v >= 41 ? 150 + (v - 41) * 40 : (i % 9 === 4 || i % 13 === 6) ? 110 : 0; return { date: day(i), loss: Math.round(l) }; });
  var val = function (form, n) { var el = $('[name="' + n + '"]', form); return el ? el.value : ""; };
  var numv = function (form, n) { var v = parseFloat(val(form, n)); return isFinite(v) ? v : null; };

  function chart(el, res, p) {
    if (!el) return;
    var inEvent = {}; res.events.forEach(function (e) { SERIES.forEach(function (r) { if (r.date >= e.start && r.date <= e.end) inEvent[r.date] = 1; }); });
    var w = 600, h = 140, lo = 34, hi = 46, bw = w / SERIES.length, y = function (v) { return h - (v - lo) / (hi - lo) * h; };
    var bars = SERIES.map(function (r, i) {
      if (r.value == null) return '<rect x="' + (i * bw + 1) + '" y="' + (h - 6) + '" width="' + (bw - 2) + '" height="6" fill="none" stroke="var(--grey-500)"/>';
      return '<rect x="' + (i * bw + 1) + '" y="' + y(r.value) + '" width="' + (bw - 2) + '" height="' + (h - y(r.value)) + '" fill="' + (inEvent[r.date] ? "var(--ember)" : "var(--line-strong)") + '"/>';
    }).join("");
    el.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + (h + 4) + '" width="100%" role="presentation">' + bars + '<line x1="0" x2="' + w + '" y1="' + y(p.threshold) + '" y2="' + y(p.threshold) + '" stroke="var(--orange)" stroke-width="2"/></svg><p class="hx-legend"><span class="hx-k hx-k--pay"></span> days inside a paying event <span class="hx-k"></span> other days <span class="hx-k hx-k--line"></span> trigger</p>';
  }

  function trigger() {
    var f = $('[data-tool="trigger"]'); if (!f) return;
    var p = { threshold: numv(f, "threshold"), comparison: val(f, "comparison"), min_days: Math.round(numv(f, "min_days") || 0), payout_per_event: numv(f, "payout_per_event"), payout_per_extra_day: numv(f, "payout_per_extra_day") || 0, aggregate_cap: numv(f, "aggregate_cap"), missing: val(f, "missing"), currency: "units of a fictional currency", units: "°C" };
    if (p.aggregate_cap == null) delete p.aggregate_cap;
    var out = $('[data-out="trigger"]'), r = C.simulatePayouts(SERIES, p);
    if (!r.ok) { out.innerHTML = '<p>' + esc(r.error.message) + '</p>'; $('[data-chart="trigger"]').innerHTML = ""; return; }
    chart($('[data-chart="trigger"]'), r, p);
    out.innerHTML = '<p><b>' + r.events.length + (r.events.length === 1 ? " event" : " events") + ', paying ' + fmt(r.total) + ' ' + esc(r.currency) + ' in the season.</b> ' + r.missing_days + ' missing day in the series.</p>' +
      (r.events.length ? '<ul class="he-list">' + r.events.map(function (e) { return '<li>' + esc(e.start) + ' to ' + esc(e.end) + ': ' + e.days + ' days, peak ' + e.peak + ' °C, pays ' + fmt(e.payout) + (e.limited_by ? ' (' + esc(e.limited_by) + ')' : "") + '</li>'; }).join("") + '</ul>' : "<p>No run of days met the rule, so nothing pays, however hot the season felt.</p>") +
      '<details class="hx-list"><summary>Rules applied and limits</summary><ul class="he-list">' + r.assumptions.concat(r.limitations).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join("") + '</ul></details>';
  }

  function basis() {
    var f = $('[data-tool="basis"]'); if (!f) return;
    var p = { threshold: numv(f, "threshold"), comparison: ">=", min_days: Math.round(numv(f, "min_days") || 0), payout_per_event: 500, payout_per_extra_day: 100, missing: "break", currency: "fictional", units: "°C" };
    var out = $('[data-out="basis"]'), r = C.basisRisk(SERIES, LOSS, p);
    if (!r.ok) { out.innerHTML = '<p>' + esc(r.error.message) + '</p>'; return; }
    out.innerHTML = '<dl class="hx-roles"><div><dt>Days with an invented income loss</dt><dd>' + r.loss_days + '</dd></div><div><dt>Of those, days outside any paying event</dt><dd>' + r.loss_days_without_payout + '</dd></div><div><dt>Invented loss on those days</dt><dd>' + fmt(r.loss_outside_payout_windows) + ' of ' + fmt(r.total_loss) + '</dd></div><div><dt>Paying days with no invented loss</dt><dd>' + r.payout_days_without_loss + '</dd></div></dl>' +
      '<p>Lowering the trigger catches more loss days but pays on more days without loss; raising it does the opposite. No setting matches every loss: that gap is basis risk.</p><p class="sol-caveat">' + esc(r.limitations[1]) + '</p>';
  }

  function financing() {
    var el = $('[data-out="financing"]'); if (!el) return;
    var r = C.getFinancingOptions();
    el.innerHTML = '<table class="fo-table"><thead><tr><th scope="col">Route</th><th scope="col">Fits</th><th scope="col">Who carries the cost</th><th scope="col">Note</th></tr></thead><tbody>' + r.options.map(function (o) { return '<tr><th scope="row">' + esc(o.label) + '</th><td>' + esc(o.when) + '</td><td>' + esc(o.carries_risk) + '</td><td>' + esc(o.note) + '</td></tr>'; }).join("") + '</tbody></table>';
  }

  var PRODUCTS = null;
  function compare() {
    var box = $('[data-tool="compare"]'); if (!box) return;
    var picks = $('[data-picks]', box), out = $('[data-out="compare"]');
    (window.HXINSDATA || []).forEach(function (p, i) { var l = document.createElement("label"); l.className = "hx-pick"; l.innerHTML = '<input type="checkbox" value="' + esc(p.id) + '"' + (i < 2 ? " checked" : "") + '> ' + esc(p.name); picks.appendChild(l); });
    var draw = function () {
      var ids = $$("input:checked", picks).map(function (i) { return i.value; });
      if (!PRODUCTS) { out.innerHTML = "<p>Loading the records…</p>"; return; }
      var r = C.compare(PRODUCTS, ids);
      if (!r.ok) { out.innerHTML = "<p>Pick at least two products to compare.</p>"; return; }
      var names = r.products.map(function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0].name; });
      out.innerHTML = '<div class="fo-tablewrap" role="region" aria-label="Comparison" tabindex="0"><table class="fo-table"><thead><tr><th scope="col">Field</th>' + names.map(function (n) { return '<th scope="col">' + esc(n) + '</th>'; }).join("") + '</tr></thead><tbody>' + r.rows.map(function (row) { return '<tr><th scope="row">' + esc(row.field.replace(/^\w+\./, "").replace(/_/g, " ")) + '</th>' + row.values.map(function (v) { return '<td>' + esc(v) + '</td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table></div><p class="sol-caveat">' + esc(r.note) + '</p>';
    };
    picks.addEventListener("change", draw);
    out.innerHTML = "<p>Loading the records…</p>";
    fetch("/paying-when-heat-strikes/insurance/products.json").then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { PRODUCTS = d.products || []; if (!PRODUCTS.length) { out.innerHTML = "<p>No records in the file.</p>"; return; } draw(); })
      .catch(function () { out.innerHTML = '<p>The records could not load (no network?). They are also listed on <a href="/paying-when-heat-strikes/insurance/products/#compare">the products page</a>.</p>'; });
  }

  var KEY = "cs-hxins-concept";
  function concept() {
    var box = $('[data-tool="concept"]'); if (!box) return;
    var inputs = $$("input", box), out = $('[data-out="concept"]'), brief = null;
    try { var saved = JSON.parse(localStorage.getItem(KEY) || "{}"); inputs.forEach(function (i) { if (saved[i.name]) i.value = saved[i.name]; }); } catch (e) {}
    var read = function () { var c = {}; inputs.forEach(function (i) { var v = i.value.trim(); if (v) c[i.name] = v; }); return c; };
    var save = function () { try { localStorage.setItem(KEY, JSON.stringify(read())); } catch (e) {} };
    var asText = function (b) { return [b.title, ""].concat(b.sections.map(function (s) { return "## " + s.h + "\n" + s.items.map(function (i) { return "- " + i; }).join("\n"); }), ["## Term sheet outline\n" + Object.keys(b.term_sheet).map(function (k) { return "- " + k.replace(/_/g, " ") + ": " + b.term_sheet[k]; }).join("\n"), "## Design gaps\n" + b.gaps.map(function (g) { return "- " + g.label + ": " + g.status + " (" + g.reason + ")"; }).join("\n"), "## Decisions still required\n" + b.decisions_still_required.map(function (d) { return "- " + d; }).join("\n"), "## Limits\n" + b.limitations.map(function (d) { return "- " + d; }).join("\n")]).join("\n\n"); };
    var build = function () {
      var c = read(); brief = C.buildConceptBrief(c, (window.HXINSDATA || []).slice(0, 0));
      out.innerHTML = '<article class="hx-brief"><h3>' + esc(brief.title) + '</h3>' + brief.sections.map(function (s) { return '<h4>' + esc(s.h) + '</h4><ul class="he-list">' + s.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join("") + '</ul>'; }).join("") +
        '<h4>Design gaps</h4><dl class="hx-roles">' + brief.gaps.map(function (g) { return '<div><dt>' + esc(g.label) + '</dt><dd><b>' + esc(g.status) + '.</b> ' + esc(g.reason) + '</dd></div>'; }).join("") + '</dl>' +
        '<h4>Decisions still required</h4><ul class="he-list">' + brief.decisions_still_required.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join("") + '</ul><p class="sol-caveat">' + esc(brief.limitations.join(" ")) + '</p></article>';
    };
    inputs.forEach(function (i) { i.addEventListener("input", save); });
    $("[data-build]", box).addEventListener("click", build);
    $("[data-print]", box).addEventListener("click", function () { if (!brief) build(); window.print(); });
    $("[data-download]", box).addEventListener("click", function () {
      if (!brief) build();
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([asText(brief) + "\n"], { type: "text/plain" })); a.download = "heat-insurance-concept-brief.txt"; document.body.appendChild(a); a.click(); a.remove();
    });
    $("[data-clear]", box).addEventListener("click", function () { inputs.forEach(function (i) { i.value = ""; }); brief = null; out.innerHTML = ""; try { localStorage.removeItem(KEY); } catch (e) {} });
  }

  function wire(sel, fn) { var f = $(sel); if (!f) return; $$("input, select", f).forEach(function (i) { i.addEventListener("input", fn); i.addEventListener("change", fn); }); fn(); }
  wire('[data-tool="trigger"]', trigger); wire('[data-tool="basis"]', basis); financing(); compare(); concept();
})();
