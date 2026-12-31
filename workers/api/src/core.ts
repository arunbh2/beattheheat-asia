// Common Shade partner API: the read-only queries shared by the REST routes (index.ts) and the MCP tools (mcp.ts),
// so both answer from one implementation. Data comes from src/data/bundle.json, written by tools/build-api-bundle.js
// from the site's own files. Nothing here fetches, stores or logs anything.
import B from "./data/bundle.json";

// the site's address comes from data/site/origin.json through the bundle
export const SITE: string = (B as any).site;
// the planned custom address; answers use the address they were reached at (index.ts), so a workers.dev deploy is right too
export const API: string = (B as any).api;
export const SOURCE = `Common Shade (${SITE.slice(8)})`;
export const LICENSE = "CC BY 4.0";
// what the platform is, and where its evidence is from today (tools/platform-text.js, through the bundle)
export const PLATFORM: { descriptor: string; coverage: string; no_record: string; regions: string[] } = (B as any).platform;
export const data: any = B;

export const CAVEATS = {
  opportunities: "Read the official listing before applying. A deadline still ahead does not prove that a call is open, no deadline does not mean rolling, and eligibility is only what the listing states.",
  taxonomy: "A working edition: definitions are Common Shade's words, not a standard. A statement says what one checked source shows, within its limitation; none says that a measure works, and a missing statement does not mean nothing was studied.",
  links: "A classification says what a record describes, in the record's own words; it is not evidence that anything was delivered or worked. A collection not yet classified has not been reviewed, which is not the same as no match.",
  general: "Evidence summaries for awareness and planning. Not financial, insurance, legal or medical advice.",
  signals: "A step shows only what its sources show. A step without checked evidence reads 'not verified', never 'failed' or 'delivered'; a scheduled date passing is not proof of delivery or compliance.",
  basis: "Exploratory open-data figures only: not actuarial pricing, not insurance or financial advice, and not an offer or a quote.",
  solutions: "An evidence label describes the strongest source found for a solution, not proof that it protects people everywhere. Costs keep their own currency, year and rate; they are not quotes.",
  haps: "A listing shows that a plan document was found and its link checked. It is not an assessment of the plan or of how it was carried out.",
  actions: "Options to discuss locally, not instructions. Each card's status describes its evidence.",
  aidmi: "AIDMI's Southasiadisasters.net issues, indexed by Common Shade: a practitioner newsletter, not peer-reviewed or graded. Quotes and descriptions are AIDMI's words, credited and not covered by CC BY 4.0; credit AIDMI and link the issue. Quotes carry no figures. Topics and groups are keyword matches, not reviewed by a person.",
  lenses: "An index of documents read on Common Shade's system lenses (the cooling trap; food, seeds and cold chains), with each document's check: 'checked' means it opened and its own words were found, not that Common Shade endorses it. Not advice on products, crops, prices or investment.",
  finance: "An index of documents read on Common Shade's Fund lenses, with each document's check: 'checked' means it opened and its own words were found, not that Common Shade endorses it. Not financial, regulatory or investment advice.",
  water: "Modelled figures for one grid point near each city centre, not measurements and not a reading of water supply in any ward or home. They are not a stress level, a forecast of shortage or a ranking of cities; cities are listed alphabetically. null means not available, never zero.",
  costs: "Unit costs read from awarded public contracts published as open contracting data: the award value divided by the count the tender title states. A reference to accept, change or ignore, never a default, a price list or a quote. Scope differs between tenders. Nothing is converted between currencies or adjusted for inflation; a median shows only from three awards. Suppliers are not named. Never a comparison between countries.",
  scaffold: "Common Shade's checked records for one country, stage by stage: a record shows only what its sources were found to say. 'Not found in the sources read' describes the records, not the country. Projections are country averages of a model ensemble and city heat-stress figures are modelled estimates, not measurements. Countries are never compared, scored or ranked. Not legal, financial or investment advice.",
  atlas: "District figures from a gridded record (about 55 km) and climate models (about 27 km): they describe a district's area as the grid sees it, not a street, a household or a city's own heat. An observed figure appears only where it passed a check against India Meteorological Department's gridded record; projections are changes from each model's own 1995-2014 average, with the spread across models, never a forecast. Conditions are Census 2011 and describe 2011. 'meets_both_lines' reads two fixed lines and is not a measure of risk, need or any government's work. Districts are alphabetical and never ranked. Boundaries are indicative. Not a warning, a safety threshold or advice.",
  csr: "Checked lines on company giving (CSR) rules, country by country: a line shows only once its source opened and its words were found. 'Not found in the sources read' describes the lines read, not the country's rules: it is not a no. Protections and implementers are Common Shade's reading of each line. No company is named, nothing is scored, no eligibility is judged and no spending figure is given. Countries are never compared or ranked. Not legal, tax or investment advice.",
  city_live: "Live heat stress (WBGT) is estimated in the reader's browser from Open-Meteo on the city page and is not stored; air quality (PM2.5) is not part of Common Shade's data."
};

export type Meta = { source: string; license: string; updated_at: string; url: string; caveats?: string[] };
export const meta = (url: string, caveats: string[] = []): Meta =>
  ({ source: SOURCE, license: LICENSE, updated_at: data.updated_at, url, caveats: [CAVEATS.general, ...caveats] });

