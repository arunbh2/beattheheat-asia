// Common Shade: the heat insurance model (briefs/heat-insurance-brief.md). One canonical record per product version,
// derived at build time from the risk-finance research already published on /paying-when-heat-strikes/
// (research/2026-10/riskfin, read through tools/riskfin-data.js) plus later research waves
// (research/2026-12/heat-insurance/wave-*/records.json, content-checked through data/inbox/2026-12-heat-insurance-wave-*).
// Nothing is copied into a second directory: the same scheme id is the same record everywhere.
// Rules kept from the research and the brief:
//   - a missing value is "not found" (or "not disclosed" / "not applicable" where the source says so), never zero
//   - money stays in its own currency and kind (premium, payout, limit, grant); nothing is added up or converted here
//   - provider-reported and independent evidence stay apart; a payout is contract performance, not proof of welfare
//   - historical versions keep their own terms; a new policy year is a new version, never an overwrite
// Used by tools/build-heat-insurance.js, heat-insurance/insurance-core.js (the MCP-ready functions) and the checks.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const RF = require("./riskfin-data.js");
const RAW = (() => { const out = {}; [1, 2, 3, 4, 5, 6, 7].forEach(n => { try { (JSON.parse(fs.readFileSync(path.join(ROOT, "research", "2026-10", "riskfin", `R${n}.json`), "utf8")).schemes || []).forEach(s => { if (!out[s.id]) out[s.id] = Object.assign({ module: n }, s); }); } catch (e) { /* module missing */ } }); return out; })();

// instruments that are insurance or insurance-like risk transfer; others on the risk-finance page are not products here
const INSURANCE = { parametric_heat_micro: "direct-heat", parametric_heat_meso: "direct-heat", parametric_heat: "direct-heat", "heat-index-insurance": "direct-heat",
  clinical_fixed_benefit: "adjacent", regional_pool: "adjacent", cat_bond: "adjacent" };
