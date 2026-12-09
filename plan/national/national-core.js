// Common Shade: the national workbook's rules, shared by the page (plan/national/national.js), the builder
// (tools/build-national-scaffold.js) and the check (tools/check-national-scaffold.js). Written first for a city or
// county team turning a heat plan into budget lines. Everything stays in the reader's browser.
//   clean(state)      keeps only known fields, trims text, keeps numbers that are finite and not negative
//   lifecycle(a)      CAPEX plus yearly OPEX times the years, on the team's own figures; null when a figure is missing
//   perPerson(a)      lifecycle cost divided by the people the team expects to cover; null when either is missing
//   markdown(state, audience)  the per-investment table and an outline for the audience chosen
// No default figures, no conversion between currencies, no payback, NPV, IRR or DSCR, no score and no completeness
// percentage (the owner's decision, 9 December 2026).
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.CSNational = make(); })(this, function () {
  "use strict";
  var TYPES = ["reg", "com", "infra", "good"];
  var READY = ["concept", "defined", "ready"];
  var READY_NAME = { concept: "Concept", defined: "Defined project", ready: "Finance-ready" };
  var TYPE_NAME = { reg: "Regulatory or institutional", com: "Commercial, revenue-generating or cost-saving", infra: "Public infrastructure", good: "Public good or social protection" };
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

  function txt(v, n) { return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n || 400) : ""; }
  function num(v) { var x = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v.replace(/,/g, "")) : NaN; return isFinite(x) && x >= 0 ? x : null; }
  function cleanAction(a) {
    a = a || {};
    var out = { name: txt(a.name, 160), lever: txt(a.lever, 40), type1: TYPES.indexOf(a.type1) >= 0 ? a.type1 : "", type2: TYPES.indexOf(a.type2) >= 0 && a.type2 !== a.type1 ? a.type2 : "",
      ready: READY.indexOf(a.ready) >= 0 ? a.ready : "", capex: num(a.capex), opex: num(a.opex), years: num(a.years), people: num(a.people), raci: {}, check: {}, note: txt(a.note, 600) };
    RACI.forEach(function (r) { out.raci[r[0]] = txt((a.raci || {})[r[0]], 200); });
    CHECK.forEach(function (c) { out.check[c[0]] = txt((a.check || {})[c[0]], 300); });
    return out;
  }
  function clean(s) {
    s = s && typeof s === "object" ? s : {};
    return { country: /^[a-z-]{2,30}$/.test(s.country || "") ? s.country : "", place: txt(s.place, 120), currency: txt(s.currency, 12), actions: (Array.isArray(s.actions) ? s.actions : []).slice(0, 40).map(cleanAction) };
  }
  function lifecycle(a) { return a.capex == null || a.opex == null || a.years == null ? null : a.capex + a.opex * a.years; }
  function perPerson(a) { var l = lifecycle(a); return l == null || !a.people ? null : l / a.people; }
  function fmt(x) { if (x == null) return "not entered"; var r = Math.round(x * 100) / 100; return r.toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  function cell(v) { return String(v == null || v === "" ? "not entered" : v).replace(/\|/g, "/"); }
  function markdown(s, audience) {
    s = clean(s); var cur = s.currency ? " (" + s.currency + ")" : "", A = AUDIENCES[audience] || AUDIENCES.budget, L = [];
    L.push("# Heat plan actions" + (s.place ? ": " + s.place : ""), "", "Figures are the team's own" + (s.currency ? ", in " + s.currency : "") + ". Nothing here is converted between currencies. " + NO_GUARANTEE, "");
    L.push("| Action | Lever | Type | Readiness | CAPEX" + cur + " | OPEX a year" + cur + " | Years | Lifecycle cost" + cur + " | People covered | Cost per person covered" + cur + " |", "|---|---|---|---|---|---|---|---|---|---|");
    s.actions.forEach(function (a) {
      L.push("| " + [cell(a.name), cell(a.lever), cell(a.type1 ? TYPE_NAME[a.type1] + (a.type2 ? " / " + TYPE_NAME[a.type2] : "") : ""), cell(READY_NAME[a.ready]), fmt(a.capex), fmt(a.opex), fmt(a.years), fmt(lifecycle(a)), fmt(a.people), fmt(perPerson(a))].join(" | ") + " |");
    });
    L.push("", "Public-good actions are not judged against revenue-generating ones: their value is in cost per person covered and what they prevent, not in cash to repay debt.", "", LENDERS_ASK, "", "## " + A.name, "");
    s.actions.forEach(function (a, i) {
      L.push("### " + (i + 1) + ". " + (a.name || "Untitled action"), "");
      A.parts.forEach(function (p) { L.push("- " + p + ":"); });
      L.push("", "Budget and planning integration:");
      CHECK.forEach(function (c) { L.push("- " + c[1] + ": " + (a.check[c[0]] || "not entered")); });
      L.push("", "Roles:");
      RACI.forEach(function (r) { L.push("- " + r[1] + ": " + (a.raci[r[0]] || "not entered")); });
      L.push("");
    });
    return L.join("\n");
  }
  return { TYPES: TYPES, TYPE_NAME: TYPE_NAME, READY: READY, READY_NAME: READY_NAME, CHECK: CHECK, RACI: RACI, AUDIENCES: AUDIENCES, LENDERS_ASK: LENDERS_ASK, NO_GUARANTEE: NO_GUARANTEE, clean: clean, lifecycle: lifecycle, perPerson: perPerson, fmt: fmt, markdown: markdown };
});