export class ApiError extends Error { constructor(public status: number, message: string, public hint?: string) { super(message); } }

const norm = (s: unknown) => String(s ?? "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").trim();
const hay = (...xs: unknown[]) => norm(xs.map(x => typeof x === "string" ? x : JSON.stringify(x ?? "")).join(" "));
const words = (q?: string) => norm(q).split(/\s+/).filter(Boolean);
const matches = (q: string | undefined, ...xs: unknown[]) => { const w = words(q); if (!w.length) return true; const h = hay(...xs); return w.every(x => h.includes(x)); };

export function page<T>(rows: T[], limit?: number | string | null, offset?: number | string | null) {
  const l = limit == null || limit === "" ? 20 : Number(limit), o = offset == null || offset === "" ? 0 : Number(offset);
  if (!Number.isInteger(l) || l < 1 || l > 100) throw new ApiError(400, "limit must be a whole number from 1 to 100");
  if (!Number.isInteger(o) || o < 0) throw new ApiError(400, "offset must be a whole number of 0 or more");
  return { total: rows.length, limit: l, offset: o, results: rows.slice(o, o + l) };
}

// ---- cities ----
const cityKey = (s: string) => norm(s).replace(/[^a-z0-9]/g, "");
export function findCity(q: string) {
  const k = cityKey(q);
  return data.cities.find((c: any) => c.id === k || cityKey(c.name) === k) || null;
}
export const listCities = (q?: { country?: string; q?: string }) =>
  data.cities.filter((c: any) => (!q?.country || norm(c.country) === norm(q.country)) && matches(q?.q, c.name, c.country, c.tagline))
    .map((c: any) => ({ id: c.id, name: c.name, country: c.country, lat: c.lat, lon: c.lon, tagline: c.tagline, url: c.url }));
export function cityProfile(id: string) {
  const c = findCity(id);
  if (!c) throw new ApiError(404, `No city '${id}' in Common Shade`, `Known cities: ${data.cities.map((x: any) => x.id).join(", ")}`);
  const basis = data.basis_risk.find((b: any) => b.id === c.id) || null;
  const signals = data.signals.filter((s: any) => s.places.includes(c.id) || norm(s.where) === norm(c.country)).map(sigLite);
  const cycles = data.cycles.filter((l: any) => c.loops.includes(l.id)).map((l: any) => ({ id: l.id, name: l.name, summary: l.summary, url: l.url }));
  return {
    ...c, cycles, signals,
    trigger_levels: basis ? { hottest_day_grid: basis.grid?.levels ?? null, station: basis.station, basis: basis.basis, why_no_basis: basis.why_no_basis, url: basis.url } : null,
    not_available: {
      live_wbgt: "Estimated in the browser on the city page from Open-Meteo; not stored by Common Shade, so the API does not serve it.",
      pm25: "Air quality is not part of Common Shade's data (it would need a keyed service).",
      district_excess_mortality: "Not in Common Shade's data."
    }
  };
}

// ---- solutions ----
// Records added since December 2026 carry claims instead of the earlier fields, and are not mapped to cycles or places.
export const EVIDENCE = ["evaluated", "measured", "guidance", "reported", "test", "concept"] as const;
export const SETTINGS: string[] = [...new Set<string>(data.solutions.flatMap((s: any) => s.settings))].sort();
export function searchSolutions(f: { q?: string; setting?: string; evidence?: string; cost?: string; cycle?: string }) {
  if (f.evidence && !EVIDENCE.includes(f.evidence as any)) throw new ApiError(400, `evidence must be one of ${EVIDENCE.join(", ")} (each includes the stronger levels before it)`);
  const min = f.evidence ? EVIDENCE.indexOf(f.evidence as any) : -1;
  let maxUsd: number | null = null;
  if (f.cost && f.cost !== "known" && f.cost !== "unknown") {
    maxUsd = Number(f.cost);
    if (!Number.isFinite(maxUsd) || maxUsd < 0) throw new ApiError(400, "cost must be 'known', 'unknown' or a maximum upfront cost in US dollars per unit, as converted by each record's own rate and date");
  }
  if (f.setting && !SETTINGS.includes(f.setting)) throw new ApiError(400, `setting must be one of ${SETTINGS.join(", ")}`);
  if (f.cycle && !data.cycles.some((l: any) => l.id === f.cycle)) throw new ApiError(400, `cycle must be a cycle id: ${data.cycles.map((l: any) => l.id).join(", ")}`);
  return data.solutions.filter((s: any) =>
    (!f.setting || s.settings.includes(f.setting) || (s.places || []).includes(f.setting)) &&
    (min < 0 || (s.strongest_evidence && EVIDENCE.indexOf(s.strongest_evidence) <= min)) &&
    (!f.cycle || (s.loops || []).includes(f.cycle)) &&
    (!f.cost || (f.cost === "known" ? !!s.cost : f.cost === "unknown" ? !s.cost : (s.cost?.usd?.value != null && s.cost.usd.value <= (maxUsd as number)))) &&
    matches(f.q, s.name, s.family, s.how_it_works, s.systems, s.levers, s.action, s.protects_against, s.people));
}
export function solutionById(id: string) {
  const s = data.solutions.find((x: any) => x.id === String(id || "").trim());
  if (!s) throw new ApiError(404, `No solution '${id}'`, "Find ids with /v1/solutions?q=... (or the MCP tool search_solutions); each result carries its id.");
  return s;
}
export const solutionLite = (s: any) => ({ id: s.id, name: s.name, type: s.type, family: s.family, settings: s.settings, strongest_evidence: s.strongest_evidence, how_it_works: s.how_it_works, cost: s.cost, works_if: s.works_if, url: s.url });