// the same scheme recorded in two research modules: one product, the other id kept as an alias
const ALIAS = { sewa_2023: "sewa_heat_2023", sewa_2024: "sewa_wcs_2024", "in-sewa-2024": "sewa_wcs_2024", green_delta_heat: "green_delta_dairy" };
const STATUS = { unclear: "unclear", active: "active", pilot: "pilot", ended: "ended", paused: "paused", proposed: "proposed", historical: "historical", design: "proposed", concept: "proposed", discontinued: "ended", closed: "ended", ongoing: "active", current: "active" };
const CATEGORY = { "direct-heat": "Direct extreme-heat insurance", adjacent: "Adjacent climate insurance or risk transfer", infrastructure: "Technical infrastructure or distribution services", concept: "Proposed concept without an operating product" };
const ROLES = ["insurer", "reinsurer", "broker", "designer", "distributor", "funder", "data provider", "calculation agent", "community partner", "policyholder", "premium payer", "technology"];
const MISSING = /^(not verified|not found|unknown|n\/a|none verified|not disclosed|not stated|)$/i;
const val = v => { if (v == null) return "not found"; const s = Array.isArray(v) ? v.map(x => typeof x === "object" ? (x.text || x.value || x.name || "") : x).filter(Boolean).join("; ") : typeof v === "object" ? (v.text || v.value || v.name || v.amount || "") : String(v);
  const t = s.split(/(?<=[.;])\s+/).filter(x => !/^(do not|don't|never)\b/i.test(x.trim())).join(" "); // notes to the editor are not reader text
  return MISSING.test(t.trim()) ? "not found" : t.replace(/\bnot verified\b/gi, "not found").replace(/\b(should|must)\b/gi, "would ideally").trim(); };
const money = m => m && m.amount ? { amount: String(m.amount), currency: m.currency || "not found", year: m.year || "not found", kind: m.kind || "not found", scope: val(m.scope), stage: m.stage || "not found" } : "not found";

function fromRiskfin(s) {
  const raw = RAW[s.id] || {}, cat = (/^(proposed|design|concept)/i.test(s.status || "") || /\b(proposed|concept|design \/ development)\b/i.test(s.n) ? "concept" : INSURANCE[s.inst]);
  const t = s.trigger || {}, rt = raw.trigger || {};
  const partners = (s.providers || []).map(p => ({ name: p.n, role: (p.role || "not found").replace(/_/g, " "), source: "riskfin research (role as recorded there)" }));
  const aliases = Object.entries(ALIAS).filter(([, c]) => c === s.id).map(([a]) => a);
  return {
    id: "prod-" + s.id, riskfin_id: s.id, aliases, name: s.n, version: (s.n.match(/\b(20\d\d(?:[-–]\d{2,4})?)\b/) || [])[1] || "not found",
    status: STATUS[(s.status || "").toLowerCase()] || "unknown", status_note: val(raw.status_note), category: cat, category_label: CATEGORY[cat],
    countries: s.countries || [], area: val(raw.places), region: s.region, level: s.level, target_group: val(s.covered), hazard: val(s.heatWhy), heat_covered: s.heat || "not found",
    loss: val(raw.design_effect_pathway),
    partners,
    contract: { policyholder: "not found", beneficiary: val(s.covered), premium_payer: val(s.premiumBy), currency: (raw.premium && raw.premium.currency) || "not found", premium: money(raw.premium),
      sum_insured: raw.size && raw.size.amount && !MISSING.test(String(raw.size.amount)) ? `${raw.size.amount} ${raw.size.currency || ""} (${raw.size.kind || "size"}${raw.size.scope ? `; ${val(raw.size.scope)}` : ""})`.replace(/\s+\(/, " (") : "not found", coverage_period: val(t.window || rt.window), trigger: val(t.metric), index: val(t.metric),
      threshold: val(t.threshold), duration: "not found", payout_curve: val(raw.payout_structure), event_rules: val(raw.additional_triggers), aggregate_limit: val(raw.additional_limits), exclusions: "not found",
      notification: val(raw.claims_route) },
    data: { dataset: val(t.data || rt.data_source), variable: val(t.metric), units: "not found", resolution: val(rt.geography), aggregation: "not found", timezone: "not found", latency: "not found",
      corrections: "not found", fallback: "not found", calculation_agent: val(rt.calculated_by), verification: val(rt.verified_by) },
    delivery: { enrolment: (s.enrol || []).map(e => `${e.number} ${e.unit || ""} (${e.year})`.trim()).join("; ") || "not found", eligibility: val(s.covered),
      payment_pathway: val((s.payouts || []).map(p => p.channel).filter(Boolean)), observed_payment_time: val(raw.payment_timing), payment_state: s.paid || "not found", complaints: val(raw.complaints_route) },
    finance: { subsidy: val(s.premiumBy), admin_costs: "not found", commissions: "not found", donor_role: val(partners.filter(p => /funder|donor/.test(p.role)).map(p => p.name)), risk_capacity: val(partners.filter(p => /reinsur/.test(p.role)).map(p => p.name)),
      renewal_financing: val(raw.renewal_continuity) },
    results: { enrolled: (s.enrol || []).map(e => ({ year: e.year, number: e.number, unit: e.unit })), payouts: (s.payouts || []).map(p => ({ date: p.date, amount: p.amount, currency: p.currency, kind: p.kind, recipients: p.recipients, channel: p.channel, status: p.status })),
      never_triggered: val(raw.never_triggered), outcomes: val(raw.effects || raw.design_effect_pathway), evidence_kind: (s.evidence || []).some(e => /independent|evaluat/i.test(e.status + " " + e.text)) ? "mixed" : "provider-reported or institutional" },
    limits: [val(s.basis), val(raw.basis_risk_evidence), val(s.fallback), val(raw.uncertainty), val(s.protection)].filter(x => x !== "not found"),
    inclusion: s.inclusion || {},
    sources: (s.sources || []).map(x => ({ label: x.label, url: x.url })),
    evidence_check: "link-checked research, October 2026 (content not yet checked by verify-sources.yml)",
    last_checked: raw.last_checked || "not found", origin: `research/2026-10/riskfin/R${raw.module || s.module || "?"}.json`
  };
}

// later research waves add records in the same shape, each claim content-checked through its inbox batch
function wave(file) {
  let W; try { W = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return { products: [], evidence: [], organisations: [] }; }
  const G = require("./source-gate.js"), checked = c => { const s = G.get(c.source); if (!s) return false; let T = {}; try { T = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "inbox", s.batch, "link-check.json"), "utf8"))._terms || {}; } catch (e) { return false; }
    const t = T[s.url] || {}; return (c.terms || []).length > 0 && c.terms.every(x => (s.expect || []).includes(x) && t[x] === true); };
  // a wave record keeps its own words; it is normalised to the shape the pages read (sources from its claims, partners named)
  const orgName = id => ((W.organisations || []).find(o => o.id === id) || {}).name || id;
  const srcOf = claims => [...new Set((claims || []).map(c => c.source))].map(id => G.get(id)).filter(Boolean).map(x => ({ id: x.id, url: x.url, label: [x.title, x.publisher, x.year].filter(Boolean).join(", ") }));
  const MISS = v => v == null || v === "" || /^not (found|disclosed|applicable)$/i.test(String(v));
  const norm = p => { const c = p.contract || {}, d = p.data || {}, v = p.delivery || {}, f = p.finance || {}, r = p.results || {};
    return Object.assign({}, p, { riskfin_id: MISS(p.riskfin_id) ? null : p.riskfin_id, aliases: [], countries: [].concat(p.countries || []), sources: srcOf(p.claims),
      partners: (p.partners || []).map(x => ({ name: x.name || orgName(x.org), role: x.role || "not found" })),
      contract: Object.assign({}, c, { coverage_period: c.coverage_period || c.risk_period, payout_curve: c.payout_curve || c.payout, premium_payer: c.premium_payer || f.premium_payer }),
      data: Object.assign({}, d, { dataset: d.dataset || d.source, variable: d.variable || d.index }),
      delivery: Object.assign({}, v, { enrolment: v.enrolment || v.channel }),
      results: Object.assign({}, r, { payouts: Array.isArray(r.payouts) ? r.payouts : [], outcomes: r.outcomes || (MISS(r.payouts) ? r.outcomes : r.payouts), enrolled: r.enrolled }),
      limits: [].concat(p.limits || []) }); };
  const prods = (W.products || []).map(p => { const ok = (p.claims || []).filter(checked), bad = (p.claims || []).filter(c => !checked(c));
    return Object.assign(norm(p), { claims_checked: ok.length, claims_held: bad.map(c => c.id || c.text), public: ok.length > 0 && bad.length === 0, evidence_check: "content-checked claims (verify-sources.yml)", origin: path.relative(ROOT, file) }); });
  const evidence = (W.evidence || []).map(e => ({ riskfin_id: e.riskfin_id, claims: (e.claims || []).filter(checked).map(c => Object.assign({}, c, { source_ref: srcOf([c])[0] })) })).filter(e => e.claims.length);
  const orgs = (W.organisations || []).map(o => Object.assign({}, o, { public: (o.claims || []).length > 0 && o.claims.every(checked) }));
  return { products: prods, evidence, organisations: orgs, regulation: (W.regulation || []).map(r => Object.assign({}, r, { public: (r.claims || []).length > 0 && r.claims.every(checked) })),
    datasets: (W.datasets || []).map(d => Object.assign({}, d, { public: (d.claims || []).length > 0 && d.claims.every(checked) })), evaluations: (W.evaluations || []).map(e => Object.assign({}, e, { public: (e.claims || []).length > 0 && e.claims.every(checked) })) };
}

