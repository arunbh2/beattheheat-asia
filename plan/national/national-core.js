// Common Shade: the national workbook's rules, shared by the page (plan/national/national.js), the builder
// (tools/build-national-scaffold.js) and the checks (tools/check-national-scaffold.js, check-national-workbook-ui.js).
// Written first for a city or county team turning a heat plan into budget lines. Everything stays in the reader's browser.
//   clean(state)       keeps only known fields, trims text, keeps numbers that are finite and not negative
//   lineTotal(l)       quantity x unit cost x months (months 1 when blank) for one bottom-up budget line
//   lineSums(a)        the action's capital lines and running lines, added up; null when there are none
//   lifecycle(a)       CAPEX plus yearly OPEX times the years, on the team's own figures; null when a figure is missing
//   perPerson(a)       lifecycle cost divided by the people the team expects to cover
//   range(a)           lifecycle cost at the team's low, central and high figures (central where no low or high is set)
//   sensitivity(a)     how far the lifecycle cost moves when each of the team's figures goes to its low or high
//   cashflow(state)    money out by month and by budget year, from each action's start, build months and running years
//   seasonCrosses(s)   true when the hot season the team names runs across the start of the budget year
//   continuation(a)    years of running cost a grant covers, the years it does not, and the running cost left
//   far(x, ref)        a note when a team figure sits far outside a reference range: shown, never blocking
//   csv(state, tpl)    the budget lines as CSV in Common Shade's layout or a country's published template
//   parse(text)        reads a JSON file exported by this workbook, or says what is wrong with it
//   share(a)/unshare() one action in the address (#a=...), only when it stays short
//   markdown(state, audience)  the per-investment table and an outline for the audience chosen
// No default figures, no conversion between currencies, no payback, NPV, IRR or DSCR, no score and no completeness
// percentage (the owner's decisions, 9 and 11 December 2026).
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.CSNational = make(); })(this, function () {
  "use strict";
  var TYPES = ["reg", "com", "infra", "good"];
  var READY = ["concept", "defined", "ready"];
  var READY_NAME = { concept: "Concept", defined: "Defined project", ready: "Finance-ready" };
  var TYPE_NAME = { reg: "Regulatory or institutional", com: "Commercial, revenue-generating or cost-saving", infra: "Public infrastructure", good: "Public good or social protection" };
  var LINE_KIND = { capital: "Capital (one-off)", running: "Running (recurring)" };
  // the budget and planning integration checklist, in the guide's order
  var CHECK = [
    ["vote", "Vote and programme", "Which budget vote and programme does this action fall under?"],
    ["officer", "Accounting officer", "Who authorises this spending?"],
    ["class", "Capital, recurrent or mixed", "Is it development (capital), recurrent (operating) or mixed, and how is each part funded?"],
    ["delivers", "Who delivers and operates", "Who delivers it, and who runs it afterwards?"],
    ["years", "Multi-year commitment", "Does it span more than one budget cycle, and what commitment does that need?"],
    ["procure", "Procurement route", "Which procurement method applies, and how long does it take?"],
    ["asset", "Asset ownership", "Who holds, registers, insures and maintains what is built?"],
    ["postgrant", "Running costs after a grant ends", "Who funds operations once grant or donor money ends?"]
  ];
  var RACI = [["r", "Responsible"], ["a", "Accountable (one)"], ["c", "Consulted"], ["i", "Informed"]];
  var AUDIENCES = {
    budget: { name: "A budget note for the finance department", parts: ["The action and the heat risk it answers", "Budget vote and programme", "Capital and recurrent costs, by year", "Who delivers and who runs it", "Who funds running costs after any grant", "Procurement and timing", "What is not yet known"] },
    donor: { name: "A concept note for a donor", parts: ["The problem and who it affects", "The action and how it fits the heat plan", "Readiness and what remains to prepare it", "Costs: capital, running costs and lifecycle", "People covered and cost per person covered", "Who is accountable, consulted and informed", "How running costs continue after the grant", "Risks and what is not yet known"] },
    lender: { name: "A brief for a development finance institution", parts: ["The action and its intervention type", "Readiness stage", "Capital and running costs on the team's figures", "Revenue or savings, if any, and who receives them", "What lenders will ask for: net present value, internal rate of return, payback and debt service cover, worked out with them on agreed assumptions", "Asset ownership and who maintains it", "Risks, permits and what is not yet known"] }
  };
  var LENDERS_ASK = "Lenders will usually ask for net present value (NPV), internal rate of return (IRR), payback and the debt service coverage ratio (DSCR). This workbook does not calculate them: they depend on assumptions to agree with the lender.";
  var NO_GUARANTEE = "A prospectus does not guarantee funding.";
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  // ISO 4217 currencies with no minor unit: figures in them are shown in whole units
  var NO_DECIMALS = ["BIF", "CLP", "DJF", "GNF", "ISK", "JPY", "KMF", "KRW", "PYG", "RWF", "UGX", "UYI", "VND", "VUV", "XAF", "XOF", "XPF"];
  // CSV layouts. A column names one field or several merged into one cell (joined with " / "), as a printed
  // template sometimes merges them. Only Common Shade's own layout ships until a country's template is checked.
  var TEMPLATES = {
    common: { name: "Common Shade's layout", note: "Common Shade's own layout. No country budget template was found in the sources read.", cols: [
      ["Action", ["name"]], ["Lever", ["lever"]], ["Legal basis, as the team reads it", ["basis"]], ["Vote and programme", ["check.vote"]],
      ["Budget line", ["line.what"]], ["Capital or running", ["line.kind"]], ["Quantity", ["line.qty"]], ["Unit", ["line.unit"]],
      ["Unit cost", ["line.cost"]], ["Months", ["line.months"]], ["Line total", ["line.total"]], ["Currency", ["currency"]]] }
  };
  var SHARE_MAX = 1800;

  function txt(v, n) { return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n || 400) : ""; }
  function num(v) { var x = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v.replace(/,/g, "")) : NaN; return isFinite(x) && x >= 0 ? x : null; }
  function month(v) { var m = num(v); return m != null && m >= 1 && m <= 12 && Math.floor(m) === m ? m : null; }
  function ym(v) { return typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v.trim()) ? v.trim() : ""; }
  function cleanLine(l) {
    l = l || {};
    return { what: txt(l.what, 160), kind: l.kind === "running" ? "running" : "capital", qty: num(l.qty), unit: txt(l.unit, 40), cost: num(l.cost), months: num(l.months), ref: txt(l.ref, 40) };
  }
  function cleanAction(a) {
    a = a || {};
    var out = { name: txt(a.name, 160), lever: txt(a.lever, 40), type1: TYPES.indexOf(a.type1) >= 0 ? a.type1 : "", type2: TYPES.indexOf(a.type2) >= 0 && a.type2 !== a.type1 ? a.type2 : "",
      ready: READY.indexOf(a.ready) >= 0 ? a.ready : "", capex: num(a.capex), opex: num(a.opex), years: num(a.years), people: num(a.people),
      capex_low: num(a.capex_low), capex_high: num(a.capex_high), opex_low: num(a.opex_low), opex_high: num(a.opex_high),
      basis: txt(a.basis, 400), start: ym(a.start), build: num(a.build), grant_years: num(a.grant_years), grant_note: txt(a.grant_note, 300),
      lines: (Array.isArray(a.lines) ? a.lines : []).slice(0, 30).map(cleanLine), raci: {}, check: {}, note: txt(a.note, 600) };
    RACI.forEach(function (r) { out.raci[r[0]] = txt((a.raci || {})[r[0]], 200); });
    CHECK.forEach(function (c) { out.check[c[0]] = txt((a.check || {})[c[0]], 300); });
    return out;
  }
  function clean(s) {
    s = s && typeof s === "object" ? s : {};
    var pefa = {}; if (s.pefa && typeof s.pefa === "object") Object.keys(s.pefa).slice(0, 12).forEach(function (k) { var v = txt(s.pefa[k], 400); if (v && /^[A-Za-z ,-]{3,80}$/.test(k)) pefa[k] = v; });
    return { country: /^[a-z-]{2,30}$/.test(s.country || "") ? s.country : "", place: txt(s.place, 120), currency: txt(s.currency, 12),
      fy_start: month(s.fy_start), season_from: month(s.season_from), season_to: month(s.season_to), pefa: pefa,
      actions: (Array.isArray(s.actions) ? s.actions : []).slice(0, 40).map(cleanAction) };
  }

  function lineTotal(l) { return l.qty == null || l.cost == null ? null : l.qty * l.cost * (l.months == null || l.months === 0 ? 1 : l.months); }
  function lineSums(a) {
    var out = { capital: null, running: null };
    (a.lines || []).forEach(function (l) { var t = lineTotal(l); if (t == null) return; out[l.kind] = (out[l.kind] || 0) + t; });
    return out.capital == null && out.running == null ? null : out;
  }
  function life(capex, opex, years) { return capex == null || opex == null || years == null ? null : capex + opex * years; }
  function lifecycle(a) { return life(a.capex, a.opex, a.years); }
  function perPerson(a) { var l = lifecycle(a); return l == null || !a.people ? null : l / a.people; }
  function pick(v, c) { return v == null ? c : v; }
  function range(a) {
    var c = lifecycle(a); if (c == null) return null;
    return { low: life(pick(a.capex_low, a.capex), pick(a.opex_low, a.opex), a.years), central: c, high: life(pick(a.capex_high, a.capex), pick(a.opex_high, a.opex), a.years) };
  }
  function sensitivity(a) {
    var c = lifecycle(a); if (c == null) return [];
    var rows = [];
    if (a.capex_low != null || a.capex_high != null) rows.push({ input: "Capital cost", low: life(pick(a.capex_low, a.capex), a.opex, a.years), high: life(pick(a.capex_high, a.capex), a.opex, a.years) });
    if (a.opex_low != null || a.opex_high != null) rows.push({ input: "Running cost a year", low: life(a.capex, pick(a.opex_low, a.opex), a.years), high: life(a.capex, pick(a.opex_high, a.opex), a.years) });
    rows.forEach(function (r) { r.swing = Math.abs(r.high - r.low); });
    return rows.sort(function (x, y) { return y.swing - x.swing; });
  }
  function ymAdd(s, k) { var y = +s.slice(0, 4), m = +s.slice(5, 7) - 1 + k; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + "-" + (m < 9 ? "0" : "") + (m + 1); }
  function fyOf(s, fyStart) {
    var y = +s.slice(0, 4), m = +s.slice(5, 7), f = fyStart || 1;
    if (f === 1) return String(y);
    var start = m >= f ? y : y - 1;
    return start + "-" + String(start + 1).slice(2);
  }
  function cashflow(s) {
    s = clean(s); var cells = {}, months = [];
    s.actions.forEach(function (a) {
      if (!a.start) return;
      var build = Math.max(1, Math.round(a.build || 1));
      if (a.capex != null) for (var i = 0; i < build && i < 120; i++) { var k = ymAdd(a.start, i); cells[k] = (cells[k] || 0) + a.capex / build; }
      if (a.opex != null && a.years) for (var j = 0; j < Math.round(a.years * 12) && build + j < 120; j++) { var r = ymAdd(a.start, build + j); cells[r] = (cells[r] || 0) + a.opex / 12; }
    });
    Object.keys(cells).sort().forEach(function (k) { months.push({ month: k, fy: fyOf(k, s.fy_start), amount: cells[k] }); });
    var by = {}, order = [];
    months.forEach(function (m) { if (!(m.fy in by)) { by[m.fy] = 0; order.push(m.fy); } by[m.fy] += m.amount; });
    return { months: months, years: order.map(function (y) { return { fy: y, amount: by[y] }; }) };
  }
  function seasonMonths(from, to) { var out = []; if (!from || !to) return out; for (var m = from, n = 0; n < 12; n++) { out.push(m); if (m === to) break; m = m % 12 + 1; } return out; }
  function seasonCrosses(s) {
    s = clean(s); if (!s.fy_start || !s.season_from || !s.season_to) return false;
    var ms = seasonMonths(s.season_from, s.season_to), before = s.fy_start === 1 ? 12 : s.fy_start - 1, b = ms.indexOf(before);
    return b >= 0 && ms[b + 1] === s.fy_start;
  }
  function continuation(a) {
    if (a.years == null) return null;
    var g = a.grant_years == null ? 0 : Math.min(a.grant_years, a.years), left = a.years - g;
    return { years: a.years, covered: g, uncovered: left, cost: a.opex == null ? null : a.opex * left };
  }
  function far(x, ref) {
    if (x == null || !ref || ref.low == null || ref.high == null) return "";
    if (x > ref.high * 3) return "This figure is more than three times the highest reference award. It stays as entered; the reference may differ in scope or year.";
    if (x < ref.low / 3) return "This figure is less than a third of the lowest reference award. It stays as entered; the reference may differ in scope or year.";
    return "";
  }
  function decimals(cur) { return NO_DECIMALS.indexOf(String(cur || "").trim().toUpperCase()) >= 0 ? 0 : 2; }
  function fmt(x, cur) { if (x == null) return "not entered"; var d = decimals(cur), r = Math.round(x * Math.pow(10, d)) / Math.pow(10, d); return r.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: 0 }); }
  function cell(v) { return String(v == null || v === "" ? "not entered" : v).replace(/\|/g, "/"); }
  function csvCell(v) { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function field(s, a, l, f) {
    if (f.indexOf("line.") === 0) { if (!l) return ""; var k = f.slice(5); if (k === "total") { var t = lineTotal(l); return t == null ? "" : fmt(t, s.currency).replace(/,/g, ""); } if (k === "kind") return LINE_KIND[l.kind]; return l[k] == null ? "" : l[k]; }
    if (f.indexOf("check.") === 0) return a.check[f.slice(6)];
    if (f === "currency") return s.currency;
    return a[f] == null ? "" : a[f];
  }
  function csv(s, tpl) {
    s = clean(s); var T = TEMPLATES[tpl] || TEMPLATES.common, rows = [T.cols.map(function (c) { return c[0]; })];
    s.actions.forEach(function (a) {
      (a.lines.length ? a.lines : [null]).forEach(function (l) {
        rows.push(T.cols.map(function (c) { return c[1].map(function (f) { return field(s, a, l, f); }).filter(function (v) { return v !== "" && v != null; }).join(" / "); }));
      });
    });
    return rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n") + "\r\n";
  }
  function parse(text) {
    var d; try { d = JSON.parse(text); } catch (e) { return { error: "This file is not JSON. Choose a file downloaded from this workbook." }; }
    if (!d || typeof d !== "object" || !Array.isArray(d.actions)) return { error: "This JSON file has no list of actions, so it was not made by this workbook." };
    return { state: clean(d) };
  }
  function b64(s) { return typeof btoa === "function" ? btoa(unescape(encodeURIComponent(s))) : Buffer.from(s, "utf8").toString("base64"); }
  function unb64(s) { return typeof atob === "function" ? decodeURIComponent(escape(atob(s))) : Buffer.from(s, "base64").toString("utf8"); }
  function share(a) {
    var t = b64(JSON.stringify(cleanAction(a))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return t.length <= SHARE_MAX ? t : null;
  }
  function unshare(t) {
    if (typeof t !== "string" || !/^[A-Za-z0-9_-]{4,2000}$/.test(t)) return null;
    try { return cleanAction(JSON.parse(unb64(t.replace(/-/g, "+").replace(/_/g, "/")))); } catch (e) { return null; }
  }
  function markdown(s, audience) {
    s = clean(s); var c = s.currency, cur = c ? " (" + c + ")" : "", A = AUDIENCES[audience] || AUDIENCES.budget, L = [];
    L.push("# Heat plan actions" + (s.place ? ": " + s.place : ""), "", "Figures are the team's own" + (c ? ", in " + c : "") + ". Nothing here is converted between currencies. " + NO_GUARANTEE, "");
    L.push("| Action | Lever | Type | Readiness | CAPEX" + cur + " | OPEX a year" + cur + " | Years | Lifecycle cost" + cur + " | Low to high" + cur + " | People covered | Cost per person covered" + cur + " |", "|---|---|---|---|---|---|---|---|---|---|---|");
    s.actions.forEach(function (a) {
      var r = range(a);
      L.push("| " + [cell(a.name), cell(a.lever), cell(a.type1 ? TYPE_NAME[a.type1] + (a.type2 ? " / " + TYPE_NAME[a.type2] : "") : ""), cell(READY_NAME[a.ready]), fmt(a.capex, c), fmt(a.opex, c), fmt(a.years), fmt(lifecycle(a), c), r && (r.low !== r.central || r.high !== r.central) ? fmt(r.low, c) + " to " + fmt(r.high, c) : "not entered", fmt(a.people), fmt(perPerson(a), c)].join(" | ") + " |");
    });
    L.push("", "Public-good actions are not judged against revenue-generating ones: their value is in cost per person covered and what they prevent, not in cash to repay debt.", "", LENDERS_ASK, "");
    var cf = cashflow(s);
    if (cf.years.length) {
      L.push("## Money out by budget year" + cur, "", "| Budget year | Amount |", "|---|---|");
      cf.years.forEach(function (y) { L.push("| " + y.fy + " | " + fmt(y.amount, c) + " |"); });
      L.push("");
      if (seasonCrosses(s)) L.push("The hot season the team named runs across the start of the budget year, so one season's spending sits in two budget years.", "");
    }
    L.push("## " + A.name, "");
    s.actions.forEach(function (a, i) {
      L.push("### " + (i + 1) + ". " + (a.name || "Untitled action"), "");
      A.parts.forEach(function (p) { L.push("- " + p + ":"); });
      if (a.basis) L.push("", "Legal basis, as the team reads it: " + a.basis);
      if (a.lines.length) {
        L.push("", "| Budget line | Capital or running | Quantity | Unit | Unit cost" + cur + " | Months | Total" + cur + " |", "|---|---|---|---|---|---|---|");
        a.lines.forEach(function (l) { L.push("| " + [cell(l.what), LINE_KIND[l.kind], fmt(l.qty), cell(l.unit), fmt(l.cost, c), l.months == null ? "1" : fmt(l.months), fmt(lineTotal(l), c)].join(" | ") + " |"); });
      }
      var k = continuation(a);
      if (k) L.push("", "Running costs: " + fmt(k.covered) + " of " + fmt(k.years) + " years covered by a grant, as the team expects; " + fmt(k.uncovered) + " not covered" + (k.cost != null ? " (" + fmt(k.cost, c) + (c ? " " + c : "") + " of running cost)" : "") + "." + (a.grant_note ? " " + a.grant_note : ""));
      L.push("", "Budget and planning integration:");
      CHECK.forEach(function (x) { L.push("- " + x[1] + ": " + (a.check[x[0]] || "not entered")); });
      L.push("", "Roles:");
      RACI.forEach(function (r) { L.push("- " + r[1] + ": " + (a.raci[r[0]] || "not entered")); });
      L.push("");
    });
    var P = Object.keys(s.pefa);
    if (P.length) { L.push("## Questions on how public finance treats heat (the team's notes)", ""); P.forEach(function (k) { L.push("- " + k + ": " + s.pefa[k]); }); L.push("", "Nothing here is scored."); }
    return L.join("\n");
  }
  return { TYPES: TYPES, TYPE_NAME: TYPE_NAME, READY: READY, READY_NAME: READY_NAME, LINE_KIND: LINE_KIND, CHECK: CHECK, RACI: RACI, AUDIENCES: AUDIENCES, LENDERS_ASK: LENDERS_ASK, NO_GUARANTEE: NO_GUARANTEE,
    MONTHS: MONTHS, TEMPLATES: TEMPLATES, SHARE_MAX: SHARE_MAX, clean: clean, cleanAction: cleanAction, cleanLine: cleanLine, lineTotal: lineTotal, lineSums: lineSums, lifecycle: lifecycle, perPerson: perPerson,
    range: range, sensitivity: sensitivity, cashflow: cashflow, fyOf: fyOf, seasonCrosses: seasonCrosses, continuation: continuation, far: far, decimals: decimals, fmt: fmt, csv: csv, parse: parse,
    share: share, unshare: unshare, markdown: markdown };
});