// ---- cycles ----
export function cyclesOverview() {
  return {
    counts: { cycles: data.cycles.length, consequences: data.consequences.length, break_points: data.levers.length, institutional_levers: data.institutions.length },
    cycles: data.cycles, institutional_levers: data.institutions
  };
}
export function cycleById(id: string) {
  const l = data.cycles.find((x: any) => x.id === id);
  if (!l) throw new ApiError(404, `No cycle '${id}'`, `Known cycles: ${data.cycles.map((x: any) => x.id).join(", ")}`);
  const nodes = new Set(l.path);
  return {
    ...l,
    consequences: data.consequences.filter((c: any) => nodes.has(c.id)),
    links: data.links.filter((k: any) => nodes.has(k.from) && nodes.has(k.to)),
    break_points: data.levers.filter((v: any) => l.levers.includes(v.id)),
    solutions: data.solutions.filter((s: any) => (s.loops || []).includes(l.id)).map((s: any) => ({ id: s.id, name: s.name, strongest_evidence: s.strongest_evidence, url: s.url }))
  };
}
export function searchCycles(q?: string) {
  if (!words(q).length) return cyclesOverview();
  return {
    cycles: data.cycles.filter((l: any) => matches(q, l.id, l.name, l.group, l.path, l.summary)),
    consequences: data.consequences.filter((c: any) => matches(q, c.id, c.system, c.label, c.description)),
    break_points: data.levers.filter((v: any) => matches(q, v.id, v.title, v.text, v.breaks_link)),
    institutional_levers: data.institutions.filter((i: any) => matches(q, i.id, i.name, i.description))
  };
}

// ---- heat action plans ----
export const HAP_STATES: string[] = [...new Set<string>(data.haps.map((h: any) => h.state))].sort();
export function searchHaps(f: { state?: string; q?: string; level?: string; year?: string }) {
  if (f.state && !HAP_STATES.some(s => norm(s) === norm(f.state))) throw new ApiError(400, `state must be one of ${HAP_STATES.join(", ")}`);
  return data.haps.filter((h: any) => (!f.state || norm(h.state) === norm(f.state)) && (!f.level || norm(h.level) === norm(f.level)) &&
    (!f.year || String(h.year) === String(f.year)) && matches(f.q, h.title, h.district_or_city, h.publisher, h.language, h.document_type));
}

// ---- signals ----
export const SIGNAL_KINDS: string[] = data.signal_kinds.map((k: any) => k.id);
const sigLite = (s: any) => ({ id: s.id, title: s.title, kind: s.kind, where: s.where, furthest_step_with_evidence: s.furthest_step_with_evidence, evidence_for_that_step: s.evidence_for_that_step, url: s.url });
export function searchSignals(f: { place?: string; kind?: string; status?: string; since?: string }) {
  if (f.kind && !SIGNAL_KINDS.includes(norm(f.kind))) throw new ApiError(400, `kind must be one of ${SIGNAL_KINDS.join(", ")}`);
  if (f.since && !/^\d{4}-\d{2}(-\d{2})?$/.test(f.since)) throw new ApiError(400, "since must be a date, YYYY-MM-DD or YYYY-MM");
  const city = f.place ? findCity(f.place) : null;
  return data.signals.filter((s: any) =>
    (!f.place || s.places.includes(cityKey(f.place)) || (city && (s.places.includes(city.id) || norm(s.where) === norm(city.country))) || norm(s.where).includes(norm(f.place))) &&
    (!f.kind || s.kind === norm(f.kind)) &&
    (!f.status || norm(s.furthest_step_with_evidence).includes(norm(f.status)) || norm(s.evidence_for_that_step).includes(norm(f.status))) &&
    (!f.since || String(s.latest_development || "") >= f.since))
    .sort((a: any, b: any) => String(b.latest_development || "").localeCompare(String(a.latest_development || "")))
    .map((s: any) => ({ ...s, furthest_step_with_evidence: s.furthest_step_with_evidence || "Not verified" }));
}

// ---- basis risk ----
export function basisRisk(f: { country?: string; city?: string }) {
  const rows = data.basis_risk.filter((r: any) => (!f.country || norm(r.country) === norm(f.country)) && (!f.city || r.id === cityKey(f.city) || norm(r.name) === norm(f.city)));
  return rows;
}

// ---- practical actions ----
const ALIAS: Record<string, string> = { workplace: "work", workplaces: "work", outdoor: "work", home: "homes", housing: "homes", school: "schools", clinic: "clinics", health: "clinics", neighbourhood: "neighbourhoods", neighborhoods: "neighbourhoods", neighborhood: "neighbourhoods", community: "neighbourhoods" };
export const ACTION_SETTINGS: string[] = data.actions.map((a: any) => a.id);
export function practicalActions(setting: string, audience?: string) {
  const k = ALIAS[norm(setting)] || norm(setting);
  const s = data.actions.find((a: any) => a.id === k);
  if (!s) throw new ApiError(400, `No practical-actions setting '${setting}'`, `Settings: ${ACTION_SETTINGS.join(", ")}. Markets are covered by solutions (setting=markets) rather than a practical-actions setting.`);
  const cards = audience ? s.cards.filter((c: any) => c.who.some((w: string) => norm(w).includes(norm(audience))) || matches(audience, c.protects, c.suits)) : s.cards;
  return { ...s, cards, audience: audience || null, audience_matched: audience ? cards.length : null };
}

