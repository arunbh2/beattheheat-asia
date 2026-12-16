/* Common Shade: the Heat Finance Lab, the six teaching cases as project documents (window.CS_C2C_CASES; module.exports in Node).
   These are the "Check the maths" fixtures: invented arithmetic exercises in INR, five equal annual periods plus year
   zero, year-end flows, constant illustrative prices, an 8% real discount rate, no tax, residual, inflation or working
   capital. They are not local prices, benchmarks, lender terms or recommended designs. Each document is data only:
   inputs by stable id, line items that multiply inputs, scenarios as override maps. The engine (c2c-core.js) computes
   every result from them; nothing here holds an answer. The independent expected values live in
   research/2026-12/climate-to-capital/fixtures/ and in tools/check-heat-finance-lab.js, never in this file. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_C2C_CASES = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var FX = "fixture";
  function inp(id, label, unit, value, note) { return { id: id, label: label, unit: unit, value: value, fictional: true, status: FX, source: "Check the maths fixture (invented)", note: note || "" }; }
  var common = function () { return [inp("horizon", "Horizon", "years", 5, "Five equal annual periods after year zero."), inp("rate", "Discount rate (real)", "per year", 0.08, "An illustrative real rate for the exercise, not a recommended hurdle.")]; };
  function doc(o) { o.format = "common-shade-heat-finance-lab"; o.version = 1; o.mode = "fixture"; o.currency = "INR"; o.priceDate = "Constant illustrative prices"; o.jurisdiction = "Fictional"; return o; }

  var CASES = {};
  // B1 market: shared costs and public goods
  CASES.market = doc({ id: "market", caseId: "market", title: "Heat-resilient municipal markets", entity: "city", decision: "Who will pay to keep shade, water and rest points working after the first summer?",
    boundary: "The city's incremental cash for the market works before budget allocations.",
    inputs: common().concat([
      inp("stalls", "Occupied stalls", "stalls", 500), inp("capShade", "Shade structures", "INR at t0", 800000), inp("capWater", "Drinking water points", "INR at t0", 250000), inp("capWorks", "Rest points and works", "INR at t0", 150000),
      inp("opex", "Routine operations, repairs and water", "INR a year", 180000), inp("budget", "Annual operations budget line", "INR a year", 120000),
      inp("stewardPaid", "Stewardship paid (1) or assumed free (0)", "switch", 0, "The design needs stewards; the base assumes their time is unpaid."), inp("stewardCost", "Paid stewardship", "INR a year", 60000),
      inp("collection", "Share of stalls that pay", "share", 1), inp("months", "Months a year", "months", 12),
      inp("stewardHours", "Unpaid stewardship hours a day", "hours", 2, "Illustrative: who gives this time is the question."), inp("stewardDays", "Trading days a year", "days", 300), inp("stewardPeople", "Vendors who take turns", "people", 4)]),
    items: [
      { id: "shade", label: "Shade structures", ledger: "city", kind: "capex", f: ["capShade"], sign: -1, years: "t0" },
      { id: "water", label: "Drinking water points", ledger: "city", kind: "capex", f: ["capWater"], sign: -1, years: "t0" },
      { id: "works", label: "Rest points and works", ledger: "city", kind: "capex", f: ["capWorks"], sign: -1, years: "t0" },
      { id: "ops", label: "Routine operations, repairs and water", ledger: "city", kind: "opex", f: ["opex"], sign: -1, years: "ops" },
      { id: "steward", label: "Paid stewardship", ledger: "city", kind: "opex", f: ["stewardPaid", "stewardCost"], sign: -1, years: "ops" },
      { id: "budgetLine", label: "Operations budget line", ledger: "city", kind: "budget", f: ["budget"], sign: 1, years: "ops" }],
    scenarios: [{ id: "base", label: "Base: stewards assumed free", overrides: {}, frozen: true },
      { id: "paid", label: "Paid stewardship", overrides: { stewardPaid: 1 }, rationale: "The design needs stewards whose time was assumed free.", frozen: true },
      { id: "collect80", label: "Paid stewardship, 80% of stalls pay", overrides: { stewardPaid: 1, collection: 0.8 }, frozen: true }] });
  // B2 school: economic appraisal
  CASES.school = doc({ id: "school", caseId: "school", title: "Passive cooling in government schools", entity: "authority", outcome: "pupilHours", decision: "Which mix of roof treatment, window shade and room changes is worth a public budget request?",
    boundary: "The school authority's incremental cash; pupil-hours counted in physical units, never as money.",
    inputs: common().concat([inp("capex", "Initial outlay", "INR at t0", 900000), inp("upkeep", "Incremental upkeep", "INR a year", 30000), inp("savings", "Avoided electricity bills", "INR a year", 60000, "Only if baseline use and who pays the bill justify it."),
      inp("savingsOn", "Bill savings counted (1) or not (0)", "switch", 1), inp("hours", "Additional pupil-hours meeting the project's comfort criterion", "pupil-hours a year", 12000)]),
    items: [{ id: "build", label: "Roof treatment, window shade and room changes", ledger: "authority", kind: "capex", f: ["capex"], sign: -1, years: "t0" },
      { id: "upkeep", label: "Upkeep", ledger: "authority", kind: "opex", f: ["upkeep"], sign: -1, years: "ops" },
      { id: "bills", label: "Avoided electricity bills", ledger: "authority", kind: "saving", f: ["savings", "savingsOn"], sign: 1, years: "ops" },
      { id: "pupilHours", label: "Additional pupil-hours", ledger: "authority", kind: "outcome", f: ["hours"], sign: 1, years: "ops", unit: "pupil-hours" }],
    scenarios: [{ id: "base", label: "Base: bill savings counted", overrides: {}, frozen: true }, { id: "nosave", label: "No bill savings", overrides: { savingsOn: 0 }, frozen: true }] });
  // B3 storage: enterprise and utilisation
  CASES.storage = doc({ id: "storage", caseId: "storage", title: "Solar-powered agricultural cold storage", entity: "coop", decision: "Can the cooperative's storage service carry a loan, and at what use?",
    boundary: "The cooperative's unlevered operating cash; the loan is shown beside it.",
    inputs: common().concat([inp("capex", "Cold room, solar and batteries", "INR at t0", 2000000), inp("capacity", "Billable capacity", "crate-days a year", 20000), inp("util", "Utilisation", "share", 0.65),
      inp("price", "Price", "INR per crate-day", 100), inp("varCost", "Variable cost", "INR per used crate-day", 30), inp("fixed", "Fixed cash costs", "INR a year", 310000),
      inp("loan", "Loan", "INR", 1200000), inp("loanRate", "Illustrative fixed interest rate", "per year", 0.10), inp("loanTerm", "Repayment term", "years", 4), inp("equity", "Members' equity", "INR", 800000)]),
    items: [{ id: "build", label: "Cold room, solar and batteries", ledger: "coop", kind: "capex", f: ["capex"], sign: -1, years: "t0" },
      { id: "sales", label: "Storage sales", ledger: "coop", kind: "revenue", f: ["capacity", "util", "price"], sign: 1, years: "ops" },
      { id: "variable", label: "Variable costs", ledger: "coop", kind: "opex", f: ["capacity", "util", "varCost"], sign: -1, years: "ops" },
      { id: "fixedCost", label: "Fixed cash costs", ledger: "coop", kind: "opex", f: ["fixed"], sign: -1, years: "ops" }],
    debt: { principal: "loan", rate: "loanRate", term: "loanTerm", method: "equal-principal" },
    scenarios: [{ id: "base", label: "65% utilisation", overrides: {}, frozen: true }, { id: "low", label: "40% utilisation", overrides: { util: 0.40 }, frozen: true }] });
  // B4 factory: operational savings
  CASES.factory = doc({ id: "factory", caseId: "factory", title: "Factory heat and productivity", entity: "factory", decision: "Envelope upgrade and ventilation, or a lower-cost shift and process redesign?",
    boundary: "The factory's incremental cash from verified savings, as assumed for the exercise.",
    inputs: common().concat([inp("capex", "Envelope upgrade and ventilation", "INR at t0", 1200000), inp("savings", "Cash savings (verified as assumed)", "INR a year", 300000), inp("service", "Service costs", "INR a year", 60000),
      inp("replacement", "Fan and controller replacement", "INR in year 3", 120000), inp("replOn", "Replacement counted (1) or omitted (0)", "switch", 1)]),
    items: [{ id: "build", label: "Envelope upgrade and ventilation", ledger: "factory", kind: "capex", f: ["capex"], sign: -1, years: "t0" },
      { id: "save", label: "Cash savings", ledger: "factory", kind: "saving", f: ["savings"], sign: 1, years: "ops" },
      { id: "serv", label: "Service costs", ledger: "factory", kind: "opex", f: ["service"], sign: -1, years: "ops" },
      { id: "repl", label: "Replacement at the end of year 3", ledger: "factory", kind: "replacement", f: ["replacement", "replOn"], sign: -1, years: [3] }],
    scenarios: [{ id: "base", label: "Replacement counted", overrides: {}, frozen: true }, { id: "norepl", label: "Replacement wrongly omitted", overrides: { replOn: 0 }, frozen: true }] });
  // B5 housing: split incentives
  CASES.housing = doc({ id: "housing", caseId: "housing", title: "Affordable cooling for low-income housing", entity: "owner", decision: "Who pays for cooling a rented block, and who keeps the saving?",
    boundary: "The owner's incremental cash; tenants and the public ledger beside it.",
    inputs: common().concat([inp("households", "Households", "homes", 50), inp("capex", "Owner's investment", "INR at t0", 1000000), inp("upkeep", "Owner's upkeep", "INR a year", 40000),
      inp("saving", "Tenant's hypothetical bill saving", "INR per home a month", 150), inp("fee", "Cooling fee", "INR per home a month", 100), inp("feeOn", "Fee charged (1) or not (0)", "switch", 0),
      inp("collection", "Share of fees collected", "share", 1), inp("months", "Months a year", "months", 12)]),
    items: [{ id: "build", label: "Roof, shade and fans", ledger: "owner", kind: "capex", f: ["capex"], sign: -1, years: "t0" },
      { id: "upkeep", label: "Upkeep", ledger: "owner", kind: "opex", f: ["upkeep"], sign: -1, years: "ops" },
      { id: "feeIn", label: "Cooling fee received", ledger: "owner", kind: "transfer", pair: "fee", f: ["fee", "feeOn", "households", "months", "collection"], sign: 1, years: "ops" },
      { id: "feeOut", label: "Cooling fee paid", ledger: "tenants", kind: "transfer", pair: "fee", f: ["fee", "feeOn", "households", "months", "collection"], sign: -1, years: "ops" },
      { id: "billSave", label: "Bill saving", ledger: "tenants", kind: "saving", f: ["saving", "households", "months"], sign: 1, years: "ops" }],
    scenarios: [{ id: "base", label: "Owner, no fee", overrides: {}, frozen: true }, { id: "fee", label: "Owner with fee", overrides: { feeOn: 1 }, frozen: true }] });
  // B6 warning and income protection: public finance and risk transfer
  CASES.warning = doc({ id: "warning", caseId: "warning", title: "Heat early warning and income protection", entity: "public", decision: "Funded preparedness, a reserve, or a layered arrangement with risk transfer?",
    boundary: "The public programme's cash before allocations. Payouts to workers are not programme revenue.",
    inputs: common().concat([inp("capex", "Set-up", "INR at t0", 500000), inp("ops", "Communication, drills and delivery", "INR a year", 80000), inp("premium", "Hypothetical risk-transfer premium", "INR a year", 120000, "Not an offer or a quote."),
      inp("premiumFactor", "Premium change", "multiplier", 1), inp("allocation", "Annual allocation", "INR a year", 160000)]),
    items: [{ id: "setup", label: "Set-up", ledger: "public", kind: "capex", f: ["capex"], sign: -1, years: "t0" },
      { id: "delivery", label: "Communication, drills and delivery", ledger: "public", kind: "opex", f: ["ops"], sign: -1, years: "ops" },
      { id: "prem", label: "Risk-transfer premium", ledger: "public", kind: "opex", f: ["premium", "premiumFactor"], sign: -1, years: "ops" },
      { id: "alloc", label: "Annual allocation", ledger: "public", kind: "budget", f: ["allocation"], sign: 1, years: "ops" }],
    scenarios: [{ id: "base", label: "Public cost", overrides: {}, frozen: true }, { id: "premium", label: "Premium up 25%", overrides: { premiumFactor: 1.25 }, frozen: true }] });

  var ORDER = ["market", "school", "storage", "factory", "housing", "warning"];
  // a blank project: the same structure with nothing filled in, so no illustrative value travels into a user's work
  function blank(id) {
    return { format: "common-shade-heat-finance-lab", version: 1, id: id || "my-project", mode: "own", title: "", currency: "INR", priceDate: "", jurisdiction: "", boundary: "", decision: "", entity: "entity",
      inputs: [{ id: "horizon", label: "Horizon", unit: "years", value: null, status: "draft" }, { id: "rate", label: "Discount rate", unit: "per year", value: null, status: "draft" }],
      items: [], scenarios: [{ id: "base", label: "Base", overrides: {} }], actors: [], risks: [], indicators: [], ai: [], challenges: [], memo: {}, revisions: [] };
  }
  function get(id) { return CASES[id] ? JSON.parse(JSON.stringify(CASES[id])) : null; }
  return { ORDER: ORDER, get: get, blank: blank };
});
