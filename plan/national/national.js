// Common Shade: the national workbook (/plan/national/). The team's entries stay in this browser (localStorage);
// the country can come from the address (?country=) and one shared action from #a=. Rules and exports are in
// national-core.js; the checked records, money lines, unit-cost references and questions for each country come
// from the builder as window.NHS. Without JavaScript the page shows the blank worksheet.
(function () {
  "use strict";
  var N = window.CSNational, D = window.NHS, root = document.getElementById("nhs-app");
  if (!N || !D || !root) return;
  var KEY = "cs-national-workbook", state, stored = true;
  function load() { try { return N.clean(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { stored = false; return N.clean({}); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { if (stored) { stored = false; say(D.words.nostore); } } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (String(v) === String(sel == null ? "" : sel) ? " selected" : "") + ">" + esc(label) + "</option>"; }
  var status = document.getElementById("nhs-status");
  function say(t) { if (status) status.textContent = t; }
  state = load();
  var q = new URLSearchParams(location.search).get("country");
  if (q && D.countries.some(function (c) { return c.slug === q; })) state.country = q;
  if (!state.actions.length) state.actions.push(N.cleanAction({}));
  var shared = /^#a=/.test(location.hash) ? N.unshare(location.hash.slice(3)) : null;

  function country() { for (var i = 0; i < D.countries.length; i++) if (D.countries[i].slug === state.country) return D.countries[i]; return null; }
  function cur(x) { return x == null ? "" : " " + esc(state.currency); }
  function F(x) { return esc(N.fmt(x, state.currency)); }
  function records(lever) {
    var c = country(); if (!c || !lever) return "";
    var l = c.levers[lever], out = "";
    if (l) {
      if (l.state === "unexamined") out = '<p class="sol-note">' + esc(D.words.unexamined) + "</p>";
      else if (!l.entries.length) out = '<p class="sol-note">' + esc(D.words.none) + "</p>";
      else out = '<div class="cs-note cs-note--example"><p class="cs-note__label">' + esc(D.words.checked) + "</p><ul>" + l.entries.map(function (e) { return "<li>" + esc(e.text) + (e.holder ? ' <span class="sol-note">' + esc(D.words.held) + " " + esc(e.holder) + "</span>" : "") + "</li>"; }).join("") + "</ul></div>";
    }
    var f = D.cofog && D.cofog[lever];
    return out + (f ? '<p class="sol-note">' + esc(D.words.cofog) + " " + esc(f[0]) + " " + esc(f[1]) + ".</p>" : "");
  }
  function moneyLines(kinds) {
    var c = country(); if (!c) return "";
    var ls = (c.money || []).filter(function (l) { return kinds.indexOf(l.kind) >= 0; });
    if (!ls.length) return '<p class="sol-note">' + esc(D.words.moneyNone) + "</p>";
    return "<ul class=\"he-list\">" + ls.map(function (l) { return "<li>" + (l.heat ? '<span class="nhs-state nhs-state--' + (l.heat === "named" ? "found" : "none") + '">' + esc(D.words.heat[l.heat]) + "</span> " : "") + esc(l.text) + ' <span class="sol-note">' + esc(l.src) + "</span></li>"; }).join("") + "</ul>";
  }
  function moneyBlock() {
    var c = country(); if (!c) return "";
    return '<details class="cs-card nhs-money"><summary class="nhs-lever__h"><b>' + esc(D.words.money) + " " + esc(c.name) + "</b></summary>" +
      D.kinds.map(function (k) { var c2 = country().money.filter(function (l) { return l.kind === k[0]; }); return c2.length ? "<h4 class=\"nhs-sub\">" + esc(k[1]) + "</h4>" + moneyLines([k[0]]) : ""; }).join("") +
      ((country().money || []).length ? "" : '<p class="sol-note">' + esc(D.words.moneyNone) + "</p>") + '<p class="sol-note">' + esc(D.words.moneyNote) + "</p></details>";
  }
  function summary(a) {
    var r = N.range(a), s = N.lineSums(a), k = N.continuation(a), sens = N.sensitivity(a), h = "<dl class=\"nhs-sum\">";
    h += "<div><dt>Lifecycle cost</dt><dd>" + F(N.lifecycle(a)) + cur(N.lifecycle(a)) + "</dd></div><div><dt>Cost per person covered</dt><dd>" + F(N.perPerson(a)) + cur(N.perPerson(a)) + "</dd></div>";
    if (r && (r.low !== r.central || r.high !== r.central)) h += "<div><dt>Low to high, on your figures</dt><dd>" + F(r.low) + " to " + F(r.high) + cur(r.high) + "</dd></div>";
    if (s) h += "<div><dt>Budget lines added up</dt><dd>" + (s.capital != null ? "capital " + F(s.capital) : "") + (s.capital != null && s.running != null ? "; " : "") + (s.running != null ? "running " + F(s.running) : "") + cur(1) + "</dd></div>";
    if (k) h += "<div><dt>Running costs after a grant</dt><dd>" + esc(N.fmt(k.uncovered)) + " of " + esc(N.fmt(k.years)) + " years not covered" + (k.cost != null ? " (" + F(k.cost) + cur(k.cost) + ")" : "") + "</dd></div>";
    h += "</dl>";
    if (sens.length) h += '<p class="sol-note">' + esc(D.words.sens) + " " + sens.map(function (x) { return esc(x.input) + ": " + F(x.low) + " to " + F(x.high); }).join("; ") + ".</p>";
    return h;
  }
  function field(i, k, label, val, type, hint) {
    var id = "nhs-" + i + "-" + k.replace(/\./g, "-");
    return '<p class="nhs-f"><label for="' + id + '">' + esc(label) + "</label>" + (hint ? '<span class="sol-note" id="' + id + '-h">' + esc(hint) + "</span>" : "") +
      (type === "area" ? '<textarea id="' + id + '" data-i="' + i + '" data-k="' + k + '" rows="2"' + (hint ? ' aria-describedby="' + id + '-h"' : "") + ">" + esc(val) + "</textarea>"
        : '<input id="' + id + '" data-i="' + i + '" data-k="' + k + '" type="text"' + (type === "num" ? ' inputmode="decimal"' : "") + ' value="' + esc(val == null ? "" : val) + '"' + (hint ? ' aria-describedby="' + id + '-h"' : "") + ">") + "</p>";
  }
  function sel(i, k, label, val, options) {
    var id = "nhs-" + i + "-" + k;
    return '<p class="nhs-f"><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '" data-i="' + i + '" data-k="' + k + '">' + opt("", "Not chosen", val) + options.map(function (o) { return opt(o[0], o[1], val); }).join("") + "</select></p>";
  }
  function refItems() { var c = country(); return c && c.costs ? c.costs.items : []; }
  function refText(id) {
    var it = refItems().filter(function (x) { return x.id === id; })[0]; if (!it) return "";
    return esc(it.name) + ", " + esc(it.unit) + ": " + it.ranges.map(function (r) {
      return esc(r.years) + ", " + r.awards + " award" + (r.awards === 1 ? "" : "s") + ": " + (r.median != null ? "median " + esc(N.fmt(r.median, r.currency)) + ", " : "") + esc(N.fmt(r.low, r.currency)) + (r.high !== r.low ? " to " + esc(N.fmt(r.high, r.currency)) : "") + " " + esc(r.currency);
    }).join("; ") + ". " + esc(D.words.refNote);
  }
  function refRange(id) {
    var it = refItems().filter(function (x) { return x.id === id; })[0]; if (!it || !it.ranges.length) return null;
    var r = it.ranges[it.ranges.length - 1]; return { low: r.low, high: r.high, currency: r.currency };
  }
  function lineRow(i, j, l) {
    var p = "nhs-" + i + "-l" + j + "-", c = function (k, label, v, num) { return '<p class="nhs-f"><label for="' + p + k + '">' + esc(label) + '</label><input id="' + p + k + '" data-i="' + i + '" data-l="' + j + '" data-k="' + k + '" type="text"' + (num ? ' inputmode="decimal"' : "") + ' value="' + esc(v == null ? "" : v) + '"></p>'; };
    var items = refItems(), rr = l.ref ? refRange(l.ref) : null, warn = rr && rr.currency === state.currency.toUpperCase() ? N.far(l.cost, rr) : "";
    return '<li class="cs-row nhs-line" data-line="' + j + '">' + c("what", "Budget line", l.what) +
      '<p class="nhs-f"><label for="' + p + 'kind">Capital or running</label><select id="' + p + 'kind" data-i="' + i + '" data-l="' + j + '" data-k="kind">' + opt("capital", N.LINE_KIND.capital, l.kind) + opt("running", N.LINE_KIND.running, l.kind) + "</select></p>" +
      c("qty", "Quantity", l.qty, 1) + c("unit", "Unit", l.unit) + c("cost", "Unit cost", l.cost, 1) + c("months", "Months (blank for one-off)", l.months, 1) +
      (items.length ? '<p class="nhs-f"><label for="' + p + 'ref">' + esc(D.words.ref) + '</label><select id="' + p + 'ref" data-i="' + i + '" data-l="' + j + '" data-k="ref">' + opt("", "None", l.ref) + items.map(function (x) { return opt(x.id, x.name, l.ref); }).join("") + "</select></p>" : "") +
      '<div data-lsum="' + i + "-" + j + '" aria-live="polite"><p class="sol-note">Line total: ' + F(N.lineTotal(l)) + cur(N.lineTotal(l)) + "</p>" + (l.ref ? '<p class="sol-note">' + refText(l.ref) + "</p>" : "") + (warn ? '<p class="cs-note cs-note--watch">' + esc(warn) + "</p>" : "") + "</div>" +
      '<p><button type="button" class="btn btn--ghost" data-rmline="' + i + "-" + j + '">Remove this line</button></p></li>';
  }
  function action(a, i) {
    var types = N.TYPES.map(function (t) { return [t, N.TYPE_NAME[t]]; }), c = country();
    return '<li class="cs-card nhs-act" data-n="' + i + '"><h3 class="nhs-act__h">Action ' + (i + 1) + "</h3>" +
      field(i, "name", "What the action is", a.name) +
      sel(i, "lever", "Lever it belongs to", a.lever, D.levers.map(function (l) { return [l.id, l.name]; })) +
      '<div data-rec="' + i + '">' + records(a.lever) + "</div>" +
      sel(i, "type1", "Main intervention type", a.type1, types) + sel(i, "type2", "Second type, if mixed", a.type2, types) +
      sel(i, "ready", "Readiness, as the team sees it", a.ready, N.READY.map(function (r) { return [r, N.READY_NAME[r]]; })) +
      '<fieldset class="nhs-g"><legend>' + esc(D.words.basis) + "</legend>" + field(i, "basis", "The rule or fund this action rests on, as the team reads it", a.basis, "area", D.words.basisHint) + (c ? moneyLines(["law", "fund"]) : "") + "</fieldset>" +
      '<fieldset class="nhs-g"><legend>Budget lines, built up</legend><p class="sol-note">' + esc(D.words.lines) + '</p><ul class="nhs-lines">' + a.lines.map(function (l, j) { return lineRow(i, j, l); }).join("") + '</ul><p><button type="button" class="btn btn--ghost" data-addline="' + i + '">Add a budget line</button></p></fieldset>' +
      '<fieldset class="nhs-g"><legend>Costs, on the team\'s own figures</legend>' + field(i, "capex", "Capital cost (CAPEX)", a.capex, "num") + field(i, "opex", "Running cost a year (OPEX)", a.opex, "num") + field(i, "years", "Years it runs", a.years, "num") + field(i, "people", "People it is expected to cover", a.people, "num") +
      '<details class="nhs-more"><summary>' + esc(D.words.rangeH) + "</summary>" + field(i, "capex_low", "Capital cost, low", a.capex_low, "num") + field(i, "capex_high", "Capital cost, high", a.capex_high, "num") + field(i, "opex_low", "Running cost a year, low", a.opex_low, "num") + field(i, "opex_high", "Running cost a year, high", a.opex_high, "num") + "</details>" +
      '<div data-sum="' + i + '" aria-live="polite">' + summary(a) + "</div></fieldset>" +
      '<fieldset class="nhs-g"><legend>When the money goes out</legend>' + field(i, "start", "First month of spending (year-month, for example 2027-04)", a.start, "", "") + field(i, "build", "Months the capital cost is spread over", a.build, "num") + "</fieldset>" +
      '<fieldset class="nhs-g"><legend>' + esc(D.words.contH) + "</legend>" + field(i, "grant_years", "Years of running cost a grant covers", a.grant_years, "num") + field(i, "grant_note", "What pays for running costs after that", a.grant_note, "area") + (c ? moneyLines(["recurrent"]) : "") + "</fieldset>" +
      '<fieldset class="nhs-g"><legend>Who does what (the team\'s own roles)</legend>' + N.RACI.map(function (r) { return field(i, "raci." + r[0], r[1], a.raci[r[0]]); }).join("") + "</fieldset>" +
      '<fieldset class="nhs-g"><legend>Budget and planning integration</legend>' + N.CHECK.map(function (x) { return field(i, "check." + x[0], x[1], a.check[x[0]], "area", x[2]); }).join("") + "</fieldset>" +
      field(i, "note", "Notes", a.note, "area") +
      '<p class="nhs-row"><button type="button" class="btn btn--ghost" data-share="' + i + '">Copy a link to this action</button> <button type="button" class="btn btn--ghost" data-remove="' + i + '">Remove this action</button></p></li>';
  }
  function flow() {
    var cf = N.cashflow(state), h = "";
    if (!cf.years.length) h = '<p class="sol-note">' + esc(D.words.flowNone) + "</p>";
    else h = '<div class="br-tablewrap" role="region" aria-label="Money out by budget year" tabindex="0"><table class="br-table"><thead><tr><th scope="col">Budget year</th><th scope="col">Money out' + (state.currency ? " (" + esc(state.currency) + ")" : "") + "</th></tr></thead><tbody>" + cf.years.map(function (y) { return '<tr><th scope="row">' + esc(y.fy) + "</th><td>" + F(y.amount) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    if (N.seasonCrosses(state)) h += '<p class="cs-note cs-note--watch">' + esc(D.words.crosses) + "</p>";
    return h;
  }
  function pefa() {
    if (!D.pefa) return "";
    return '<details class="cs-card nhs-money"><summary class="nhs-lever__h"><b>' + esc(D.words.pefaH) + "</b></summary><p class=\"sol-note\">" + esc(D.words.pefaNote) + "</p>" +
      D.pefa.map(function (p, k) { var id = "nhs-pefa-" + k; return '<p class="nhs-f"><label for="' + id + '">' + esc(p.indicator) + '</label><span class="sol-note" id="' + id + '-h">' + esc(p.q) + '</span><textarea id="' + id + '" data-pefa="' + esc(p.indicator) + '" rows="2" aria-describedby="' + id + '-h">' + esc(state.pefa[p.indicator] || "") + "</textarea></p>"; }).join("") + "</details>";
  }
  function months(id, label, val) { return '<p class="nhs-f"><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '">' + opt("", "Not chosen", val) + N.MONTHS.map(function (m, k) { return opt(k + 1, m, val); }).join("") + "</select></p>"; }
  function render() {
    root.innerHTML =
      (shared ? '<div class="cs-note cs-note--example" id="nhs-shared"><p class="cs-note__label">' + esc(D.words.sharedH) + "</p><p>" + esc(shared.name || "Untitled action") + '</p><p class="nhs-row"><button type="button" class="btn" id="nhs-take">Add it to your workbook</button> <button type="button" class="btn btn--ghost" id="nhs-skip">Not now</button></p></div>' : "") +
      '<div class="cs-card nhs-top">' +
      '<p class="nhs-f"><label for="nhs-country">Country</label><select id="nhs-country">' + opt("", "Not chosen", state.country) + D.countries.map(function (c) { return opt(c.slug, c.name, state.country); }).join("") + "</select></p>" +
      '<p class="nhs-f"><label for="nhs-place">City, county or district</label><input id="nhs-place" type="text" value="' + esc(state.place) + '"></p>' +
      '<p class="nhs-f"><label for="nhs-currency">Currency the team works in</label><input id="nhs-currency" type="text" value="' + esc(state.currency) + '" aria-describedby="nhs-currency-h"><span class="sol-note" id="nhs-currency-h">' + esc(D.words.currency) + "</span></p>" +
      months("nhs-fy", "Budget year starts in", state.fy_start) + months("nhs-sf", "Hot season starts in", state.season_from) + months("nhs-st", "Hot season ends in", state.season_to) +
      (country() ? '<p class="sol-note"><a href="/countries/' + esc(state.country) + '/story/#stage-by-stage">' + esc(D.words.see) + " " + esc(country().name) + "</a></p>" : "") + "</div>" +
      moneyBlock() +
      '<ol class="nhs-acts">' + state.actions.map(action).join("") + "</ol>" +
      '<p><button type="button" class="btn" id="nhs-add">Add an action</button></p>' +
      '<h3 class="nhs-sub" id="nhs-flow-h">' + esc(D.words.flowH) + '</h3><div id="nhs-flow" aria-live="polite">' + flow() + "</div>" + pefa();
  }
  function refresh(i) {
    var s = root.querySelector('[data-sum="' + i + '"]'); if (s && state.actions[i]) s.innerHTML = summary(state.actions[i]);
    var f = document.getElementById("nhs-flow"); if (f) f.innerHTML = flow();
  }
  function set(i, k, v) {
    var a = state.actions[i]; if (!a) return;
    if (k.indexOf(".") > 0) { var p = k.split("."); a[p[0]][p[1]] = v; } else a[k] = v;
    state.actions[i] = N.cleanAction(a);
    if (k === "lever") { var r = root.querySelector('[data-rec="' + i + '"]'); if (r) r.innerHTML = records(state.actions[i].lever); }
    refresh(i); save();
  }
  function setLine(i, j, k, v) {
    var a = state.actions[i]; if (!a || !a.lines[j]) return;
    a.lines[j][k] = v; a.lines[j] = N.cleanLine(a.lines[j]);
    var l = a.lines[j], box = root.querySelector('[data-lsum="' + i + "-" + j + '"]'), rr = l.ref ? refRange(l.ref) : null, warn = rr && rr.currency === state.currency.toUpperCase() ? N.far(l.cost, rr) : "";
    if (box) box.innerHTML = '<p class="sol-note">Line total: ' + F(N.lineTotal(l)) + cur(N.lineTotal(l)) + "</p>" + (l.ref ? '<p class="sol-note">' + refText(l.ref) + "</p>" : "") + (warn ? '<p class="cs-note cs-note--watch">' + esc(warn) + "</p>" : "");
    refresh(i); save();
  }
  root.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "nhs-place") { state.place = t.value; save(); return; }
    if (t.id === "nhs-currency") { state.currency = t.value; save(); state.actions.forEach(function (a, i) { refresh(i); }); return; }
    if (t.dataset.pefa) { state.pefa[t.dataset.pefa] = t.value; state = N.clean(state); save(); return; }
    if (t.tagName === "SELECT") return;
    if (t.dataset.l != null) setLine(+t.dataset.i, +t.dataset.l, t.dataset.k, t.value);
    else if (t.dataset.k) set(+t.dataset.i, t.dataset.k, t.value);
  });
  root.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "nhs-country") { state.country = t.value; save(); render(); var u = new URL(location.href); if (t.value) u.searchParams.set("country", t.value); else u.searchParams.delete("country"); history.replaceState(null, "", u); document.getElementById("nhs-country").focus(); return; }
    if (t.id === "nhs-fy" || t.id === "nhs-sf" || t.id === "nhs-st") { state[{ "nhs-fy": "fy_start", "nhs-sf": "season_from", "nhs-st": "season_to" }[t.id]] = t.value; state = N.clean(state); save(); refresh(-1); return; }
    if (t.tagName !== "SELECT") return;
    if (t.dataset.l != null) setLine(+t.dataset.i, +t.dataset.l, t.dataset.k, t.value);
    else if (t.dataset.k) set(+t.dataset.i, t.dataset.k, t.value);
  });
  function copy(text, ok) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say(ok); }, function () { say(D.words.copyFail + " " + text); });
    else say(D.words.copyFail + " " + text);
  }
  root.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.id === "nhs-add") { state.actions.push(N.cleanAction({})); save(); render(); var f = document.getElementById("nhs-" + (state.actions.length - 1) + "-name"); if (f) f.focus(); say("Action " + state.actions.length + " added."); }
    if (t.dataset.remove != null) { state.actions.splice(+t.dataset.remove, 1); if (!state.actions.length) state.actions.push(N.cleanAction({})); save(); render(); document.getElementById("nhs-add").focus(); say("Action removed."); }
    if (t.dataset.addline != null) { var i = +t.dataset.addline; if (state.actions[i].lines.length < 30) state.actions[i].lines.push(N.cleanLine({})); save(); render(); var g = document.getElementById("nhs-" + i + "-l" + (state.actions[i].lines.length - 1) + "-what"); if (g) g.focus(); say("Budget line added."); }
    if (t.dataset.rmline != null) { var p = t.dataset.rmline.split("-"); state.actions[+p[0]].lines.splice(+p[1], 1); save(); render(); var b = root.querySelector('[data-addline="' + p[0] + '"]'); if (b) b.focus(); refresh(+p[0]); say("Budget line removed."); }
    if (t.dataset.share != null) { var tok = N.share(state.actions[+t.dataset.share]); if (!tok) { say(D.words.tooLong); return; } var u = new URL(location.href); u.hash = "a=" + tok; copy(u.toString(), D.words.copied); }
    if (t.id === "nhs-take" && shared) { state.actions.push(shared); shared = null; save(); history.replaceState(null, "", location.pathname + location.search); render(); say(D.words.taken); var n = document.getElementById("nhs-" + (state.actions.length - 1) + "-name"); if (n) n.focus(); }
    if (t.id === "nhs-skip") { shared = null; history.replaceState(null, "", location.pathname + location.search); render(); document.getElementById("nhs-country").focus(); }
  });
  function download(name, type, text) {
    var b = new Blob([text], { type: type }), u = URL.createObjectURL(b), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }
  var tools = document.getElementById("nhs-tools");
  if (tools) {
    tools.hidden = false;
    tools.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return;
      var aud = (document.getElementById("nhs-aud") || {}).value || "budget";
      if (t.id === "nhs-md") { download("heat-plan-actions.md", "text/markdown", N.markdown(state, aud)); say("Markdown file prepared."); }
      if (t.id === "nhs-csv") { download("heat-plan-budget-lines.csv", "text/csv", N.csv(state, "common")); say("CSV file prepared."); }
      if (t.id === "nhs-json") { download("heat-plan-actions.json", "application/json", JSON.stringify(N.clean(state), null, 1)); say("JSON file prepared."); }
      if (t.id === "nhs-print") window.print();
      if (t.id === "nhs-clear" && window.confirm("Clear every entry in this browser?")) { state = N.clean({ country: state.country }); state.actions.push(N.cleanAction({})); save(); render(); say("Cleared."); }
    });
    var imp = document.getElementById("nhs-import");
    if (imp) imp.addEventListener("change", function () {
      var f = imp.files && imp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var p = N.parse(String(r.result)); imp.value = "";
        if (p.error) { say(p.error); return; }
        if (!window.confirm("Replace the entries in this browser with the file's " + p.state.actions.length + " action(s)?")) { say("Nothing was replaced."); return; }
        state = p.state; if (!state.actions.length) state.actions.push(N.cleanAction({})); save(); render(); say("File read: " + state.actions.length + " action(s).");
      };
      r.onerror = function () { say("The file could not be read."); };
      r.readAsText(f);
    });
  }
  var blank = document.getElementById("nhs-blank"); if (blank) blank.hidden = true;
  render();
  if (!stored) say(D.words.nostore);
})();