// ---- AIDMI's Southasiadisasters.net heat issues (an index; every record carries AIDMI's credit) ----
export const AIDMI = data.aidmi;
export const FINANCE_PAGES = ["public-finance", "banks-regulators", "private-capital"];
export const FINANCE_KINDS = ["official", "multilateral", "independent"];
const KIND_TIER: Record<string, number> = { official: 1, multilateral: 2, independent: 3 };
// documents read on the Fund lenses: public finance, banks and regulators, private capital
export function searchFinanceSources(f: { q?: string; page?: string; kind?: string; check?: string; place?: string }) {
  if (f.page && !FINANCE_PAGES.includes(norm(f.page))) throw new ApiError(400, `page must be one of ${FINANCE_PAGES.join(", ")}`);
  if (f.kind && !FINANCE_KINDS.includes(norm(f.kind))) throw new ApiError(400, `kind must be one of ${FINANCE_KINDS.join(", ")}`);
  if (f.check && !["checked", "not confirmed"].includes(norm(f.check))) throw new ApiError(400, "check must be 'checked' or 'not confirmed'");
  return (data.finance_sources || []).filter((s: any) =>
    (!f.page || s.page.endsWith(`/fund/${norm(f.page)}/`)) && (!f.kind || s.tier === KIND_TIER[norm(f.kind)]) &&
    (!f.check || s.check === norm(f.check)) && (!f.place || norm(s.place) === norm(f.place)) &&
    matches(f.q, s.title, s.institution, s.place, s.kind))
    .sort((a: any, b: any) => String(b.date || b.year).localeCompare(String(a.date || a.year)));
}

export const LENS_PAGES = ["cooling-trap", "food-and-agriculture"];
// documents read on the two system lenses in Understand: the cooling trap, and food, seeds and cold chains
export function searchLensSources(f: { q?: string; page?: string; kind?: string; check?: string; place?: string }) {
  if (f.page && !LENS_PAGES.includes(norm(f.page))) throw new ApiError(400, `page must be one of ${LENS_PAGES.join(", ")}`);
  if (f.kind && !FINANCE_KINDS.includes(norm(f.kind))) throw new ApiError(400, `kind must be one of ${FINANCE_KINDS.join(", ")}`);
  if (f.check && !["checked", "not confirmed"].includes(norm(f.check))) throw new ApiError(400, "check must be 'checked' or 'not confirmed'");
  return (data.lens_sources || []).filter((s: any) =>
    (!f.page || s.page.endsWith(`/understand/${norm(f.page)}/`)) && (!f.kind || s.tier === KIND_TIER[norm(f.kind)]) &&
    (!f.check || s.check === norm(f.check)) && (!f.place || norm(s.place).split(/\s*\/\s*/).includes(norm(f.place)) || norm(s.place) === norm(f.place)) &&
    matches(f.q, s.title, s.institution, s.place, s.kind))
    .sort((a: any, b: any) => String(b.date || b.year).localeCompare(String(a.date || a.year)));
}

export function searchAidmi(f: { q?: string; theme?: string; intervention?: string; group?: string }) {
  const V = AIDMI.vocab;
  for (const [k, list] of [["theme", V.themes], ["intervention", V.interventions], ["group", V.groups]] as const) {
    const v = (f as any)[k]; if (v && !list.includes(norm(v))) throw new ApiError(400, `${k} must be one of ${list.join(", ")}`);
  }
  const w = words(f.q);
  const rows = AIDMI.issues.filter((i: any) =>
    (!f.theme || i.themes.includes(norm(f.theme))) && (!f.intervention || i.interventions.includes(norm(f.intervention))) &&
    (!f.group || i.groups.includes(norm(f.group))) &&
    matches(f.q, i.title, i.summary, i.places, i.themes, i.interventions, i.groups, i.quotes.map((q: any) => q.text)));
  // issues whose title holds every word come first, then newest first
  const inTitle = (i: any) => w.length > 0 && w.every(x => norm(i.title).includes(x));
  return rows.sort((a: any, b: any) => Number(inTitle(b)) - Number(inTitle(a)) || String(b.date).localeCompare(String(a.date)));
}


