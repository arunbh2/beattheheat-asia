/* Common Shade: the Heat Finance Lab, the workspace (/fund/heat-finance-lab/workspace/; tools/build-heat-finance-lab.js).
   One project document (CS_C2C format), edited in place: inputs, scenarios and line items; results, ledgers and the
   "What changes?" panel; stress; capital; people and unpaid time; the committee rehearsal (CS_C2C_REVIEW); an optional
   AI prompt builder with a verification register; the memo and the decision record; files and import. Every figure is
   computed by CS_C2C from the document, never typed. Nothing is saved until the reader agrees, and then only in this
   browser (KEY); nothing is sent. The file builders (c2c-export.js, c2c-docs.js) and the words behind the files
   (downloads/words.json) load only when a reader asks for a file; a case's words (workspace/case-<id>.json) and the case
   documents (c2c-cases.js) load when a case is opened, and the committee and AI material (workspace/review.json with
   c2c-review.js) when one of those tabs is opened, so a reader downloads only what the part they use needs. */
(function () {
  "use strict";
  var D = window.C2C_DEF, C = window.CS_C2C, K = window.CS_C2C_CASES || null, R = window.CS_C2C_REVIEW || null;
  var app = document.getElementById("c2c-app"); if (!app || !D || !C) return;
  D.cases = D.cases || {};
  var B = D.base, L = D.labels;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var F = function (x, o) { return C.fmt(x, o); };
  var $ = function (s, el) { return (el || app).querySelector(s); }, $$ = function (s, el) { return Array.prototype.slice.call((el || app).querySelectorAll(s)); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var today = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var uid = function (p) { return p + "-" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); };
  // the same fingerprint the file builder uses to say a narrative is older than its inputs
  function stamp(doc) { var s = JSON.stringify((doc.inputs || []).map(function (i) { return [i.id, i.value]; })), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }

  // ---------- storage: nothing until the reader agrees ----------
  var store = { consent: false, projects: {}, current: null, edited: {} }, canStore = true;
  try { var raw = localStorage.getItem(C.KEY); if (raw) { var p = JSON.parse(raw); if (p && p.consent) { store.consent = true; store.current = typeof p.current === "string" ? p.current : null; store.edited = p.edited && typeof p.edited === "object" ? p.edited : {}; Object.keys(p.projects || {}).forEach(function (k) { var c = C.cleanDoc(p.projects[k]); if (c.ok) store.projects[c.doc.id] = c.doc; }); } } } catch (e) { canStore = false; }
  function save() {
    if (!store.consent) return;
    try { store.projects[S.doc.id] = S.doc; store.current = S.doc.id; store.edited[S.doc.id] = S.edited; localStorage.setItem(C.KEY, JSON.stringify({ consent: true, current: store.current, projects: store.projects, edited: store.edited })); }
    catch (e) { canStore = false; say(L.storage.blocked); }
  }

  // ---------- the open project ----------
  var S = { doc: null, scen: "base", edited: {}, tab: "model", before: null, what: null, persp: null, aiDraft: null, pending: null };
  var qs = new URLSearchParams(location.search), want = qs.get("case");
  function caseDoc(id) { var d = K.get(id); d.mode = "fixture"; return d; }
  function blankDoc() { return { format: C.FORMAT, version: C.SCHEMA, id: uid("own"), mode: "own", title: "My project", caseId: null, currency: "", priceDate: "", entity: "project", decision: "", boundary: "", inputs: [{ id: "horizon", label: "Horizon", unit: "years", value: null }, { id: "rate", label: "Discount rate (real, as a decimal)", unit: "per year", value: null }], items: [], scenarios: [{ id: "base", label: "Base", overrides: {} }], actors: [], risks: [], indicators: [], ai: [], challenges: [], sources: [], uses: [], schedule: [], time: [], memo: {}, revisions: [], appendix: [] }; }
  function open(doc, edited) { var c = C.cleanDoc(doc); S.doc = c.ok ? c.doc : doc; S.edited = edited || {}; S.scen = (S.doc.scenarios[0] || { id: "base" }).id; S.before = null; S.what = null; S.persp = null; }
  var isCase = function (id) { return !!id && D.order.indexOf(id) >= 0; };
  var cur0 = store.current && store.projects[store.current] ? store.projects[store.current] : null;
  // which project opens first, and so which case (if any) has to load before the workspace can show it
  var first = qs.get("resume") && cur0 ? { doc: cur0, edited: store.edited[store.current] }
    : isCase(want) ? { id: want } : want === "blank" ? { blank: true } : cur0 ? { doc: cur0, edited: store.edited[store.current] } : { id: "market" };
  function start() {
    if (first.doc) open(first.doc, first.edited);
    else if (first.blank) open(blankDoc());
    else { var saved = store.projects[first.id]; open(saved || caseDoc(first.id), saved ? store.edited[first.id] : {}); }
  }
  var CASE = function () { return S.doc.caseId && D.cases[S.doc.caseId] ? D.cases[S.doc.caseId] : null; };

  // ---------- results helpers ----------
  function results(overrides) {
    if (!overrides) return C.results(S.doc, S.scen);
    var d = clone(S.doc), sc = (d.scenarios.filter(function (s) { return s.id === S.scen; })[0] || { overrides: {} });
    d.scenarios = [{ id: "__x", overrides: Object.assign({}, sc.overrides, overrides) }]; return C.results(d, "__x");
  }
  var hasBudget = function () { return S.doc.items.some(function (i) { return i.kind === "budget"; }); };
  function head(r) {
    if (!r.ok) return { ok: false, reason: r.reason };
    var g = r.gap.slice(1).filter(function (x) { return x !== null; }), d = r.dscr && r.dscr.ok && r.dscr.min ? r.dscr.min.value : null;
    return { ok: true, npv: r.npv.ok ? r.npv.value : null, npvWhy: r.npv.ok ? "" : r.npv.reason, gap: hasBudget() && g.length ? Math.max.apply(null, g) : null, dscr: d, irr: r.irr.ok ? r.irr.value : null, irrWhy: r.irr.ok ? "" : (r.irr.state === "ambiguous" ? "More than one rate" : r.irr.reason), payback: r.payback.ok ? r.payback.value : null, cpu: r.costPerUnit && r.costPerUnit.ok ? r.costPerUnit.value : null };
  }
  var inputById = function (id) { return S.doc.inputs.filter(function (i) { return i.id === id; })[0]; };
  var ctx = function () { var c = CASE(); return { has: function (k) { return !!((S.doc.memo || {})[k] || (c && ({ baseline: 1, users: 1 })[k])); }, caseIndicator: !!(c && c.indicator) }; };

  // ---------- shell ----------
  var TABS = [["model", "Model"], ["stress", "Stress"], ["capital", "Capital"], ["people", "People and time"], ["committee", "Committee"], ["ai", "AI register"], ["memo", "Memo and decision"], ["files", "Files"]];
  function shell() {
    var opts = D.order.map(function (id) { return '<option value="' + id + '"' + (S.doc.caseId === id ? " selected" : "") + ">" + esc(D.titles[id]) + "</option>"; }).join("");
    var own = Object.keys(store.projects).filter(function (k) { return store.projects[k].mode === "own"; }).map(function (k) { return '<option value="p:' + esc(k) + '"' + (S.doc.id === k ? " selected" : "") + ">" + esc(store.projects[k].title || k) + "</option>"; }).join("");
    if (S.doc.mode === "own" && !store.projects[S.doc.id]) own += '<option value="p:' + esc(S.doc.id) + '" selected>' + esc(S.doc.title || "My project") + " (not kept)</option>";
    app.innerHTML =
      (store.consent ? "" : '<div class="c2c-consent" id="c2c-consent"><p><strong>' + esc(L.storage.ask) + "</strong> " + esc(L.storage.explain) + '</p><p class="c2c-row"><button type="button" class="c2c-btn" data-act="keep">' + esc(L.storage.yes) + '</button> <button type="button" class="c2c-btn" data-act="nokeep">' + esc(L.storage.no) + "</button></p></div>") +
      '<div class="c2c-bar"><label>Project <select id="c2c-proj"><optgroup label="Illustrative cases">' + opts + '</optgroup><optgroup label="Your projects">' + own + '<option value="new">Start a clean project</option></optgroup></select></label>' +
      '<label>Scenario <select id="c2c-scen">' + S.doc.scenarios.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === S.scen ? " selected" : "") + ">" + esc(s.label || s.id) + "</option>"; }).join("") + "</select></label>" +
      '<span class="c2c-tag' + (S.doc.mode === "own" ? "" : " c2c-tag--fic") + '">' + esc(L.modes[S.doc.mode] || S.doc.mode) + '</span><span class="c2c-tag c2c-tag--state" id="c2c-state"></span></div>' +
      '<p class="c2c-status" id="c2c-status" role="status">' + esc(store.consent ? L.storage.saved : L.storage.unsaved) + "</p>" +
      '<div class="c2c-tabs" role="tablist" aria-label="Workspace">' + TABS.map(function (t) { return '<button type="button" role="tab" id="t-' + t[0] + '" aria-controls="p-' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '"' + (S.tab === t[0] ? "" : ' tabindex="-1"') + ">" + t[1] + "</button>"; }).join("") + "</div>" +
      '<div class="c2c-layout"><div>' + TABS.map(function (t) { return '<section class="c2c-panel" role="tabpanel" id="p-' + t[0] + '" aria-labelledby="t-' + t[0] + '"' + (S.tab === t[0] ? "" : " hidden") + "></section>"; }).join("") + '</div><aside class="c2c-side" aria-label="What changes?"><div class="c2c-what" id="c2c-what" aria-live="polite"></div></aside></div>';
    app.removeAttribute("aria-busy");
    render();
  }
  function say(t) { var s = $("#c2c-status"); if (s) s.textContent = t; }
  var NEEDS_REVIEW = { committee: 1, ai: 1, memo: 1 };
  function render() {
    var p = $("#p-" + S.tab); if (!p) return;
    if (NEEDS_REVIEW[S.tab] && !(R && D.perspectives && PANELS.committee)) {
      p.innerHTML = '<p class="c2c-hint">Loading this part…</p>';
      needReview().then(render, function () { p.innerHTML = '<p class="c2c-na">This part could not load. Check the connection and open the tab again; your work is still here.</p>'; });
      whatPanel(); stateTag(); return;
    }
    p.innerHTML = PANELS[S.tab](); after[S.tab] && after[S.tab](p); whatPanel(); stateTag();
  }
  function stateTag() {
    var m = S.doc.memo || {}, st = m.state === "reviewed" && m.reviewer_role && m.review_date ? "reviewed" : m.state === "checked" && m.stamp === stamp(S.doc) ? "checked" : "draft";
    var el = $("#c2c-state"); if (el) el.textContent = L.states[st] + (m.state && st === "draft" && m.stamp && m.stamp !== stamp(S.doc) ? " (inputs changed since the check)" : "");
  }
  function changed(note) { S.doc.memo = S.doc.memo || {}; save(); render(); if (note) say(note); }

  // ---------- the "What changes?" panel ----------
  var EVID = [[/at t0|capital/i, "A quote, a schedule of rates or a tender, with its price year, place and scope."], [/a year/i, "A budget line, an operating record or a contract, with the year it covers."], [/share/i, "A season's records: bookings, collections or attendance, by month."], [/per/i, "A published tariff, rate card or contract term, with its date."], [/years/i, "The asset's expected life from a manufacturer or a maintenance record."], [/switch/i, "A written decision or agreement that says whether this cost or income exists."]];
  function evidenceFor(i) { if (i.source) return i.source; for (var k = 0; k < EVID.length; k++) if (EVID[k][0].test(i.unit || "")) return EVID[k][1]; return "An original record with its date and who holds it."; }
  function whatPanel() {
    var el = $("#c2c-what"); if (!el) return;
    var r = head(results()), c = CASE();
    if (!S.what) {
      el.innerHTML = '<h2>What changes?</h2><p class="c2c-hint">Change any input and this panel says what moved, what it means, which assumption is at risk, the evidence that would settle it and how to go back.</p>' +
        (r.ok ? "<dl><dt>Now</dt><dd>" + summary(r) + "</dd></dl>" : '<p class="c2c-na">' + esc(r.reason) + "</p>") + (c ? '<p class="c2c-hint">' + esc(L.fictional) + "</p>" : "");
      return;
    }
    var w = S.what, i = inputById(w.id) || { label: w.id, unit: "" }, b = w.before, a = r;
    var lines = [];
    if (b.ok && a.ok) {
      if (b.npv !== a.npv) lines.push("Net present value " + (b.npv === null ? "not available" : F(b.npv)) + " → " + (a.npv === null ? "not available" : F(a.npv)));
      if (b.gap !== a.gap) lines.push("Largest annual gap " + (b.gap === null ? "–" : F(Math.max(0, b.gap))) + " → " + (a.gap === null ? "–" : F(Math.max(0, a.gap))));
      if (b.dscr !== a.dscr) lines.push("Lowest cover ratio " + (b.dscr === null ? "–" : b.dscr.toFixed(2)) + " → " + (a.dscr === null ? "–" : a.dscr.toFixed(2)));
    }
    var cons = !a.ok ? a.reason : a.gap !== null && b.gap !== null && a.gap > Math.max(0, b.gap) ? "The running cost the budget does not cover grows. Someone has to find " + F(a.gap - Math.max(0, b.gap)) + " more a year, or the design changes." :
      a.dscr !== null && a.dscr < 1 && (b.dscr === null || b.dscr >= 1) ? "Operations no longer meet the loan payments in at least one year." :
      a.npv !== null && b.npv !== null && a.npv < b.npv ? "The project costs its owner more over the horizon." : a.npv !== null && b.npv !== null && a.npv > b.npv ? "The project costs its owner less over the horizon. Check that the change is something someone has agreed to." : "No headline result moved.";
    el.innerHTML = "<h2>What changes?</h2><dl><dt>Number</dt><dd>" + (lines.length ? lines.map(esc).join("<br>") : "No headline figure moved.") + "</dd><dt>Consequence</dt><dd>" + esc(cons) +
      "</dd><dt>Assumption at risk</dt><dd>" + esc(i.label) + " (" + esc(i.unit) + "), " + esc(C.fmt(w.from)) + " → " + esc(C.fmt(w.to)) + ". Status: " + esc(C.STATUS[i.status] || "Saved draft") + ".</dd><dt>Evidence needed</dt><dd>" + esc(evidenceFor(i)) +
      '</dd><dt>Action to revise</dt><dd><button type="button" class="c2c-btn" data-act="undo">Return to ' + esc(C.fmt(w.from)) + '</button> <button type="button" class="c2c-btn" data-act="record">Record this change</button></dd></dl>';
  }
  function summary(r) {
    return [r.npv === null ? "Net present value: " + esc(r.npvWhy) : "Net present value " + F(r.npv), r.gap === null ? null : r.gap > 0 ? "annual gap up to " + F(r.gap) : "no annual gap", r.dscr === null ? null : "lowest cover " + r.dscr.toFixed(2)].filter(Boolean).join("; ") + ".";
  }

  // ---------- panels ----------
  var after = {};
  function kpis(r) {
    if (!r.ok) return '<p class="c2c-na">' + esc(r.reason) + "</p>";
    var k = function (lab, val, note, warn) { return '<div class="c2c-kpi' + (warn ? " c2c-kpi--warn" : "") + '"><span>' + lab + "</span><b>" + val + "</b>" + (note ? "<small>" + note + "</small>" : "") + "</div>"; };
    var rate = C.inputMap(S.doc).rate;
    return '<div class="c2c-kpis">' + k("Net present value", r.npv === null ? '<span class="c2c-na">–</span>' : F(r.npv), r.npv === null ? esc(r.npvWhy) : "at " + (rate * 100).toFixed(1) + "%, " + esc(S.doc.currency), false) +
      (r.gap === null ? "" : k("Largest annual gap", r.gap > 0 ? F(r.gap) : "None", "running cost less the budget line", r.gap > 0)) +
      (r.dscr === null ? "" : k("Lowest cover ratio", r.dscr.toFixed(2), "cash available ÷ debt service", r.dscr < 1)) +
      k("Internal rate of return", r.irr === null ? '<span class="c2c-na">–</span>' : (r.irr * 100).toFixed(2) + "%", r.irr === null ? esc(r.irrWhy) : "", false) +
      (r.cpu === null ? "" : k("Cost per unit of service", F(r.cpu, { dp: 2 }), "present cost per discounted unit", false)) + "</div>";
  }
  function flowTable(r) {
    if (!r.ok) return "";
    var T = r.ev.T, th = "<th scope=\"col\">Line item</th><th scope=\"col\">Ledger</th>"; for (var t = 0; t <= T; t++) th += '<th scope="col">Year ' + t + "</th>";
    var rows = r.ev.rows.map(function (x) { return '<tr><th scope="row">' + esc(x.label) + " <small>(" + esc(x.kind) + ")</small></th><td>" + esc(x.ledger) + "</td>" + x.values.map(function (v) { return "<td>" + (v === null ? '<span class="c2c-na">blank</span>' : F(v)) + "</td>"; }).join("") + "</tr>"; }).join("");
    var gapRow = hasBudget() ? '<tr><th scope="row">Annual gap (running cost less budget)</th><td></td>' + r.gap.map(function (g) { return "<td>" + (g === null ? "" : F(g)) + "</td>"; }).join("") + "</tr>" : "";
    return '<div class="br-tablewrap" role="region" aria-label="Cash flows by line item" tabindex="0"><table class="br-table"><caption>Cash flows by line item (' + esc(S.doc.currency) + ")</caption><thead><tr>" + th + "</tr></thead><tbody>" + rows + gapRow + "</tbody></table></div>";
  }
  function ledgers(r) {
    if (!r.ok) return "";
    var ids = []; r.ev.rows.forEach(function (x) { if (x.ledger && ids.indexOf(x.ledger) < 0) ids.push(x.ledger); });
    var line = function (lab, arr) { return '<tr><th scope="row">' + esc(lab) + "</th>" + arr.map(function (v) { return "<td>" + (v === null ? '<span class="c2c-na">blank</span>' : F(v)) + "</td>"; }).join("") + "</tr>"; };
    var th = '<th scope="col">Ledger</th>'; for (var t = 0; t <= r.ev.T; t++) th += '<th scope="col">Year ' + t + "</th>";
    var co = r.consolidated;
    return "<h3>Who carries each flow</h3><p class=\"c2c-hint\">Each actor's own cash, before financing. In the consolidated view a fee one actor pays and another receives cancels: it moves money, it does not create it. Budget lines and outcomes are shown apart.</p>" +
      '<div class="br-tablewrap" role="region" aria-label="Ledgers" tabindex="0"><table class="br-table"><caption>Ledgers</caption><thead><tr>' + th + "</tr></thead><tbody>" + ids.map(function (id) { return line(id, C.ledgerFlows(r.ev, id)); }).join("") + line("Consolidated (transfers cancel)", co.flows) + "</tbody></table></div>" +
      (co.unpaired.length ? '<p class="c2c-na">Transfers that do not net to zero: ' + esc(co.unpaired.join(", ")) + ".</p>" : "");
  }
  function bars(r) {
    if (!r.ok || !hasBudget()) return "";
    var g = r.gap.slice(1), mx = Math.max.apply(null, g.map(function (x) { return Math.abs(x || 0); }).concat([1]));
    return '<div class="c2c-bars" aria-hidden="true">' + g.map(function (x, i) { return "<div><span>Year " + (i + 1) + '</span><i class="' + (x > 0 ? "neg" : "") + '" style="width:' + Math.round(Math.abs(x || 0) / mx * 100) + '%"></i><span>' + (x === null ? "blank" : x > 0 ? F(x) + " short" : "covered") + "</span></div>"; }).join("") + "</div>";
  }
  var PANELS = {
    model: function () {
      var c = CASE(), r = results(), h = head(r), sc = S.doc.scenarios.filter(function (s) { return s.id === S.scen; })[0] || { overrides: {} };
      var choice = c ? "<h2>" + esc(c.choice.question) + "</h2>" + c.choice.options.map(function (o) { return '<p class="c2c-opt"><input type="radio" name="c2c-choice" id="ch-' + o.id + '" value="' + o.id + '"' + ((S.doc.memo || {}).first_choice === o.id ? " checked" : "") + '> <label for="ch-' + o.id + '">' + esc(o.label) + "</label></p>"; }).join("") +
        ((S.doc.memo || {}).first_choice ? (function () { var o = c.choice.options.filter(function (x) { return x.id === S.doc.memo.first_choice; })[0]; return o ? '<div class="c2c-out"><p>' + esc(o.consequence) + '</p><p class="c2c-q">' + esc(o.question) + "</p></div>" : ""; })() : "") : "";
      var ins = '<div class="c2c-inputs">' + S.doc.inputs.map(function (i) {
        var v = Object.prototype.hasOwnProperty.call(sc.overrides, i.id) ? sc.overrides[i.id] : i.value, over = Object.prototype.hasOwnProperty.call(sc.overrides, i.id);
        return '<label>' + esc(i.label || i.id) + ' <small>' + esc(i.unit) + (over ? " · set by this scenario" : "") + (i.fictional ? " · invented" : "") + '</small><input type="text" inputmode="decimal" data-in="' + esc(i.id) + '" value="' + (v === null || v === undefined ? "" : esc(v)) + '"' + (S.edited[i.id] ? ' class="is-changed"' : "") + ' autocomplete="off"></label>';
      }).join("") + "</div>";
      var own = S.doc.mode === "own" ? ownEditor() : "";
      return (c ? '<p class="c2c-hint">' + esc(c.short) + " · " + esc(c.sector) + ' · <a href="' + B + "cases/" + esc(S.doc.caseId) + '/">Read the full case</a></p>' : '<p class="c2c-hint">Your own project. Nothing here is filled in for you: a blank stays blank and is never read as zero.</p>') +
        choice + "<h2>Results</h2>" + kpis(h) + bars(r) + (c && c.reveal ? '<div class="cs-note cs-note--watch"><p class="cs-note__label">' + esc(c.reveal.at) + "</p><p>" + esc(c.reveal.text) + "</p></div>" : "") +
        "<h2>Inputs</h2><p class=\"c2c-hint\">Leave a box empty if you do not know the figure. Changes apply to the scenario shown.</p>" + ins + own + flowTable(r) + ledgers(r);
    },
    stress: function () {
      var c = CASE(), sh = c ? (c.shocks || []) : [], base = head(results());
      var row = function (lab, h) { return '<tr><th scope="row">' + esc(lab) + "</th><td>" + (h.ok && h.npv !== null ? F(h.npv) : "–") + "</td>" + (hasBudget() ? "<td>" + (h.ok && h.gap !== null ? F(Math.max(0, h.gap)) : "–") + "</td>" : "") + (S.doc.debt ? "<td>" + (h.ok && h.dscr !== null ? h.dscr.toFixed(2) : "–") + "</td>" : "") + "</tr>"; };
      var shocks = sh.filter(function (s) { return s.overrides; }).map(function (s) { return row(s.label, head(results(s.overrides))); }).join("") + (c && c.compound ? row(c.compound.label + " (combined)", head(results(c.compound.overrides))) : "");
      var cols = "<th scope=\"col\">Net present value</th>" + (hasBudget() ? "<th scope=\"col\">Largest gap</th>" : "") + (S.doc.debt ? "<th scope=\"col\">Lowest cover</th>" : "");
      var rv = c && c.reverse ? reverseHtml(c.reverse) : "";
      var ids = S.doc.inputs.filter(function (i) { return i.value && !/switch|years/.test(i.unit) && ["horizon", "rate", "months"].indexOf(i.id) < 0; }).map(function (i) { return i.id; });
      var metric = S.doc.debt ? "mindscr" : hasBudget() ? "gap" : "npv", rk = ids.length ? C.ranked(S.doc, (S.doc.scenarios.filter(function (s) { return s.id === S.scen; })[0] || {}).overrides, ids, 0.8, 1.2, metric).slice(0, 6) : [];
      var opt = S.doc.inputs.map(function (i) { return '<option value="' + esc(i.id) + '">' + esc(i.label || i.id) + "</option>"; }).join("");
      return "<h2>Shocks</h2><p class=\"c2c-hint\">A stress test shows what happens if an assumption is wrong. It is not a forecast. Base: " + (base.ok ? summary(base) : esc(base.reason)) + "</p>" +
        (shocks ? '<div class="br-tablewrap" role="region" aria-label="Shocks" tabindex="0"><table class="br-table"><caption>One at a time, then combined</caption><thead><tr><th scope="col">Shock</th>' + cols + "</tr></thead><tbody>" + shocks + "</tbody></table></div>" : '<p class="c2c-hint">Add scenarios to your project to test shocks.</p>') +
        "<h2>What moves the result most</h2><p class=\"c2c-hint\">Each input 20% lower and 20% higher; " + (metric === "mindscr" ? "the swing in the lowest cover ratio" : metric === "gap" ? "the swing in the year-one gap" : "the swing in net present value") + ".</p><ol>" + rk.map(function (x) { var i = inputById(x.id); return "<li>" + esc(i ? i.label : x.id) + ": " + (x.swing === null ? "not available" : metric === "mindscr" ? x.swing.toFixed(2) : F(x.swing)) + "</li>"; }).join("") + "</ol>" +
        "<h2>Reverse stress</h2>" + rv + '<p class="c2c-row"><label class="c2c-field">Input <select id="rv-in">' + opt + '</select></label><label class="c2c-field">From <input id="rv-lo" inputmode="decimal"></label><label class="c2c-field">To <input id="rv-hi" inputmode="decimal"></label><label class="c2c-field">Result <select id="rv-m"><option value="npv">Net present value</option>' + (hasBudget() ? '<option value="gap">Year-one gap</option>' : "") + (S.doc.debt ? '<option value="mindscr">Lowest cover ratio</option>' : "") + '</select></label><label class="c2c-field">Crosses <input id="rv-t" inputmode="decimal" value="' + (S.doc.debt ? 1 : 0) + '"></label><button type="button" class="c2c-btn" data-act="reverse">Find the point</button></p><p id="rv-out" class="c2c-trace" aria-live="polite"></p>' +
        "<h2>Two inputs at once</h2><p class=\"c2c-row\"><label class=\"c2c-field\">First <select id=\"g-a\">" + opt + "</select></label><label class=\"c2c-field\">Second <select id=\"g-b\">" + opt + "</select></label><button type=\"button\" class=\"c2c-btn\" data-act=\"grid\">Show the grid</button></p><div id=\"g-out\"></div>" +
        "<h2>Month by month in year one</h2><p class=\"c2c-hint\">An annual total can hide a month with no cash. Receipts (budget lines, sales, fees) can arrive late; payments fall evenly.</p><p class=\"c2c-row\"><label class=\"c2c-field\">Cash at the start <input id=\"tr-open\" inputmode=\"decimal\" value=\"0\"></label><label class=\"c2c-field\">Receipts arrive late by (months) <input id=\"tr-delay\" inputmode=\"numeric\" value=\"" + (sh.some(function (s) { return s.id === "late"; }) ? 6 : 0) + "\"></label><button type=\"button\" class=\"c2c-btn\" data-act=\"treasury\">Run the months</button></p><div id=\"tr-out\" aria-live=\"polite\"></div>";
    },
    capital: function () {
      var su = capitalRows(), res = C.sourcesUses(su.sources, su.uses), r = results(), h = head(r);
      var kinds = ["budget", "grant", "loan", "equity", "concessional", "contract", "own", "ta", "guarantee", "insurance"];
      var srow = function (s, i) { return '<tr><td><input data-src="' + i + '" data-f="label" value="' + esc(s.label) + '" aria-label="Source"></td><td><select data-src="' + i + '" data-f="kind" aria-label="Kind">' + kinds.map(function (k) { return "<option" + (k === s.kind ? " selected" : "") + ">" + k + "</option>"; }).join("") + '</select></td><td><input data-src="' + i + '" data-f="amount" inputmode="decimal" value="' + (s.amount == null ? "" : esc(s.amount)) + '" aria-label="Amount"></td><td><input type="checkbox" data-src="' + i + '" data-f="committed"' + (s.committed !== false ? " checked" : "") + ' aria-label="Committed"></td><td><button type="button" class="c2c-btn" data-act="del-src" data-i="' + i + '">Remove</button></td></tr>'; };
      var urow = function (u, i) { return '<tr><td><input data-use="' + i + '" data-f="label" value="' + esc(u.label) + '" aria-label="Use"></td><td><input data-use="' + i + '" data-f="amount" inputmode="decimal" value="' + (u.amount == null ? "" : esc(u.amount)) + '" aria-label="Amount"></td><td><button type="button" class="c2c-btn" data-act="del-use" data-i="' + i + '">Remove</button></td></tr>'; };
      var out = !res.ok ? '<p class="c2c-na">' + esc(res.reason) + "</p>" : "<ul class=\"he-list\"><li>Uses: " + F(res.totalUses) + "</li><li>Committed cash: " + F(res.committed) + (res.uncommitted ? "; not yet committed: " + F(res.uncommitted) : "") + "</li><li>" + (res.uncoveredTotal > 0 ? "<strong>Not covered: " + F(res.uncoveredTotal) + "</strong> (" + esc(res.uncovered.map(function (u) { return u.label; }).join(", ")) + ")" : "Every use is covered by cash.") + "</li>" +
        (res.backstops.length ? "<li>Backstops, not cash: " + esc(res.backstops.map(function (b) { return b.label + " (" + b.kind + ", " + F(b.cover) + " of cover)"; }).join("; ")) + ". A guarantee or an insurance cover lowers someone's risk; it does not pay a bill, and a payout is not revenue.</li>" : "") + (res.missing.length ? "<li class=\"c2c-na\">Amounts not entered: " + esc(res.missing.join(", ")) + ".</li>" : "") + "</ul>";
      var debt = r.ok && r.debt && r.debt.ok ? '<h2>Debt schedule</h2><div class="br-tablewrap" role="region" aria-label="Debt schedule" tabindex="0"><table class="br-table"><caption>Debt schedule</caption><thead><tr><th scope="col">Year</th><th scope="col">Opening</th><th scope="col">Interest</th><th scope="col">Principal</th><th scope="col">Service</th><th scope="col">Cover</th></tr></thead><tbody>' + r.debt.rows.map(function (x, k) { var d = r.dscr.rows[k + 1] || {}; return '<tr><th scope="row">' + (k + 1) + "</th><td>" + F(x.open) + "</td><td>" + F(x.interest) + "</td><td>" + F(x.principal) + "</td><td>" + F(x.service) + "</td><td>" + (typeof d.value === "number" ? d.value.toFixed(2) : "–") + "</td></tr>"; }).join("") + "</tbody></table></div>" : "";
      var charge = h.ok && h.gap !== null && h.gap > 0 ? "<h2>If users were asked to pay</h2><p class=\"c2c-row\"><label class=\"c2c-field\">Paying units <input id=\"ch-u\" inputmode=\"numeric\"></label><label class=\"c2c-field\">Collection rate (0 to 1) <input id=\"ch-c\" inputmode=\"decimal\" value=\"1\"></label><button type=\"button\" class=\"c2c-btn\" data-act=\"charge\">Work out the charge</button></p><p id=\"ch-out\" class=\"c2c-trace\" aria-live=\"polite\"></p>" : "";
      return "<h2>Sources and uses of money</h2><p class=\"c2c-hint\">Restricted money is applied first. A guarantee or insurance is listed as a backstop and never counted as cash.</p>" +
        '<div class="br-tablewrap" role="region" aria-label="Sources" tabindex="0"><table class="br-table"><caption>Sources</caption><thead><tr><th scope="col">Source</th><th scope="col">Kind</th><th scope="col">Amount</th><th scope="col">Committed</th><th scope="col"></th></tr></thead><tbody>' + su.sources.map(srow).join("") + '</tbody></table></div><p><button type="button" class="c2c-btn" data-act="add-src">Add a source</button></p>' +
        '<div class="br-tablewrap" role="region" aria-label="Uses" tabindex="0"><table class="br-table"><caption>Uses</caption><thead><tr><th scope="col">Use</th><th scope="col">Amount</th><th scope="col"></th></tr></thead><tbody>' + su.uses.map(urow).join("") + '</tbody></table></div><p><button type="button" class="c2c-btn" data-act="add-use">Add a use</button></p>' + out + debt + charge;
    },
    people: function () {
      var c = CASE(), m = C.inputMap(S.doc), ind = (S.doc.indicators || [])[0];
      var unpaid = c && c.unpaid ? (function () { var t = C.timeBurden(m[c.unpaid.hours], m[c.unpaid.days], m[c.unpaid.people]); return '<div class="cs-card"><p class="c2c-label">Unpaid time in this case</p><p>' + (t.ok ? esc(m[c.unpaid.hours]) + " hours × " + esc(m[c.unpaid.days]) + " days × " + esc(m[c.unpaid.people]) + " people = <b>" + F(t.value) + "</b> person-hours a year." : esc(t.reason)) + "</p><p class=\"c2c-hint\">" + esc(c.unpaid.note) + "</p></div>"; })() : "";
      var times = (S.doc.time || []).map(function (x, k) { var t = C.timeBurden(x.hours, x.perYear, x.people); return '<li>' + esc(x.task || "A task") + " (" + esc(x.who || "who not stated") + "): " + (t.ok ? F(t.value) + " person-hours a year" : esc(t.reason)) + (x.paid === false ? ", unpaid" : ", paid") + (x.decides ? ". Can decline: " + esc(x.decides) : "") + ' <button type="button" class="c2c-btn" data-act="del-time" data-i="' + k + '">Remove</button></li>'; }).join("");
      var fields = ["name", "definition", "numerator", "denominator", "baseline", "method", "disaggregation", "frequency", "role", "limitation", "trigger"];
      return (c ? "<h2>Who is affected</h2><ul class=\"he-list\">" + c.groups.map(function (g) { return "<li><strong>" + esc(g.who) + ":</strong> " + esc(g.priority) + "</li>"; }).join("") + "</ul><p>" + esc(c.inclusion) + "</p>" : "<h2>Who is affected</h2><p class=\"c2c-hint\">Write who uses, pays for, works in and is left out of the service under Memo, \"Who it serves\". Use groups and roles, never names.</p>") + unpaid +
        "<h2>Unpaid and paid time</h2><p class=\"c2c-hint\">Time and cash are shown side by side and never added together.</p><p class=\"c2c-row\"><label class=\"c2c-field\">Task <input id=\"tm-task\"></label><label class=\"c2c-field\">Who (a role) <input id=\"tm-who\"></label><label class=\"c2c-field\">Hours each time <input id=\"tm-h\" inputmode=\"decimal\"></label><label class=\"c2c-field\">Times a year <input id=\"tm-f\" inputmode=\"numeric\"></label><label class=\"c2c-field\">People <input id=\"tm-p\" inputmode=\"numeric\"></label><label class=\"c2c-field\">Who can decline? <input id=\"tm-d\"></label><label class=\"c2c-opt\"><input type=\"checkbox\" id=\"tm-paid\"> Paid</label><button type=\"button\" class=\"c2c-btn\" data-act=\"add-time\">Add</button></p><ul class=\"he-list\">" + times + "</ul>" +
        "<h2>One indicator, in full</h2>" + (c && !ind ? '<p><button type="button" class="c2c-btn" data-act="ind-case">Start from the case\'s indicator</button></p>' : "") +
        '<div class="c2c-inputs">' + fields.map(function (f) { return "<label>" + f[0].toUpperCase() + f.slice(1) + '<input data-ind="' + f + '" value="' + esc(ind ? ind[f] || "" : "") + '"></label>'; }).join("") + '</div><p><button type="button" class="c2c-btn" data-act="ind-save">Save the indicator</button></p>';
    },
    files: function () {
      var c = CASE();
      return "<h2>Your files</h2><p class=\"c2c-hint\">Made in this browser from the project as it stands. Nothing is uploaded. Every result is recalculated; a section with no words says \"Not yet written.\"" + (c ? " For a teaching case, text you have not written is the case's illustrative text, labelled as such." : "") + "</p>" +
        '<p class="c2c-row"><button type="button" class="btn btn--primary" data-dl="pack">Download the project pack (ZIP)</button></p><p class="c2c-row">' + [["proposition.docx", "Proposition (Word)"], ["proposition.html", "Proposition (print)"], ["investment-memo.docx", "Investment memo (Word)"], ["pitch.pptx", "Pitch (PowerPoint)"], ["workbook.xlsx", "Workbook (Excel)"], ["project.json", "Project file (to restore or share)"]].map(function (f) { return '<button type="button" class="c2c-btn" data-dl="' + f[0] + '">' + f[1] + "</button>"; }).join(" ") + '</p><p id="dl-out" class="c2c-trace" aria-live="polite"></p>' +
        '<h2>Bring a project in</h2><p class="c2c-hint">A project file from this workspace (.json). It is checked before anything is read; a file that imports twice adds nothing twice, and a figure you have changed is kept.</p><p class="c2c-row"><label class="c2c-field">Project file <input type="file" id="imp" accept=".json,application/json"></label></p><div id="imp-out" aria-live="polite"></div>' +
        "<h2>This device</h2><p>" + esc(store.consent ? L.storage.saved : L.storage.unsaved) + '</p><p class="c2c-row">' + (c ? '<button type="button" class="c2c-btn" data-act="restore">Restore the case as published</button> ' : "") + (store.consent ? '<button type="button" class="c2c-btn" data-act="forget">Remove everything from this device</button>' : '<button type="button" class="c2c-btn" data-act="keep">' + esc(L.storage.yes) + "</button>") + "</p>";
    }
  };
  function reverseHtml(rv) {
    var x = C.reverseStress(S.doc, Object.assign({}, rv.base || {}), rv.input, rv.lo, rv.hi, rv.metric, rv.threshold), i = inputById(rv.input) || {};
    return "<p><strong>" + esc(rv.question) + "</strong> " + (x.ok ? '<span class="c2c-num">' + (/share/.test(i.unit || "") ? (x.value * 100).toFixed(2) + "%" : F(x.value)) + "</span>" : '<span class="c2c-na">' + esc(x.reason) + "</span>") + "</p>";
  }
  function capitalRows() {
    var d = S.doc, m = C.inputMap(d, (d.scenarios.filter(function (s) { return s.id === S.scen; })[0] || {}).overrides), c = CASE();
    if (!d.uses.length && !d.sources.length) {
      d.uses = d.items.filter(function (i) { return i.kind === "capex" && i.ledger === d.entity; }).map(function (i) { var v = (i.f || []).reduce(function (a, k) { return a === null || m[k] === null ? null : a * m[k]; }, 1); return { id: i.id, label: i.label, amount: v }; });
      if (c && c.sources) d.sources = c.sources.filter(function (s) { return s.amount; }).map(function (s) { return { id: s.id, label: s.label, kind: s.kind, amount: s.amount, committed: true }; });
      else if (d.debt) d.sources = [{ id: "equity", label: "Members' equity", kind: "equity", amount: m.equity === undefined ? null : m.equity, committed: true }, { id: "loan", label: "Term loan", kind: "loan", amount: m[d.debt.principal], committed: true }];
    }
    return { sources: d.sources, uses: d.uses };
  }
  function ownEditor() {
    var opt = S.doc.inputs.map(function (i) { return '<option value="' + esc(i.id) + '">' + esc(i.label || i.id) + "</option>"; }).join("");
    return "<h2>Build your model</h2><p class=\"c2c-hint\">Add the figures you know, then the line items that use them. A line item's amount is the product of the inputs you choose. Use your own sector's units.</p>" +
      '<p class="c2c-row"><label class="c2c-field">Project title <input data-doc="title" value="' + esc(S.doc.title) + '"></label><label class="c2c-field">Whose cash (the entity) <input data-doc="entity" value="' + esc(S.doc.entity) + '"></label><label class="c2c-field">Currency (3 letters) <input data-doc="currency" value="' + esc(S.doc.currency) + '" maxlength="3"></label><label class="c2c-field">Price basis (year, place) <input data-doc="priceDate" value="' + esc(S.doc.priceDate) + '"></label></p>' +
      '<h3>Add an input</h3><p class="c2c-row"><label class="c2c-field">Label <input id="ni-label"></label><label class="c2c-field">Unit <input id="ni-unit" placeholder="for example, INR at t0"></label><label class="c2c-field">Value <input id="ni-value" inputmode="decimal"></label><button type="button" class="c2c-btn" data-act="add-input">Add input</button></p>' +
      '<h3>Add a line item</h3><p class="c2c-row"><label class="c2c-field">Label <input id="nl-label"></label><label class="c2c-field">Kind <select id="nl-kind">' + C.KINDS.map(function (k) { return "<option>" + k + "</option>"; }).join("") + '</select></label><label class="c2c-field">Ledger (whose cash) <input id="nl-ledger" value="' + esc(S.doc.entity) + '"></label><label class="c2c-field">Inputs multiplied <select id="nl-f" multiple size="3">' + opt + '</select></label><label class="c2c-field">When <select id="nl-years"><option value="ops">Every operating year</option><option value="t0">At the start</option></select></label><label class="c2c-field">Direction <select id="nl-sign"><option value="-1">Money out</option><option value="1">Money in</option></select></label><button type="button" class="c2c-btn" data-act="add-line">Add line item</button></p>' +
      (S.doc.items.length ? "<ul class=\"he-list\">" + S.doc.items.map(function (it, k) { return "<li>" + esc(it.label) + " (" + esc(it.kind) + ", " + esc(it.ledger) + ") = " + esc((it.f || []).join(" × ")) + ' <button type="button" class="c2c-btn" data-act="del-line" data-i="' + k + '">Remove</button></li>'; }).join("") + "</ul>" : "");
  }

  // ---------- events ----------
  function setInput(id, raw) {
    var v = raw === "" ? null : C.num(String(raw).replace(/,/g, "")); if (raw !== "" && v === null) { say("That is not a number, so the box stays as it was."); return false; }
    var sc = S.doc.scenarios.filter(function (s) { return s.id === S.scen; })[0], i = inputById(id), before = head(results());
    var from = sc && Object.prototype.hasOwnProperty.call(sc.overrides, id) ? sc.overrides[id] : i.value;
    if (from === v) return false;
    if (sc && Object.prototype.hasOwnProperty.call(sc.overrides, id)) sc.overrides[id] = v; else i.value = v;
    S.edited[id] = true; S.what = { id: id, from: from, to: v, before: before }; return true;
  }
  app.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "c2c-proj") {
      var v = t.value;
      if (v === "new") open(blankDoc()); else if (v.indexOf("p:") === 0) { var k = v.slice(2); if (store.projects[k]) open(store.projects[k], store.edited[k]); }
      else { needCase(v).then(function () { open(store.projects[v] || caseDoc(v), store.edited[v] || {}); try { history.replaceState(null, "", "?case=" + v); } catch (err) {} save(); shell(); }, function () { say("That case could not load. Check the connection and try again."); }); return; }
      save(); shell(); return;
    }
    if (t.id === "c2c-scen") { S.scen = t.value; S.what = null; render(); return; }
    if (t.hasAttribute("data-in")) { if (setInput(t.getAttribute("data-in"), t.value.trim())) changed(); return; }
    if (t.name === "c2c-choice") { S.doc.memo.first_choice = t.value; changed(); return; }
    if (t.name === "c2c-dec") { S.doc.decisionChoice = t.value; changed("Decision recorded: " + L.decisions[t.value] + "."); return; }
    if (t.hasAttribute("data-memo")) { S.doc.memo[t.getAttribute("data-memo")] = t.value.slice(0, 6000); save(); stateTag(); say("Saved in the project" + (store.consent ? " on this device." : ". Not kept until you choose to keep it.")); return; }
    if (t.hasAttribute("data-doc")) { var f = t.getAttribute("data-doc"), val = t.value.trim(); if (f === "currency") val = /^[A-Za-z]{3}$/.test(val) ? val.toUpperCase() : S.doc.currency; if (f === "entity") val = val.replace(/[^a-z0-9_-]/gi, "").slice(0, 60) || "project"; S.doc[f] = val; changed(); return; }
    if (t.hasAttribute("data-persp")) { var id = t.getAttribute("data-persp"); if (t.checked) { if (S.persp.length >= 5) { t.checked = false; say("Five perspectives at most."); return; } S.persp.push(id); } else { if (S.persp.length <= 3) { t.checked = true; say("Three perspectives at least."); return; } S.persp = S.persp.filter(function (x) { return x !== id; }); } render(); return; }
    if (t.hasAttribute("data-ch")) { var ch = S.doc.challenges[+t.getAttribute("data-ch")]; ch[t.getAttribute("data-f")] = t.value.slice(0, 4000); save(); return; }
    if (t.hasAttribute("data-ai")) { var a = S.doc.ai[+t.getAttribute("data-ai")]; a[t.getAttribute("data-f")] = t.value.slice(0, 4000); if (t.getAttribute("data-f") === "status") { a.reviewed = today(); changed(a.status === "rejected" ? "Rejected and left out of the memo and pitch." : "Status recorded."); } else save(); return; }
    if (t.hasAttribute("data-src") || t.hasAttribute("data-use")) { var arr = t.hasAttribute("data-src") ? S.doc.sources : S.doc.uses, row = arr[+(t.getAttribute("data-src") || t.getAttribute("data-use"))], fld = t.getAttribute("data-f"); row[fld] = fld === "committed" ? t.checked : fld === "amount" ? (t.value.trim() === "" ? null : C.num(t.value.replace(/,/g, ""))) : t.value; changed(); return; }
    if (t.id === "ai-tpl" || t.id === "ai-focus") { S.aiDraft = { tpl: $("#ai-tpl").value, focus: $("#ai-focus").value.slice(0, 200), text: $("#ai-paste").value }; render(); return; }
    if (t.id === "imp" && t.files && t.files[0]) { var file = t.files[0]; if (file.size > 2000000) { $("#imp-out").textContent = "The file is larger than this tool reads (2 MB)."; return; } var fr = new FileReader(); fr.onload = function () { importText(String(fr.result)); }; fr.readAsText(file); }
  });
  app.addEventListener("click", function (e) {
    var b = e.target.closest("button, [role=tab]"); if (!b || !app.contains(b)) return;
    if (b.getAttribute("role") === "tab") { S.tab = b.id.slice(2); $$("[role=tab]").forEach(function (x) { var on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; }); $$(".c2c-panel").forEach(function (p) { p.hidden = p.id !== "p-" + S.tab; }); render(); return; }
    var dl = b.getAttribute("data-dl"); if (dl) { download(dl); return; }
    var act = b.getAttribute("data-act"), m = S.doc.memo;
    var A = {
      keep: function () { store.consent = true; save(); if (!canStore) return; shell(); say(L.storage.saved); },
      nokeep: function () { var el = $("#c2c-consent"); if (el) el.remove(); say(L.storage.unsaved); },
      forget: function () { try { localStorage.removeItem(C.KEY); } catch (err) {} store = { consent: false, projects: {}, current: null, edited: {} }; shell(); say(L.storage.cleared); },
      restore: function () { if (!CASE()) return; var id = S.doc.caseId; open(caseDoc(id)); delete store.projects[id]; save(); shell(); say("The case is back as published."); },
      undo: function () { var w = S.what; if (!w) return; setInput(w.id, w.from === null ? "" : String(w.from)); S.what = null; changed("Returned to " + C.fmt(w.from) + "."); },
      record: function () { var w = S.what; if (!w) return; var i = inputById(w.id) || {}; S.doc.revisions.push({ date: today(), what: i.label || w.id, from: String(w.from), to: String(w.to), why: "" }); changed("Recorded in the revision log. Say why under Memo, \"Unresolved conditions\"."); },
      reverse: function () { var lo = C.num($("#rv-lo").value), hi = C.num($("#rv-hi").value), th = C.num($("#rv-t").value), id = $("#rv-in").value, out = $("#rv-out"); if (lo === null || hi === null || th === null) { out.textContent = "Enter a range and the value the result crosses."; return; } var sc = (S.doc.scenarios.filter(function (s) { return s.id === S.scen; })[0] || {}).overrides; var x = C.reverseStress(S.doc, sc, id, lo, hi, $("#rv-m").value, th); out.textContent = x.ok ? "It crosses at " + C.fmt(x.value, { dp: 4 }) + ". " + x.trace.join(" ") : x.reason; },
      grid: function () { var a = $("#g-a").value, bb = $("#g-b").value, steps = [0.8, 1, 1.2], metric = S.doc.debt ? "mindscr" : hasBudget() ? "gap" : "npv", sc = (S.doc.scenarios.filter(function (s) { return s.id === S.scen; })[0] || {}).overrides; if (a === bb) { $("#g-out").textContent = "Choose two different inputs."; return; } var g = C.grid(S.doc, sc, a, steps, bb, steps, metric), ia = inputById(a), ib = inputById(bb); $("#g-out").innerHTML = '<div class="br-tablewrap" role="region" aria-label="Grid" tabindex="0"><table class="br-table"><caption>' + esc(metric === "mindscr" ? "Lowest cover ratio" : metric === "gap" ? "Year-one gap" : "Net present value") + ": " + esc(ia.label) + " (rows) by " + esc(ib.label) + ' (columns)</caption><thead><tr><th scope="col"></th>' + steps.map(function (s) { return '<th scope="col">' + Math.round(s * 100) + "%</th>"; }).join("") + "</tr></thead><tbody>" + g.map(function (row, k) { return '<tr><th scope="row">' + Math.round(steps[k] * 100) + "%</th>" + row.map(function (v) { return "<td>" + (v === null ? "–" : metric === "mindscr" ? v.toFixed(2) : F(v)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>"; },
      treasury: function () { var r = results(); if (!r.ok) { $("#tr-out").textContent = r.reason; return; } var d = C.num($("#tr-delay").value) || 0, lines = r.ev.rows.filter(function (x) { return x.kind !== "outcome" && x.kind !== "capex" && x.ledger === S.doc.entity && x.values[1]; }).map(function (x) { var inn = x.values[1] > 0; return { label: x.label, annual: Math.abs(x.values[1]), sign: inn ? 1 : -1, delay: inn ? d : 0 }; }); var t = C.treasury($("#tr-open").value, lines, 12); if (!t.ok) { $("#tr-out").textContent = t.reason; return; } $("#tr-out").innerHTML = "<p>" + (t.firstShortfall ? "Cash first runs short in month " + t.firstShortfall + "; the most it is short is " + F(t.peakNeed) + "." : "Cash stays above zero every month.") + (t.arrivesAfter ? " " + F(Math.abs(t.arrivesAfter)) + " arrives after month 12." : "") + '</p><div class="br-tablewrap" role="region" aria-label="Months" tabindex="0"><table class="br-table"><caption>Year one, month by month</caption><thead><tr><th scope="col">Month</th><th scope="col">Opening</th><th scope="col">In</th><th scope="col">Out</th><th scope="col">Closing</th></tr></thead><tbody>' + t.rows.map(function (x) { return '<tr><th scope="row">' + x.month + "</th><td>" + F(x.open) + "</td><td>" + F(x.receipts) + "</td><td>" + F(x.payments) + "</td><td>" + F(x.close) + "</td></tr>"; }).join("") + "</tbody></table></div>"; },
      charge: function () { var h = head(results()), x = C.chargePerUnit(h.gap, C.num($("#ch-u").value), 12, C.num($("#ch-c").value)); $("#ch-out").textContent = x.ok ? F(x.value, { dp: 2 }) + " " + x.unit + ". " + x.trace.join(" ") + " " + (x.note || "") : x.reason; },
      "add-src": function () { S.doc.sources.push({ id: uid("s"), label: "New source", kind: "grant", amount: null, committed: false }); changed(); },
      "add-use": function () { S.doc.uses.push({ id: uid("u"), label: "New use", amount: null }); changed(); },
      "del-src": function () { S.doc.sources.splice(+b.getAttribute("data-i"), 1); changed(); },
      "del-use": function () { S.doc.uses.splice(+b.getAttribute("data-i"), 1); changed(); },
      "add-time": function () { var g = function (id) { return $("#" + id).value.trim(); }; S.doc.time.push({ id: uid("t"), task: g("tm-task").slice(0, 200), who: g("tm-who").slice(0, 200), hours: C.num(g("tm-h")), perYear: C.num(g("tm-f")), people: C.num(g("tm-p")), paid: $("#tm-paid").checked, decides: g("tm-d").slice(0, 200) }); S.persp = null; changed("Time recorded."); },
      "del-time": function () { S.doc.time.splice(+b.getAttribute("data-i"), 1); changed(); },
      "ind-case": function () { var c = CASE(); S.doc.indicators = [Object.assign({ id: "i1" }, c.indicator)]; changed(); },
      "ind-save": function () { var o = { id: "i1" }; $$("[data-ind]").forEach(function (x) { o[x.getAttribute("data-ind")] = x.value.slice(0, 1000); }); S.doc.indicators = [o]; changed("Indicator saved."); },
      log: function () { var p = D.perspectives.filter(function (x) { return x.id === b.getAttribute("data-p"); })[0], l = D.loops.filter(function (x) { return x.id === b.getAttribute("data-t"); })[0]; S.doc.challenges.push({ id: uid("c"), perspective: p.id, trigger: l.id, question: l.question, status: "open", kind: "simulated" }); changed("Logged as an open challenge."); },
      logq: function () { var p = D.perspectives.filter(function (x) { return x.id === b.getAttribute("data-p"); })[0]; S.doc.challenges.push({ id: uid("c"), perspective: p.id, trigger: "", question: p.questions[+b.getAttribute("data-q")], status: "open", kind: "simulated" }); changed("Logged as an open challenge."); },
      "ai-copy": function () { var ta = $("#ai-prompt"); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(function () { say("Copied."); }, function () { ta.select(); say("Select the text and copy it."); }); else { ta.select(); say("Select the text and copy it."); } },
      "ai-add": function () { var txt = $("#ai-paste").value.trim(); if (!txt) { say("Paste an answer first."); return; } var tp = D.ai.templates.filter(function (x) { return x.id === $("#ai-tpl").value; })[0]; S.doc.ai.push({ id: uid("a"), task: tp.title, tool: "", date: today(), input: "Redacted project summary (" + tp.title + ")", claim: "", excerpt: txt.slice(0, 1500), source: "", check: "", reviewer: "", reviewed: "", correction: "", status: "unresolved", reason: "" }); S.aiDraft = null; changed("Added to the register as unresolved. Nothing from it reaches the memo until you accept it."); },
      check: function () { m.state = "checked"; m.stamp = stamp(S.doc); changed("Marked as internally checked against these inputs."); },
      reviewed: function () { if (!m.reviewer_role || !m.review_date) { say("Enter the reviewer's role and the date first."); return; } m.state = "reviewed"; m.stamp = stamp(S.doc); changed("Independent review recorded."); },
      "add-input": function () { var lab = $("#ni-label").value.trim(); if (!lab) { say("Give the input a label."); return; } var v = $("#ni-value").value.trim(), n = v === "" ? null : C.num(v.replace(/,/g, "")); if (v !== "" && n === null) { say("That value is not a number."); return; } var id = lab.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "input"; while (inputById(id)) id += "-2"; S.doc.inputs.push({ id: id, label: lab.slice(0, 200), unit: $("#ni-unit").value.trim().slice(0, 60), value: n, status: "draft" }); S.edited[id] = true; changed("Input added."); },
      "add-line": function () { var lab = $("#nl-label").value.trim(), f = $$("#nl-f option").filter(function (o) { return o.selected; }).map(function (o) { return o.value; }); if (!lab || !f.length) { say("A line item needs a label and at least one input."); return; } var id = lab.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "line"; while (S.doc.items.some(function (x) { return x.id === id; })) id += "-2"; S.doc.items.push({ id: id, label: lab.slice(0, 200), kind: $("#nl-kind").value, ledger: ($("#nl-ledger").value.replace(/[^a-z0-9_-]/gi, "") || S.doc.entity), f: f, sign: +$("#nl-sign").value, years: $("#nl-years").value }); changed("Line item added."); },
      "del-line": function () { S.doc.items.splice(+b.getAttribute("data-i"), 1); changed(); }
    };
    if (A[act]) A[act]();
  });
  app.addEventListener("keydown", function (e) {
    if (e.target.getAttribute("role") !== "tab") return; var tabs = $$("[role=tab]"), i = tabs.indexOf(e.target), d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); }
  });

  // ---------- import ----------
  function importText(text) {
    var out = $("#imp-out"), r = C.readImport(text);
    if (!r.ok) { out.innerHTML = '<p class="c2c-na">' + esc(r.errors.join(" ")) + "</p>"; return; }
    var inc = r.doc, cur = store.projects[inc.id] || (S.doc.id === inc.id ? S.doc : null);
    var notes = r.errors.length ? '<p class="c2c-hint">' + esc(r.errors.join(" ")) + "</p>" : "";
    if (!cur) { S.pending = { doc: inc }; out.innerHTML = notes + "<p>A new project: " + esc(inc.title || inc.id) + ", " + inc.inputs.length + " inputs, " + inc.items.length + ' line items.</p><p class="c2c-row"><button type="button" class="c2c-btn" id="imp-go">Open it</button></p>'; }
    else { var mg = C.mergeImport(cur, inc, store.edited[inc.id] || S.edited); S.pending = { doc: mg.doc, edited: store.edited[inc.id] || S.edited }; out.innerHTML = notes + "<p>Already here as " + esc(cur.title || cur.id) + ". " + (mg.changes.length ? "What would change:</p><ul class=\"he-list\">" + mg.changes.map(function (c) { return "<li>" + esc(c.id) + ": " + esc(c.change) + (c.from !== undefined ? " (" + esc(C.fmt(c.from)) + " → " + esc(C.fmt(c.to)) + ")" : "") + "</li>"; }).join("") + "</ul>" : "Nothing would change.</p>") + '<p class="c2c-row"><button type="button" class="c2c-btn" id="imp-go">Apply</button></p>'; }
    var go = $("#imp-go"); if (go) go.addEventListener("click", function () { var pd = S.pending; needCase(pd.doc.caseId).then(function () { open(pd.doc, pd.edited || {}); S.pending = null; save(); shell(); say("Imported."); }, function () { say("The case this file comes from could not load. Check the connection and try again."); }); });
  }

  // ---------- parts loaded on demand: a case, the committee and AI material, the file builders ----------
  var VER = (document.querySelector('script[src*="c2c.js?v="]') || { src: "" }).src.split("?v=")[1] || "1";
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }); }
  function needCase(id) {
    if (!isCase(id)) return Promise.resolve();
    var wait = [];
    if (!window.CS_C2C_CASES) wait.push(load(B + "c2c-cases.js?v=" + VER));
    if (!D.cases[id]) wait.push(getJSON(B + "workspace/case-" + id + ".json?v=" + VER).then(function (j) { D.cases[id] = j; }));
    return Promise.all(wait).then(function () { K = window.CS_C2C_CASES; if (!K) throw new Error("cases"); });
  }
  var reviewP = null;
  function needReview() {
    if (R && D.perspectives && PANELS.committee) return Promise.resolve();
    if (!reviewP) {
      reviewP = Promise.all([window.CS_C2C_REVIEW ? null : load(B + "c2c-review.js?v=" + VER), window.C2C_MORE ? null : load(B + "c2c-more.js?v=" + VER), getJSON(B + "workspace/review.json?v=" + VER).then(function (j) { D.perspectives = j.perspectives; D.loops = j.loops; D.ai = j.ai; })])
        .then(function () {
          R = window.CS_C2C_REVIEW; if (!R || !window.C2C_MORE) throw new Error("review");
          var more = window.C2C_MORE(S, D, R, L, C, esc, F, CASE, results, ctx, stamp, head, summary);
          Object.keys(more).forEach(function (k) { PANELS[k] = more[k]; });
        });
      reviewP.catch(function () { reviewP = null; });
    }
    return reviewP;
  }
  var libs = null;
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { no(new Error(src)); }; document.head.appendChild(s); }); }
  function getLibs() {
    if (libs) return libs;
    var v = VER;
    libs = load(B + "c2c-export.js?v=" + v).then(function () { return load(B + "c2c-docs.js?v=" + v); }).then(function () { return fetch(B + "downloads/words.json?v=" + v).then(function (r) { if (!r.ok) throw new Error("words"); return r.json(); }); });
    libs.catch(function () { libs = null; }); return libs;
  }
  function saveBlob(name, bytes, type) { var a = document.createElement("a"), u = URL.createObjectURL(new Blob([bytes], { type: type })); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1000); }
  var TYPES = { docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", html: "text/html", json: "application/json", zip: "application/zip" };
  function download(name) {
    var out = $("#dl-out"); out.textContent = "Preparing the file…";
    getLibs().then(function (words) {
      var P = window.CS_C2C_DOCS, w = words[S.doc.caseId && S.doc.mode !== "own" ? S.doc.caseId : "own"] || words.own, slug = (S.doc.title || "project").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "project";
      if (name === "pack") { saveBlob(C.LAB.file + "-" + slug + "-pack.zip", P.pack(S.doc, w, S.scen), TYPES.zip); out.textContent = "Downloaded the pack."; return; }
      var f = P.files(S.doc, w, S.scen).filter(function (x) { return x.name === name; })[0]; if (!f) { out.textContent = "That file is not available."; return; }
      saveBlob(C.LAB.file + "-" + slug + "-" + name, f.data, TYPES[name.split(".").pop()] || "application/octet-stream"); out.textContent = "Downloaded " + name + ".";
    }).catch(function () { out.textContent = "The file builder could not load. Check the connection and try again; your work is still here."; });
  }

  needCase(first.id || (first.doc && first.doc.caseId)).then(function () { start(); shell(); }, function () {
    app.removeAttribute("aria-busy");
    app.innerHTML = '<p class="c2c-na">The case could not load. Check the connection and reload the page; nothing you kept in this browser is lost.</p>';
  });
})();
