// Common Shade: the heat insurance domain functions (briefs/heat-insurance-brief.md, sections 15 to 18). Pure, typed by
// JSDoc and validated, shared by the tools page (heat-insurance/tools.js), tools/check-heat-insurance.js and a future
// MCP adapter (docs/mcp/heat-insurance-tools.md), so every surface uses the same logic and evidence.
// What these functions never do: bind cover, quote a premium, approve a product, give a "safe product" score, accept
// personal data, or present an illustration as a forecast. Every result carries its assumptions and limitations.
(function (root) {
  "use strict";
  const VERSION = "1.0.0";
  const NOTE = "Illustrative only: not a quote, an offer, a forecast or a validated product. Insurer, actuarial, legal and community decisions are still required.";
  const isNum = v => typeof v === "number" && isFinite(v);
  const err = (code, message) => ({ ok: false, error: { code, message } });

  /**
   * simulate_illustrative_payouts: apply contract parameters to a daily series.
   * @param {{date:string, value:(number|null)}[]} series  one value per day, in the units of params.units; null = missing
   * @param {object} p  { threshold:number, comparison:">"|">=", min_days:int>=1, payout_per_event:number, payout_per_extra_day?:number,
   *   max_events?:int, aggregate_cap?:number, coverage_start?:"YYYY-MM-DD", coverage_end?:"YYYY-MM-DD", missing:"break"|"skip", currency:string, units:string, rounding?:int }
   * Rules (stated in every result): an event starts when min_days consecutive days meet the comparison inside the coverage
   * period; it continues while days keep meeting it; it ends at the first day that does not; a new event needs that reset.
   * missing="break" ends a run at a missing day; "skip" ignores the missing day without ending or counting it.
   * Payout per event = payout_per_event + payout_per_extra_day x (days beyond min_days), then max_events and the
   * aggregate cap apply in date order. Amounts are rounded to `rounding` decimals at the end, not per day.
   */
  function simulatePayouts(series, p) {
    if (!Array.isArray(series) || !series.length) return err("no_series", "A daily series is required.");
    if (!p || !isNum(p.threshold) || !(p.comparison === ">" || p.comparison === ">=") || !(Number.isInteger(p.min_days) && p.min_days >= 1) || !isNum(p.payout_per_event) || p.payout_per_event < 0)
      return err("bad_parameters", "threshold (number), comparison ('>' or '>='), min_days (integer of at least 1) and payout_per_event (non-negative number) are required.");
    if (!(p.missing === "break" || p.missing === "skip")) return err("bad_parameters", "missing must be 'break' or 'skip'.");
    const inCover = d => (!p.coverage_start || d >= p.coverage_start) && (!p.coverage_end || d <= p.coverage_end);
    const meets = v => p.comparison === ">" ? v > p.threshold : v >= p.threshold;
    const rows = series.filter(r => r && r.date && inCover(r.date)).sort((a, b) => a.date < b.date ? -1 : 1);
    const events = []; let run = [], missingDays = 0;
    const close = () => { if (run.length >= p.min_days) events.push({ start: run[0].date, end: run[run.length - 1].date, days: run.length, peak: Math.max(...run.map(r => r.value)) }); run = []; };
    rows.forEach(r => {
      if (r.value == null || !isNum(r.value)) { missingDays++; if (p.missing === "break") close(); return; }
      if (meets(r.value)) run.push(r); else close();
    });
    close();
    let paid = 0, count = 0; const per = p.payout_per_extra_day || 0, dec = Number.isInteger(p.rounding) ? p.rounding : 2;
    events.forEach(e => {
      let amt = p.payout_per_event + per * Math.max(0, e.days - p.min_days), why = "";
      if (Number.isInteger(p.max_events) && count >= p.max_events) { amt = 0; why = "beyond the maximum number of events"; }
      if (isNum(p.aggregate_cap) && paid + amt > p.aggregate_cap) { amt = Math.max(0, p.aggregate_cap - paid); why = why || "aggregate cap reached"; }
      if (amt > 0) count++; paid += amt; e.payout = Math.round(amt * 10 ** dec) / 10 ** dec; if (why) e.limited_by = why;
    });
    return { ok: true, version: VERSION, currency: p.currency || "unspecified", units: p.units || "unspecified", events, total: Math.round(paid * 10 ** dec) / 10 ** dec, days_in_cover: rows.length, missing_days: missingDays,
      assumptions: [`comparison: value ${p.comparison} ${p.threshold} ${p.units || ""}`.trim(), `an event needs ${p.min_days} consecutive qualifying days and ends at the first day that does not qualify`, `missing days: ${p.missing}`, "max events and aggregate cap applied in date order", `rounded to ${dec} decimals at the end`],
      limitations: [NOTE, "A contract settles on a named dataset, location and time zone; this applies the rules to whatever series it is given.", "No observed loss data: this shows payout behaviour only, not basis risk or welfare impact."] };
  }

  /**
   * basis_risk_demo: set an explicitly synthetic (or user-supplied) daily loss series beside simulated payouts.
   * Returns days with loss but no payout window, payouts on days without loss, and loss left unpaid. It never claims to
   * measure real basis risk.
   */
  function basisRisk(series, losses, p) {
    const sim = simulatePayouts(series, p); if (!sim.ok) return sim;
    const L = {}; (losses || []).forEach(l => { if (l && l.date && isNum(l.loss)) L[l.date] = l.loss; });
    const covered = new Set(); sim.events.forEach(e => series.forEach(r => { if (r.date >= e.start && r.date <= e.end) covered.add(r.date); }));
    const lossDays = Object.keys(L).filter(d => L[d] > 0), unpaid = lossDays.filter(d => !covered.has(d));
    const totalLoss = lossDays.reduce((a, d) => a + L[d], 0), unpaidLoss = unpaid.reduce((a, d) => a + L[d], 0);
    return { ok: true, version: VERSION, events: sim.events, total_payout: sim.total, loss_days: lossDays.length, loss_days_without_payout: unpaid.length, total_loss: Math.round(totalLoss * 100) / 100, loss_outside_payout_windows: Math.round(unpaidLoss * 100) / 100,
      payout_days_without_loss: [...covered].filter(d => !(L[d] > 0)).length, data_kind: "synthetic or user-supplied; not observed",
      limitations: [NOTE, "Real basis risk can only be assessed against observed losses for the people insured; this demonstrates the idea on the series given.", ...sim.limitations.slice(1)] };
  }

  // design-gap checks: documented / missing / uncertain / needs professional review, each with its reason. Never a score.
  const CHECKS = [
    ["beneficiaries", "Who the cover is for", c => c.beneficiaries ? "documented" : "missing", "Name the people insured and how they are reached."],
    ["loss", "The loss or disruption addressed", c => c.loss ? (/(health|medical|illness)/i.test(c.loss) ? "needs professional review" : "documented") : "missing", "Health losses need medical and regulatory review before an index is chosen."],
    ["timing", "When the money is needed", c => c.timing ? "documented" : "missing", "Payment timing decides whether money arrives while it helps."],
    ["premium_payer", "Who pays the premium", c => c.premium_payer ? (/(donor|grant|subsid)/i.test(c.premium_payer) ? "uncertain" : "documented") : "missing", "Donor-paid premiums need a plan for after the grant ends."],
    ["loss_data", "Exposure or loss data available", c => c.loss_data ? "documented" : "missing", "Without observed loss data, basis risk cannot be assessed."],
    ["index", "Candidate index and why it may fit", c => c.index ? (c.index_reason ? "uncertain" : "missing") : "missing", "An index needs evidence that it moves with the loss for these people, in this place and season."],
    ["dataset", "Dataset that would settle the contract", c => c.dataset ? (/(era5|reanalysis|nasa power|satellite|land surface)/i.test(c.dataset) ? "needs professional review" : "uncertain") : "missing", "Reanalysis or satellite data are not direct local observations; latency, revisions and licensing need checking."],
    ["distribution", "Distribution and payment route", c => c.distribution ? (/(bank|mobile|wallet|cash)/i.test(c.distribution) ? "documented" : "uncertain") : "missing", "People without a bank account or smartphone need a route that reaches them."],
    ["complaints", "Complaints and redress", c => c.complaints ? "documented" : "missing", "A route to question a trigger decision or a missed payment."],
    ["existing_protection", "Existing protection and adaptation", c => c.existing_protection ? "documented" : "missing", "Insurance sits beside paid rest, social protection and cooling; it does not replace them."],
    ["jurisdiction", "Jurisdiction and regulatory review", c => c.geography ? "needs professional review" : "missing", "Product filing, intermediaries, group policies and consumer rules differ by jurisdiction."]
  ];
  /** assess_design_gaps(structured_concept) -> [{field, label, status, reason}] */
  function assessDesignGaps(c) {
    c = c || {};
    return { ok: true, version: VERSION, checks: CHECKS.map(([field, label, f, reason]) => ({ field, label, status: f(c), reason })), note: "Not a compliance certification and not a score.", limitations: [NOTE] };
  }

  /** build_product_concept_brief(structured_inputs) -> a research and design brief with a term-sheet outline; unsupported fields stay blank */
  function buildConceptBrief(c, precedents) {
    c = c || {}; const g = assessDesignGaps(c).checks, blank = "[to be decided: not supported by the inputs]";
    return { ok: true, version: VERSION, title: `Research and design brief: ${c.beneficiaries || "beneficiaries to be defined"}${c.geography ? `, ${c.geography}` : ""}`,
      sections: [
        { h: "Problem and beneficiaries", items: [c.beneficiaries || blank, c.loss || blank, c.timing ? `Money needed: ${c.timing}` : blank] },
        { h: "Candidate design options and trade-offs", items: [c.index ? `Candidate index: ${c.index}${c.index_reason ? ` (${c.index_reason})` : ""}` : blank, "A single-day trigger pays more often but may pay when no loss occurs; a multi-day trigger pays less often and can miss short shocks.", "A fixed payout is simple to explain; a tiered payout tracks severity but is harder to communicate."] },
        { h: "Documented precedents to read", items: (precedents || []).length ? precedents.map(p => `${p.name} (${p.status})`) : ["See /paying-when-heat-strikes/insurance/products/ for documented products."] },
        { h: "Data requirements and gaps", items: [c.dataset || blank, c.loss_data || "Observed loss data: none named", "Publication delay, revisions, licensing and a fallback source"] },
        { h: "Basis-risk questions", items: ["Where and when is the index measured, and where do the people insured work and live?", "Which losses happen indoors, at night or outside the season?", "What happens to someone who loses income when the index does not trigger?"] },
        { h: "Funding and delivery", items: [c.premium_payer ? `Premium paid by: ${c.premium_payer}` : blank, c.distribution || blank, "What happens to premiums and payments when a grant ends?"] },
        { h: "Community co-design questions", items: ["Who decided what loss matters, and how were the people insured involved?", "Can the people insured understand when it pays, and how to complain?", "Who controls the money when it arrives?"] },
        { h: "Evaluation plan", items: ["Coverage, trigger activation, payment approved, money received and timing, measured separately", "Adequacy against loss; whether people could reduce exposure; health, debt and income with a comparison group", "Renewal, trust and affordability"] },
        { h: "Jurisdiction-specific review", items: [c.geography ? `Regulatory review for ${c.geography}: product filing, intermediaries, group policy, consumer disclosure and complaints, data protection` : blank] }
      ],
      term_sheet: { insured_population: c.beneficiaries || blank, policyholder: blank, premium_payer: c.premium_payer || blank, coverage_period: blank, index: c.index || blank, dataset: c.dataset || blank, threshold: blank, duration_rule: blank, payout_structure: blank, limits: blank, exclusions: blank, payment_route: c.distribution || blank, complaints: c.complaints || blank, insurer: blank, reinsurer: blank },
      gaps: g, decisions_still_required: ["Insurer and reinsurer underwriting", "Actuarial pricing (no premium is given here)", "Legal and regulatory approval in the jurisdiction", "Community agreement on design and governance"],
      limitations: [NOTE, "Built only from the inputs given; nothing here is ready to sell."] };
  }

  // search, get and compare over the published records (products.json)
  /** search_insurance_programmes(products, filters {country, status, category, text}) */
  function search(products, f) {
    f = f || {}; const t = (f.text || "").toLowerCase();
    return { ok: true, version: VERSION, results: (products || []).filter(p => (!f.country || (p.countries || []).includes(f.country)) && (!f.status || p.status === f.status) && (!f.category || p.category === f.category) && (!t || JSON.stringify([p.name, p.target_group, p.hazard]).toLowerCase().includes(t)))
      .map(p => ({ id: p.id, name: p.name, status: p.status, category: p.category, countries: p.countries, evidence_check: p.evidence_check })) };
  }
  function getProduct(products, id) { const p = (products || []).find(x => x.id === id || x.riskfin_id === id || (x.aliases || []).includes(id)); return p ? { ok: true, version: VERSION, product: p } : err("not_found", `No product ${id}.`); }
  const COMPARE = ["status", "countries", "target_group", "contract.trigger", "contract.threshold", "contract.coverage_period", "contract.premium_payer", "data.dataset", "delivery.payment_state", "delivery.complaints", "evidence_check"];
  function compare(products, ids) {
    const get = (o, k) => k.split(".").reduce((a, x) => a == null ? a : a[x], o);
    const L = ids.map(id => (products || []).find(p => p.id === id)).filter(Boolean);
    if (L.length < 2) return err("need_two", "Give at least two known product ids.");
    return { ok: true, version: VERSION, fields: COMPARE, rows: COMPARE.map(k => ({ field: k, values: L.map(p => { const v = get(p, k); return Array.isArray(v) ? v.join(", ") || "not found" : v == null || v === "" ? "not found" : v; }) })), products: L.map(p => p.id), note: "Values as recorded; 'not found' means the sources read do not show it." };
  }

  // editorial references: what an index needs, and the financing routes (Common Shade's summaries, labelled as such)
  const INDEX = {
    "daily-max-temperature": { variable: "Daily maximum air temperature (2 m)", needs: ["A named station or grid cell for each insured location", "Daily values with a stated time zone and day boundary", "Long, consistent history with station changes documented", "Publication delay and revision policy", "A fallback source agreed in the contract"], cautions: ["Outdoor air temperature misses indoor and workplace heat.", "Land-surface temperature is not air temperature."] },
    "heat-index": { variable: "A heat index combining temperature and humidity", needs: ["The exact formula and inputs named in the contract", "Humidity data of matching quality to temperature", "Same latency, history and fallback requirements as temperature"], cautions: ["A heat index is not a measured wet-bulb globe temperature (WBGT).", "Indices differ in formula; values are not interchangeable."] },
    "night-minimum": { variable: "Daily minimum air temperature (night-time heat)", needs: ["Night-time observations at the insured location", "A rule for which night counts toward which day"], cautions: ["Urban heat islands raise night temperatures unevenly within a city."] },
    "consecutive-days": { variable: "A run of qualifying days above a threshold", needs: ["Rules for start, continuation, reset and overlap", "A rule for missing days"], cautions: ["Longer runs pay less often and can miss short severe events."] }
  };
  function getIndexDataRequirements(indexType) { const r = INDEX[indexType]; return r ? { ok: true, version: VERSION, index_type: indexType, ...r, note: "Common Shade's summary of what a contract needs; not a data endorsement.", limitations: ["A downloadable dataset is not automatically suitable for settling a contract."] } : err("unknown_index", `Known index types: ${Object.keys(INDEX).join(", ")}.`); }
  const FINANCING = [
    { id: "direct-transfers", label: "Direct cash transfers on a heat alert", when: "Frequent, predictable losses", carries_risk: "The funder or government budget", note: "No premium loading; reaches people only where a payment system already does." },
    { id: "reserves", label: "Emergency reserves or contingency budgets", when: "Losses a budget can absorb", carries_risk: "The budget holder", note: "Money sits idle in quiet years; can be spent on other needs." },
    { id: "social-protection", label: "Social protection that pays more in heat", when: "Where programmes already reach the people affected", carries_risk: "The public programme", note: "Depends on eligibility rules and registration." },
    { id: "employer-rest", label: "Employer-paid rest", when: "Waged work with an employer", carries_risk: "The employer", note: "Protects at the point of exposure; needs enforcement." },
    { id: "insurance", label: "Insurance", when: "Rare, severe losses that are costly to hold in reserve", carries_risk: "Insurer and reinsurer, within the contract's terms", note: "Premiums include expenses and risk charges; basis risk leaves some losses unpaid." },
    { id: "risk-reduction", label: "Physical risk reduction (shade, cooling, water)", when: "Where exposure can be lowered at source", carries_risk: "Whoever pays to build and maintain it", note: "Lowers losses in every year; needs recurring maintenance." }
  ];
  function getFinancingOptions(context) { return { ok: true, version: VERSION, context: context || {}, options: FINANCING, note: "Common Shade's comparison of routes; combinations are common; no route is recommended for a specific case.", limitations: [NOTE] }; }

  const api = { VERSION, simulatePayouts, basisRisk, assessDesignGaps, buildConceptBrief, search, getProduct, compare, getIndexDataRequirements, getFinancingOptions, INDEX, FINANCING, CHECKS };
  if (typeof module === "object" && module.exports) module.exports = api; else root.HXINS = api;
})(typeof window !== "undefined" ? window : this);