let _m = null;
function load() {
  if (_m) return _m;
  const base = RF.schemes.filter(s => INSURANCE[s.inst] && !ALIAS[s.id]).map(fromRiskfin);
  const wdir = path.join(ROOT, "research", "2026-12", "heat-insurance");
  const waves = fs.existsSync(wdir) ? fs.readdirSync(wdir).filter(d => /^wave-[a-z]$/.test(d)).map(d => wave(path.join(wdir, d, "records.json"))) : [];
  const extra = waves.flatMap(w => w.products), extraP = extra.filter(p => p.public);
  // a wave product is its own version; where it continues a scheme in the risk-finance research, it names that record
  extraP.forEach(p => { const b = p.riskfin_id && base.find(x => x.riskfin_id === p.riskfin_id || (x.aliases || []).includes(p.riskfin_id)); if (b) { p.earlier_version = b.id; b.later_versions = (b.later_versions || []).concat(p.id); } });
  const products = [...base, ...extraP];
  // claims that extend a riskfin product attach to it as checked evidence
  const attach = (rid, claims) => { const b = products.find(x => x.riskfin_id === rid || (x.aliases || []).includes(rid)); if (b) b.checked_claims = (b.checked_claims || []).concat(claims); };
  waves.flatMap(w => w.evidence || []).forEach(e => attach(e.riskfin_id, e.claims));
  _m = { products, held: extra.filter(p => !p.public), organisations: waves.flatMap(w => w.organisations).filter(o => o.public), regulation: waves.flatMap(w => w.regulation || []).filter(r => r.public),
    datasets: waves.flatMap(w => w.datasets || []).filter(d => d.public), evaluations: waves.flatMap(w => w.evaluations || []).filter(e => e.public), CATEGORY, ROLES };
  return _m;
}

// refuses a record that breaks the brief's rules
function validate(list) {
  const bad = [], ids = new Set();
  (list || load().products).forEach(p => {
    if (ids.has(p.id)) bad.push(`duplicate product ${p.id}`); ids.add(p.id);
    if (!p.name || !p.status || !CATEGORY[p.category]) bad.push(`${p.id}: name, status and a known category are required`);
    if (!(p.sources || []).length && !(p.claims || []).length) bad.push(`${p.id}: no identifiable source`);
    const walk = (o, at) => Object.entries(o || {}).forEach(([k, v]) => { if (v === 0 || v === "0") bad.push(`${p.id}: ${at}.${k} is zero; a missing value is "not found", never 0`); else if (v && typeof v === "object" && !Array.isArray(v)) walk(v, `${at}.${k}`); });
    ["contract", "data", "delivery", "finance"].forEach(k => walk(p[k], k));
    const blob = JSON.stringify(p);
    if (/\b(instant(ly)?|guarantee[sd]? (income|payment|payout)|no paperwork|eliminat\w* basis risk|proven (health )?benefit)\b/i.test(blob)) bad.push(`${p.id}: a blanket promise (instant, guaranteed, no paperwork, eliminates basis risk, proven benefit)`);
  });
  return bad;
}
module.exports = { load, validate, fromRiskfin, INSURANCE, ALIAS, CATEGORY, ROLES };
