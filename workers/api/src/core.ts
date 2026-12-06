// Common Shade partner API: the read-only queries shared by the REST routes (index.ts) and the MCP tools (mcp.ts),
// so both answer from one implementation. Data comes from src/data/bundle.json, written by tools/build-api-bundle.js
// from the site's own files. Nothing here fetches, stores or logs anything.
import B from "./data/bundle.json";

export const SITE = "https://beattheheat.asia";
// the planned custom address; answers use the address they were reached at (index.ts), so a workers.dev deploy is right too
export const API = "https://api.beattheheat.asia";
export const SOURCE = "Common Shade (beattheheat.asia)";
export const LICENSE = "CC BY 4.0";
export const data: any = B;

export const CAVEATS = {
  general: "Evidence summaries for awareness and planning. Not financial, insurance, legal or medical advice.",
  signals: "A step shows only what its sources show. A step without checked evidence reads 'not verified', never 'failed' or 'delivered'; a scheduled date passing is not proof of delivery or compliance.",
  basis: "Exploratory open-data figures only: not actuarial pricing, not insurance or financial advice, and not an offer or a quote.",
  solutions: "An evidence label describes the strongest source found for a solution, not proof that it protects people everywhere. Costs keep their own currency, year and rate; they are not quotes.",
  haps: "A listing shows that a plan document was found and its link checked. It is not an assessment of the plan or of how it was carried out.",
  actions: "Options to discuss locally, not instructions. Each card's status describes its evidence.",
  aidmi: "AIDMI's Southasiadisasters.net issues, indexed by Common Shade: a practitioner newsletter, not peer-reviewed or graded. Quotes and descriptions are AIDMI's words, credited and not covered by CC BY 4.0; credit AIDMI and link the issue. Quotes carry no figures. Topics and groups are keyword matches, not reviewed by a person.",
  lenses: "An index of documents read on Common Shade's system lenses (the cooling trap; food, seeds and cold chains), with each document's check: 'checked' means it opened and its own words were found, not that Common Shade endorses it. Not advice on products, crops, prices or investment.",
  finance: "An index of documents read on Common Shade's Fund lenses, with each document's check: 'checked' means it opened and its own words were found, not that Common Shade endorses it. Not financial, regulatory or investment advice.",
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
    (!f.setting || s.settings.includes(f.setting) || s.places.includes(f.setting)) &&
    (min < 0 || (s.strongest_evidence && EVIDENCE.indexOf(s.strongest_evidence) <= min)) &&
    (!f.cycle || s.loops.includes(f.cycle)) &&
    (!f.cost || (f.cost === "known" ? !!s.cost : f.cost === "unknown" ? !s.cost : (s.cost?.usd?.value != null && s.cost.usd.value <= (maxUsd as number)))) &&
    matches(f.q, s.name, s.family, s.how_it_works, s.systems, s.levers));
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
    solutions: data.solutions.filter((s: any) => s.loops.includes(l.id)).map((s: any) => ({ id: s.id, name: s.name, strongest_evidence: s.strongest_evidence, url: s.url }))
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