// ---- the water pulse: /v1/water/pulse.json, written daily on GitHub by tools/water-pulse/run.js ----
// Answers come from memory with no wait: the bundled copy, or a newer copy read from the site, refreshed at most hourly
// in the background (refreshPulse, called with ctx.waitUntil in index.ts). Figures only, alphabetical, no tier or rank.
export const CITATION = `${SOURCE}, water pulse, CC BY 4.0`;
export const PULSE_URL = `${SITE}/v1/water/pulse.json`;
let LIVE: { at: number; data: any } | null = null;
export const pulse = (): any => (LIVE ? LIVE.data : data.water_pulse);
export async function refreshPulse(): Promise<void> {
  if (LIVE && Date.now() - LIVE.at < 3600e3) return;
  try {
    const r = await fetch(PULSE_URL, { signal: AbortSignal.timeout(3000), cf: { cacheTtl: 3600 } } as RequestInit);
    if (!r.ok) return;
    const j: any = await r.json();
    if (j && Array.isArray(j.cities) && j.cities.length) LIVE = { at: Date.now(), data: j };
  } catch { /* the bundled copy stays */ }
}
function needPulse() {
  const P = pulse();
  if (!P || !Array.isArray(P.cities)) throw new ApiError(503, "The water pulse has not been read yet", `It is read daily; see ${PULSE_URL}`);
  return P;
}
// a local report's state is worked out on the day it is asked for: active within ttl_days of last_verified, then historical
export function reportState(r: any, today = new Date().toISOString().slice(0, 10)) {
  if (!r || r.status === "no_report" || !r.last_verified) return r ? { ...r, age_days: null, state: "no_report" } : null;
  const age = Math.floor((Date.parse(today) - Date.parse(r.last_verified)) / 864e5);
  return { ...r, age_days: age, state: age > r.ttl_days ? "historical_reference" : "active" };
}
const frame = (P: any) => ({ citation: CITATION, canonical_url: PULSE_URL, generated_at: P._meta.generated_at, content_changed: P._meta.content_changed, what_it_is_not: P._meta.what_it_is_not, fields: P._meta.fields, stale: P._meta.stale, attribution: P.attribution });
export function cityWaterPulse(q: string) {
  const P = needPulse(), k = norm(q);
  const c = P.cities.find((x: any) => norm(x.city_id) === k || norm(x.name) === k);
  if (!c) throw new ApiError(404, `No covered city '${q}'`, `City ids: ${P.cities.map((x: any) => x.city_id).join(", ")}`);
  return { ...frame(P), city: { ...c, local_ground_truth: reportState(c.local_ground_truth) }, canonical_url: c.canonical_url };
}
export function listWaterPulse(country?: string) {
  const P = needPulse(), k = norm(country);
  const rows = P.cities.filter((c: any) => !k || norm(c.country) === k).slice().sort((a: any, b: any) => String(a.name).localeCompare(String(b.name)));
  if (k && !rows.length) throw new ApiError(404, `No covered city in '${country}'`, `Countries: ${[...new Set(P.cities.map((c: any) => c.country))].sort().join(", ")}`);
  return { ...frame(P), order: "alphabetical by city name; never ranked", total: rows.length,
    cities: rows.map((c: any) => ({ city_id: c.city_id, name: c.name, country: c.country, canonical_url: c.canonical_url, live_pulse: c.live_pulse, local_report: reportState(c.local_ground_truth)?.state ?? null })) };
}

// ---- the national heat resilience scaffold: plan/national/scaffold.json, bundled at build ----
export const SCAFFOLD_URL = `${SITE}/plan/national/`;
function needScaffold() {
  const S = data.country_scaffold;
  if (!S || !Array.isArray(S.countries)) throw new ApiError(503, "The country scaffold is not in this build", `See ${SITE}/plan/national/scaffold.json`);
  return S;
}
// every covered country, alphabetical, with what has been read for it (never a score)
export function listScaffold() {
  const S = needScaffold();
  return S.countries.map((c: any) => ({ id: c.slug, iso3: c.iso3, name: c.name, examined: !!c.examined, read_on: c.date || null, url: `${SITE}/countries/${c.slug}/#stage-by-stage` }))
    .sort((a: any, b: any) => a.name.localeCompare(b.name));
}
// one country's record, by slug, name or ISO3 code, with the stage, lever and finance question definitions it uses
export function countryScaffold(q: string) {
  const S = needScaffold(), k = norm(q);
  const c = S.countries.find((x: any) => norm(x.slug) === k || norm(x.name) === k || norm(x.iso3) === k);
  if (!c) throw new ApiError(404, `No covered country '${q}'`, `Countries: ${S.countries.map((x: any) => x.slug).join(", ")}`);
  return { ...c, url: `${SITE}/countries/${c.slug}/#stage-by-stage`, workbook: `${SCAFFOLD_URL}?country=${c.slug}`, stages: S.stages, types: S.types, levers: Object.fromEntries(S.levers.map((l: any) => [l.id, { ...l, ...(c.levers[l.id] || {}) }])), finance_questions: S.finance_questions };
}

// ---- the national workbook's unit costs from awarded public contracts: data/static/heat-unit-costs-<country>.json ----
export const COSTS_URL = `${SITE}/plan/national/#nhs-cost-h`;
// countries with a unit-cost library, alphabetical; a country absent here has none (no open contracting data with a
// reuse licence was found for it), which is not a zero
export function listUnitCosts() {
  const U = (data as any).unit_costs || [];
  return { results: U.map((c: any) => ({ id: c.slug, items: c.items.map((i: any) => ({ id: i.id, name: i.name, unit: i.unit, awards: i.awards })), url: `${SITE}/data/static/heat-unit-costs-${c.slug}.json` })).sort((a: any, b: any) => a.id.localeCompare(b.id)), about: U[0]?.about ?? null };
}
// one country's unit costs, optionally one item; ranges by currency and three-year band, a median only from three awards
export function unitCosts(q: string, item?: string) {
  const U = (data as any).unit_costs || [], k = norm(q);
  const c = U.find((x: any) => norm(x.slug) === k);
  if (!c) throw new ApiError(404, `No unit-cost library for '${q}'`, `Countries with one: ${U.map((x: any) => x.slug).join(", ") || "none in this build"}. Others: no open contracting data with a reuse licence was found.`);
  let items = c.items;
  if (item) { items = items.filter((i: any) => norm(i.id) === norm(item)); if (!items.length) throw new ApiError(404, `No item '${item}'`, `Items: ${c.items.map((i: any) => i.id).join(", ")}`); }
  return { country: c.slug, about: c.about, feeds: c.feeds, items, url: `${SITE}/data/static/heat-unit-costs-${c.slug}.json` };
}

// ---- company giving and heat: data/static/csr-rules.json, bundled at build ----
export const CSR_URL = `${SITE}/understand/csr/`;
function needCsr() {
  const R = data.csr_rules;
  if (!R || !Array.isArray(R.countries)) throw new ApiError(503, "The CSR rules are not in this build", `See ${CSR_URL}`);
  return R;
}
// every covered country, alphabetical, with its kind of rule and how many checked lines (never a score)
export function listCsr() {
  const R = needCsr();
  return { results: R.countries.map((c: any) => ({ id: c.code, name: c.name, kind: c.kind, lines: c.lines.length, url: c.url })), protections: R.protections, implementers: R.implementers, not_advice: R.not_advice };
}
// one country's checked lines, optionally only those that speak to one protection ("all" lines always stay)
export function csrRules(q: string, protection?: string) {
  const R = needCsr(), k = norm(q);
  const c = R.countries.find((x: any) => norm(x.code) === k || norm(x.name) === k);
  if (!c) throw new ApiError(404, `No covered country '${q}'`, `Countries: ${R.countries.map((x: any) => x.code + " (" + x.name + ")").join(", ")}`);
  let lines = c.lines;
  if (protection) {
    const p = norm(protection), ids = R.protections.map((x: any) => x.id);
    if (!ids.includes(p)) throw new ApiError(400, `No protection '${protection}'`, `Protections: ${ids.join(", ")}`);
    lines = lines.filter((l: any) => l.protections.includes("all") || l.protections.includes(p));
  }
  return { ...c, lines, protection: protection ? norm(protection) : null, not_advice: R.not_advice, not_found: R.not_found, reading: R.reading, evidence: R.evidence };
}

// ---- India's heat, district by district: data/static/atlas-india/ on the site ----
// The bundle holds the index (every state and its districts by name) and the pilot state in full; any other state's
// file is read from the site when first asked for and kept in memory for an hour.
export const ATLAS_URL = `${SITE}/atlas/india/`;
const STATE_CACHE = new Map<string, { at: number; rec: any }>();
function needAtlas() {
  const R = data.atlas_india;
  if (!R || !Array.isArray(R.states) || !R.states.length) throw new ApiError(503, "The India district heat atlas is not in this build", `See ${ATLAS_URL}`);
  return R;
}
// every state, or one state's districts, alphabetical: names and ids only (never ordered by a value)
export function listAtlas(state?: string) {
  const R = needAtlas();
  if (!state) return { results: R.states.map((s: any) => ({ id: s.id, name: s.name, districts: s.districts.length, url: s.url })), indicators: R._meta.indicators };
  const S = atlasState(state);
  return { state: S.id, name: S.name, url: S.url, results: S.districts.map((d: any) => ({ id: d.id, name: d.name, url: `${S.url}?district=${d.id}#map` })) };
}
function atlasState(q: string) {
  const R = needAtlas(), k = norm(q);
  const S = R.states.find((s: any) => norm(s.id) === k || norm(s.name) === k);
  if (!S) throw new ApiError(404, `No Indian state or union territory '${q}'`, "List them with no state; ids look like 'maharashtra' or 'tamil-nadu'");
  return S;
}
async function stateRecord(S: any): Promise<any> {
  const R = needAtlas();
  if (R.full && R.full[S.id]) return R.full[S.id];
  const hit = STATE_CACHE.get(S.id);
  if (hit && Date.now() - hit.at < 3600e3) return hit.rec;
  try {
    const r = await fetch(R.base + S.file, { signal: AbortSignal.timeout(5000), cf: { cacheTtl: 3600 } } as RequestInit);
    if (r.ok) { const rec: any = await r.json(); if (rec && Array.isArray(rec.districts)) { STATE_CACHE.set(S.id, { at: Date.now(), rec }); return rec; } }
  } catch { /* falls through to the answer below */ }
  if (hit) return hit.rec;
  throw new ApiError(503, `${S.name}'s figures could not be read just now`, `Try again shortly, or read ${R.base}${S.file}`);
}
// one district: observed (where checked), projected (with its spread), 2011 conditions and the two fixed lines
export async function districtHeat(district: string, state?: string) {
  const R = needAtlas(), k = norm(district);
  const pool = state ? [atlasState(state)] : R.states;
  const hits = pool.flatMap((S: any) => S.districts.filter((d: any) => norm(d.id) === k || norm(d.name) === k).map((d: any) => ({ S, d })));
  if (!hits.length) throw new ApiError(404, `No district '${district}'${state ? " in " + state : ""}`, state ? `List ${state}'s districts with the state alone` : "Give the state too, or list a state's districts");
  if (hits.length > 1) throw new ApiError(400, `'${district}' is a district in more than one state`, `Give the state: ${hits.map((h: any) => h.S.id).join(", ")}`);
  const rec = await stateRecord(hits[0].S), d = rec.districts.find((x: any) => x.id === hits[0].d.id);
  if (!d) throw new ApiError(503, `${rec.name}'s file does not hold '${district}' yet`, `See ${rec.url}`);
  const S = rec;
  return { state: S.state, state_name: S.name, ...d, url: `${S.url}?district=${d.id}#map`, columns: S.columns, observed_source: S.observed, projected_source: S.projected, conditions_source: S.conditions, overlap_lines: S.overlap_lines, state_figures: S.state_figures, indicators: R._meta.indicators };
}

// ---- the site's own files, read when asked and kept an hour in memory (never bundled, so an answer is never older than the site) ----
const FILES = new Map<string, { at: number; body: any }>();
// a read that stalls, before or during the body, is left after its time and asked once more: a caller never waits on it
const STALLED = Symbol("stalled");
async function within<T>(work: (signal: AbortSignal) => Promise<T>, ms: number): Promise<T | typeof STALLED> {
  const stop = new AbortController(); let timer: any;
  const late = new Promise<typeof STALLED>(done => { timer = setTimeout(() => { done(STALLED); stop.abort(); }, ms); });
  const job = work(stop.signal); job.catch(() => { /* a stopped read is not an error of its own */ });
  try { return await Promise.race([job, late]); } finally { clearTimeout(timer); }
}
async function siteFile(path: string, kind: "json" | "text", ms = 3600e3): Promise<any> {
  const hit = FILES.get(path);
  if (hit && Date.now() - hit.at < ms) return hit.body;
  try {
    const read = async (signal: AbortSignal) => { const r = await fetch(SITE + path, { signal, cf: { cacheTtl: 3600 } } as RequestInit); return { status: r.status, ok: r.ok, body: r.ok ? (kind === "json" ? await r.json() : await r.text()) : null }; };
    let r = await within(read, 2500); if (r === STALLED) r = await within(read, 4000);
    if (r !== STALLED && r.status === 404) throw new ApiError(404, `No page at ${path}`, "Find pages with search_common_shade.");
    if (r !== STALLED && r.ok) { const body = r.body; if (FILES.size > 40) FILES.clear(); FILES.set(path, { at: Date.now(), body }); return body; }
  } catch (e) { if (e instanceof ApiError) throw e; /* otherwise the answer below */ }
  if (hit) return hit.body;
  throw new ApiError(503, "The site could not be read just now", `Try again shortly, or open ${SITE}${path}`);
}

// every page, by title, description and keywords: the same index the site's own search reads
export async function searchSite(q: string) {
  const w = words(q); if (!w.length) throw new ApiError(400, "Give at least one word to look for");
  const idx: any[] = await siteFile("/search-index.json", "json");
  return idx.map(r => { const t = hay(r.t), h = hay(r.t, r.d, r.k, r.g); return { r, n: w.every(x => h.includes(x)) ? w.filter(x => t.includes(x)).length : -1 }; })
    .filter(x => x.n >= 0).sort((a, b) => b.n - a.n).map(({ r }) => ({ title: r.t, description: r.d || null, section: r.g || null, path: r.u, url: SITE + r.u }));
}
// one page as text: the Markdown copy the site publishes beside every page. Only this site's own paths, never another address
export async function readPage(path: string, from = 0) {
  let p = String(path || "").trim();
  if (p.startsWith(SITE + "/")) p = p.slice(SITE.length);
  p = p.replace(/[?#].*$/, "").replace(/index\.(html|md)$/, "");
  if (!/^\/([a-z0-9][A-Za-z0-9_-]*\/)*$/.test(p)) throw new ApiError(400, "path must be a page of this site, for example /cities/delhi/", "Find pages with search_common_shade.");
  const t: string = await siteFile(p + "index.md", "text"), MAX = 40000;
  if (/^\s*<(!doctype|html)/i.test(t)) throw new ApiError(404, `No text copy of ${p}`, "Find pages with search_common_shade.");
  if (from >= t.length && from > 0) throw new ApiError(400, `This page has ${t.length} characters`, "Start from a smaller number.");
  const end = Math.min(t.length, from + MAX);
  return { path: p, characters: t.length, from, to: end, next_from: end < t.length ? end : null, text: t.slice(from, end), url: SITE + p };
}

// calls, tenders and jobs: the hub's own file. Withdrawn listings and passed deadlines are left out unless asked for
export const OPP_KINDS = ["employment", "consultancy", "fellowship", "studentship", "research-post", "grant", "challenge", "rfp", "partnership"] as const;
export const pick = (i: any, today: string) => ({
  id: i.id, title: i.title, organisation: i.org_name, kind: i.cat, for: i.who, summary: i.summary, heat_relevance: i.rel, why_relevant: i.rel_why,
  places: i.countries, location: i.location || null, eligibility_as_stated: i.elig_text || i.eligibility_geo || null, amount_or_pay_as_published: i.comp_text || (i.amount && (i.amount.text || i.amount)) || null,
  deadline: i.deadline ? { date: i.deadline.date, wording: i.deadline.wording } : null, deadline_passed: i.deadline?.date ? i.deadline.date < today : null,
  status_stated_by_the_listing: i.stated_status || "not stated", withdrawn: !!i.withdrawn, source_checked: i.check?.checked || null, official_listing: i.official_url, url: `${SITE}/opportunities/${i.id}/`
});
export async function searchOpportunities(f: { q?: string; kind?: string; for?: string; place?: string; include_past?: boolean }, today = new Date().toISOString().slice(0, 10)) {
  const file: any = await siteFile("/opportunities/opportunities.json", "json");
  return file.items.filter((i: any) => (!f.kind || i.cat === f.kind) && (!f.for || i.who === f.for) &&
    (f.include_past || (!i.withdrawn && i.stated_status !== "closed" && !(i.deadline?.date && i.deadline.date < today))) &&
    (!f.place || hay(i.countries, i.cities, i.location, i.geo_text).includes(norm(f.place))) && matches(f.q, i.title, i.org_name, i.summary, i.themes, i.cat))
    .sort((a: any, b: any) => (a.deadline?.date || "9999").localeCompare(b.deadline?.date || "9999")).map((i: any) => pick(i, today));
}

// the heat taxonomy: approved terms and evidence statements of the published edition
export const TAXONOMY_URL = `${SITE}/evidence/heat-taxonomy/`;
export function heatTerms(q?: string) {
  const T = data.taxonomy;
  if (!T) throw new ApiError(503, "The heat taxonomy is not published just now", TAXONOMY_URL);
  const id = norm(q).toUpperCase(), about = (t: any) => T.statements.filter((s: any) => s.subject === t.id || s.object === t.id);
  const name = (x: string) => { const t = T.terms.find((y: any) => y.id === x); return t ? { id: x, label: t.label } : { id: x }; };
  const full = (t: any) => ({ ...t, broader: t.broader.map(name), related: t.related.map(name), statements: about(t) });
  if (!words(q).length) return { edition: T.edition, status: T.status, facets: T.facets, terms: T.terms.length, statements: T.statements.length, url: TAXONOMY_URL };
  const one = T.terms.find((t: any) => t.id === id || norm(t.label) === norm(q) || t.also.some((a: string) => norm(a) === norm(q)));
  if (one) return { edition: T.edition, term: full(one), url: one.url };
  const terms = T.terms.filter((t: any) => matches(q, t.label, t.also, t.definition)), statements = T.statements.filter((s: any) => matches(q, s.id, s.claim, s.scope));
  return { edition: T.edition, terms: terms.slice(0, 15).map((t: any) => ({ id: t.id, label: t.label, facet: t.facet, definition: t.definition, uri: t.uri, url: t.url })), terms_found: terms.length, statements: statements.slice(0, 10), statements_found: statements.length, url: TAXONOMY_URL };
}

// the knowledge graph as published: which records carry which terms, and back. Read from the taxonomy's own open file.
export const LINKS_URL = `${SITE}/evidence/heat-taxonomy/connections/`;
export async function heatConnections(q?: string, collection?: string) {
  const R: any = await siteFile("/evidence/heat-taxonomy/connections/record-index.json", "json");
  if (collection && !R.collections.some((c: any) => c.collection === collection)) throw new ApiError(400, `Unknown collection '${collection}'`, `Collections: ${R.collections.map((c: any) => c.collection).join(", ")}`);
  const head = { edition: R.edition, release_date: R.releaseDate, meaning: R.meaning };
  if (!words(q).length && !collection) return { ...head, counts: R.counts, collections: R.collections, open_files: ["snapshot.json", "scheme.jsonld", "scheme.ttl"].map(f => `${TAXONOMY_URL}downloads/${f}`), total: 0, results: [] as any[] };
  const pick = (r: any) => ({ record: r.record, collection: r.collection, label: r.label, url: r.page ? SITE + r.page : null,
    terms: r.concepts.map((c: any) => ({ id: c.id, label: c.label, uri: c.uri, from_field: c.field, records_own_words: c.quote })) });
  const rows = R.records.filter((r: any) => !collection || r.collection === collection), T = data.taxonomy, id = String(q ?? "").trim().toUpperCase();
  const term = T && words(q).length ? T.terms.find((t: any) => t.id === id || norm(t.label) === norm(q) || t.also.some((a: string) => norm(a) === norm(q))) : null;
  if (term) {
    const name = (x: string) => { const t = T.terms.find((y: any) => y.id === x); return { id: x, label: t ? t.label : null, url: t ? t.url : null }; };
    const results = rows.filter((r: any) => r.concepts.some((c: any) => c.id === term.id)).map(pick);
    return { ...head, term: { id: term.id, label: term.label, uri: term.uri, url: term.url, broader: term.broader.map(name), narrower: T.terms.filter((t: any) => t.broader.includes(term.id)).map((t: any) => name(t.id)), related: term.related.map(name) },
      statements: T.statements.filter((x: any) => x.subject === term.id || x.object === term.id).map((x: any) => ({ id: x.id, relation: x.relation, subject: x.subject, object: x.object, claim: x.claim, limitation: x.limitation, sources: x.sources, uri: x.uri, url: x.url })), total: results.length, results };
  }
  const one = rows.find((r: any) => norm(r.record) === norm(q)), results = (one ? [one] : rows.filter((r: any) => matches(q, r.record, r.label, r.concepts.map((c: any) => c.label)))).map(pick);
  return { ...head, total: results.length, results };
}
