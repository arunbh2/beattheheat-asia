// Common Shade remote MCP server: read-only tools over the same queries as the REST API (core.ts).
// Stateless: a fresh McpServer per request, served by createMcpHandler (Streamable HTTP) in index.ts.
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import * as C from "./core";

const RO = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

function reply(body: unknown, url: string, caveats: string[] = []) {
  const out = { ...(body as object), _meta: C.meta(url, caveats) };
  return { content: [{ type: "text" as const, text: JSON.stringify(out, null, 1) }] };
}
function wrap(fn: () => ReturnType<typeof reply>) {
  try { return fn(); } catch (e: any) {
    const msg = e instanceof C.ApiError ? `${e.message}${e.hint ? `. ${e.hint}` : ""}` : "The request could not be answered.";
    return { isError: true, content: [{ type: "text" as const, text: msg }] };
  }
}
async function wrapAsync(fn: () => Promise<ReturnType<typeof reply>>) {
  try { return await fn(); } catch (e: any) {
    const msg = e instanceof C.ApiError ? `${e.message}${e.hint ? `. ${e.hint}` : ""}` : "The request could not be answered.";
    return { isError: true, content: [{ type: "text" as const, text: msg }] };
  }
}
const take = <T>(rows: T[], n?: number) => ({ total: rows.length, shown: Math.min(rows.length, n ?? 10), results: rows.slice(0, n ?? 10) });

export function createServer() {
  const s = new McpServer({ name: "common-shade", title: "Common Shade: open evidence on extreme heat", version: "1.0.0", websiteUrl: C.SITE },
    { instructions: `${C.PLATFORM.descriptor} ${C.PLATFORM.coverage} ${C.PLATFORM.no_record} Read-only, from ${C.SOURCE}, licensed ${C.LICENSE}. Cite the 'url' of each record. ${C.CAVEATS.general}` });

  s.registerTool("get_city_heat_profile", {
    title: "City heat profile",
    description: "Heat profile of a covered city in South or Southeast Asia: kind of heat, heat action plan status, groups at risk, vicious cycles, tracked Signals, hottest-day trigger levels and links. Says plainly what is not available (live WBGT, PM2.5).",
    inputSchema: z.object({ city: z.string().min(2).max(60).describe("City name or id, for example 'Dhaka' or 'hochiminh'") }).strict(),
    annotations: RO
  }, async ({ city }) => wrap(() => { const p = C.cityProfile(city); return reply(p, p.url || `${C.SITE}/cities/`, [C.CAVEATS.city_live, C.CAVEATS.signals]); }));

  s.registerTool("search_solutions", {
    title: "Search heat solutions",
    description: "Search the solutions library (active cooling, passive design, policy and finance) by words, setting and minimum evidence level. Each result carries its evidence label, cost as published and a citation URL.",
    inputSchema: z.object({
      query: z.string().max(120).optional().describe("Words to match, for example 'cool roof' or 'fans'"),
      setting: z.enum(C.SETTINGS as [string, ...string[]]).optional().describe("Where it is used"),
      evidence_level: z.enum(C.EVIDENCE).optional().describe("Minimum evidence: evaluated is strongest, concept weakest"),
      max_results: z.number().int().min(1).max(25).optional().describe("Default 10")
    }).strict(),
    annotations: RO
  }, async ({ query, setting, evidence_level, max_results }) => wrap(() =>
    reply(take(C.searchSolutions({ q: query, setting, evidence: evidence_level }).map(C.solutionLite), max_results), `${C.SITE}/solutions/`, [C.CAVEATS.solutions])));

  s.registerTool("get_solution", {
    title: "One heat solution in full",
    description: "One solution from the library in full, as its card on /solutions/ shows it: how it works, what makes it work, what could stop it, cost, upkeep, who pays, fairness and risks, evidence, examples and, for active cooling and policy, their own fields. page_fields carries the card's words for every field the structured fields do not already hold in full. Get ids from search_solutions.",
    inputSchema: z.object({ id: z.string().min(2).max(120).describe("Solution id, for example from search_solutions") }).strict(),
    annotations: RO
  }, async ({ id }) => wrap(() => { const x = C.solutionById(id); return reply(x, x.url, [C.CAVEATS.solutions]); }));

  s.registerTool("get_vicious_cycles", {
    title: "Vicious cycles of heat",
    description: "The map's vicious cycles (how heat harms feed each other), with their consequences, break points and institutional levers. Give a cycle id for its full detail, a keyword or system (for example 'water', 'health', 'sleep') to search, or nothing for the overview.",
    inputSchema: z.object({ system_or_keyword: z.string().max(80).optional() }).strict(),
    annotations: RO
  }, async ({ system_or_keyword }) => wrap(() => {
    const id = (system_or_keyword || "").trim().toLowerCase();
    if (C.data.cycles.some((l: any) => l.id === id)) { const c = C.cycleById(id); return reply(c, c.url); }
    return reply(C.searchCycles(system_or_keyword), `${C.SITE}/loops/`);
  }));

  s.registerTool("search_indian_haps", {
    title: "Search India's heat action plans",
    description: "Search the archive of Indian heat action plans and related documents by state and words. Returns titles, years, publishers and checked links to the documents.",
    inputSchema: z.object({
      state: z.string().max(60).optional().describe("Indian state or union territory as listed, for example 'Gujarat'"),
      query: z.string().max(120).optional().describe("Words to match in the title, city, publisher or language"),
      max_results: z.number().int().min(1).max(25).optional()
    }).strict(),
    annotations: RO
  }, async ({ state, query, max_results }) => wrap(() => reply(take(C.searchHaps({ state, q: query }), max_results), `${C.SITE}/resources/heat-action-plans/india/`, [C.CAVEATS.haps])));

  s.registerTool("get_signals", {
    title: "Signals: developments on heat",
    description: "Commitments, findings, gatherings and guidance on heat that Common Shade follows, newest first, each with the furthest step its sources show and how that step was checked.",
    inputSchema: z.object({
      place: z.string().max(60).optional().describe("City or country, for example 'Singapore' or 'India'"),
      kind: z.enum(C.SIGNAL_KINDS as [string, ...string[]]).optional(),
      status: z.string().max(40).optional().describe("A step such as 'adopted' or 'announced', or 'checked' / 'not verified'"),
      limit: z.number().int().min(1).max(25).optional()
    }).strict(),
    annotations: RO
  }, async ({ place, kind, status, limit }) => wrap(() => reply(take(C.searchSignals({ place, kind, status }), limit), `${C.SITE}/signals/`, [C.CAVEATS.signals])));

  s.registerTool("get_underwriter_basis_risk", {
    title: "Heat trigger levels and basis risk",
    description: "Hottest-day return levels (1 in 2, 5 and 10 years, 1991 to 2020) from ERA5-Land and, where a nearby NOAA station passed completeness rules, the station-versus-grid gap. Exploratory open data for understanding parametric heat cover.",
    inputSchema: z.object({ city_or_country: z.string().min(2).max(60) }).strict(),
    annotations: RO
  }, async ({ city_or_country }) => wrap(() => {
    let rows = C.basisRisk({ city: city_or_country });
    if (!rows.length) rows = C.basisRisk({ country: city_or_country });
    if (!rows.length) throw new C.ApiError(404, `No trigger record for '${city_or_country}'`, `Covered: ${C.data.basis_risk.map((r: any) => r.name).join(", ")}`);
    return reply({ results: rows, method: C.data.basis_meta }, rows.length === 1 ? rows[0].url : `${C.SITE}/paying-when-heat-strikes/insurance/city-records/`, [C.CAVEATS.basis]);
  }));

  s.registerTool("get_practical_actions", {
    title: "Practical actions by setting",
    description: "Practical options for a setting (work, homes, schools, clinics, neighbourhoods, summer): the problems people name and the action cards that answer them, with who acts, running costs and evidence status.",
    inputSchema: z.object({
      setting: z.string().min(3).max(40).describe(`One of ${C.ACTION_SETTINGS.join(", ")} (workplaces, home and similar also work)`),
      audience: z.string().max(40).optional().describe("Who acts or is protected, for example 'employers', 'city', 'workers'")
    }).strict(),
    annotations: RO
  }, async ({ setting, audience }) => wrap(() => { const a = C.practicalActions(setting, audience); return reply(a, a.url, [C.CAVEATS.actions]); }));

  s.registerTool("search_aidmi_corpus", {
    title: "Search AIDMI's Southasiadisasters.net issues on heat",
    description: "Search an index of the All India Disaster Mitigation Institute's Southasiadisasters.net issues on extreme heat, by words, theme, topic (intervention) or group. Returns each issue's title, month, AIDMI's own description, short quotes with their PDF page, and direct aidmi.org links. Credit AIDMI and link the issue whenever you use a record; quotes are AIDMI's words, not covered by CC BY 4.0, and carry no figures.",
    inputSchema: z.object({
      query: z.string().max(120).optional().describe("Words to match, for example 'parametric insurance' or 'small businesses'"),
      theme: z.enum(C.AIDMI.vocab.themes as [string, ...string[]]).optional().describe("An editorial theme from the index"),
      intervention: z.enum(C.AIDMI.vocab.interventions as [string, ...string[]]).optional().describe("A topic the issue returns to, matched by keyword"),
      group: z.enum(C.AIDMI.vocab.groups as [string, ...string[]]).optional().describe("A group the issue returns to, matched by keyword"),
      max_results: z.number().int().min(1).max(25).optional().describe("Default 10")
    }).strict(),
    annotations: RO
  }, async ({ query, theme, intervention, group, max_results }) => wrap(() =>
    reply({ credit: C.AIDMI.meta.attribution, rights: C.AIDMI.meta.rights, ...take(C.searchAidmi({ q: query, theme, intervention, group }), max_results) }, C.AIDMI.meta.page, [C.CAVEATS.aidmi])));

  s.registerTool("search_finance_sources", {
    title: "Search documents on public finance, banks and private capital for heat",
    description: "Search the documents read on Common Shade's three Fund lenses (public finance and procurement; banks, microfinance and regulators; private capital and markets) for extreme heat in South and Southeast Asia: budgets, finance commission reports, regulators' circulars, development finance records and investors' studies. Returns each document's title, institution, place, year, kind (official, multilateral or industry, independent), the lens page that reads it, its link and its check.",
    inputSchema: z.object({
      query: z.string().max(120).optional().describe("Words to match, for example 'SDRF', 'stress test' or 'district cooling'"),
      page: z.enum(C.FINANCE_PAGES as [string, ...string[]]).optional().describe("The lens page"),
      kind: z.enum(C.FINANCE_KINDS as [string, ...string[]]).optional().describe("official, multilateral (or industry) or independent"),
      check: z.enum(["checked", "not confirmed"]).optional().describe("Only documents whose own words were found ('checked'), or the rest"),
      place: z.string().max(12).optional().describe("A place code as in the lists, for example IN, BD, PH, Global"),
      max_results: z.number().int().min(1).max(25).optional().describe("Default 10")
    }).strict(),
    annotations: RO
  }, async ({ query, page, kind, check, place, max_results }) => wrap(() =>
    reply(take(C.searchFinanceSources({ q: query, page, kind, check, place }), max_results), `${C.SITE}/sources/#fund-lenses`, [C.CAVEATS.finance])));

  s.registerTool("search_system_lens_sources", {
    title: "Search documents on cooling markets and the food system under heat",
    description: "Search the documents read on Common Shade's two system lenses for extreme heat in South and Southeast Asia: the cooling trap (air-conditioner markets, efficiency standards, refrigerants, passive cooling) and food, seeds and cold chains (crops, livestock, fisheries, cold chains, food prices, crop insurance). Returns each document's title, institution, place, year, kind (official, multilateral or industry, independent), the lens page that reads it, its link and its check.",
    inputSchema: z.object({
      query: z.string().max(120).optional().describe("Words to match, for example 'MEPS', 'cold chain' or 'rice'"),
      page: z.enum(C.LENS_PAGES as [string, ...string[]]).optional().describe("The lens page"),
      kind: z.enum(C.FINANCE_KINDS as [string, ...string[]]).optional().describe("official, multilateral (or industry) or independent"),
      check: z.enum(["checked", "not confirmed"]).optional().describe("Only documents whose own words were found ('checked'), or the rest"),
      place: z.string().max(24).optional().describe("A place code as in the lists, for example IN, BD, ASEAN, Global"),
      max_results: z.number().int().min(1).max(25).optional().describe("Default 10")
    }).strict(),
    annotations: RO
  }, async ({ query, page, kind, check, place, max_results }) => wrap(() =>
    reply(take(C.searchLensSources({ q: query, page, kind, check, place }), max_results), `${C.SITE}/sources/#system-lenses`, [C.CAVEATS.lenses])));

  s.registerTool("get_city_water_pulse", {
    title: "Water figures for a covered city",
    description: "Modelled water figures for one covered city in South or Southeast Asia, from Common Shade's daily water pulse: rain in the last 30 days, reference evapotranspiration over 7 days, the highest vapour pressure deficit over 7 days, soil moisture in the top metre and river flow at the nearest model river cell, each dated, with the longer-term baseline and any local report (active or historical). Figures only: no stress level or ranking. null means not available. Every answer carries citation and canonical_url.",
    inputSchema: z.object({ city_id: z.string().min(2).max(60).describe("City id or name, for example 'akola', 'Jalgaon' or 'hochiminh'") }).strict(),
    annotations: RO
  }, async ({ city_id }) => wrap(() => { const r = C.cityWaterPulse(city_id); return reply(r, r.canonical_url, [C.CAVEATS.water]); }));

  s.registerTool("list_city_water_pulse", {
    title: "Water figures for every covered city",
    description: "The water pulse for every covered city, or for the cities in one country, listed alphabetically by name and never ranked or filtered on a value: each city's modelled figures (30-day rain, 7-day reference evapotranspiration, highest vapour pressure deficit, soil moisture in the top metre, river flow at the nearest model river cell) with their dates, and whether a local report exists. Every answer carries citation and canonical_url.",
    inputSchema: z.object({ country: z.string().max(40).optional().describe("Country name, for example 'India' or 'Viet Nam'") }).strict(),
    annotations: RO
  }, async ({ country }) => wrap(() => reply(C.listWaterPulse(country), C.PULSE_URL, [C.CAVEATS.water])));

  s.registerTool("get_country_scaffold", {
    title: "Heat resilience, stage by stage, for a covered country",
    description: "Common Shade's checked records for one covered country in South or Southeast Asia, in five stages (know the hazard, see places and people, protect, act and fund, learn): country-average projections of hot days, hot nights and the hottest day; modelled afternoon heat stress (WBGT and UTCI) in its covered cities; and, for countries read lever by lever, each lever's state (found, announced, not found in the sources read) with the checked lines, their sources and who holds the next decision where a source names one. Give no country for the list of countries. Never a score, rank or comparison between countries.",
    inputSchema: z.object({ country: z.string().min(2).max(40).optional().describe("Country id, name or ISO3 code, for example 'india', 'Bangladesh' or 'NPL'") }).strict(),
    annotations: RO
  }, async ({ country }) => wrap(() => { if (!country) return reply({ results: C.listScaffold() }, C.SCAFFOLD_URL, [C.CAVEATS.scaffold]); const r = C.countryScaffold(country); return reply(r, r.url, [C.CAVEATS.scaffold]); }));

  s.registerTool("get_unit_costs", {
    title: "Unit costs from awarded public contracts, for a covered country",
    description: "What things a heat plan budgets (for example a hand pump or a borehole) have cost in awarded public contracts in one covered country, read from open contracting data with a reuse licence: the award value divided by the count the tender title states, as ranges by currency and three-year band, with a median only from three awards and each award listed otherwise. Give no country for the list of countries that have a library (India and Indonesia so far); a country absent has no open contracting data with a reuse licence found, which is not a zero. A reference for a team's own figures, never a default, a price or a quote; nothing converted between currencies; suppliers not named; never a comparison between countries.",
    inputSchema: z.object({ country: z.string().min(2).max(40).optional().describe("Country id, for example 'india' or 'indonesia'"), item: z.string().max(40).optional().describe("Item id, for example 'hand-pump' or 'borehole'") }).strict(),
    annotations: RO
  }, async ({ country, item }) => wrap(() => { if (!country) return reply(C.listUnitCosts(), C.COSTS_URL, [C.CAVEATS.costs]); const r = C.unitCosts(country, item); return reply(r, r.url, [C.CAVEATS.costs]); }));

  s.registerTool("get_csr_rules", {
    title: "Company giving (CSR) rules and heat, for a covered country",
    description: "Common Shade's checked lines on corporate social responsibility (CSR) rules in one covered country in South or Southeast Asia (Bangladesh, India, Indonesia, Nepal, the Philippines, Sri Lanka, Thailand), each with its source and check, the heat protections and implementers it speaks to (Common Shade's reading), and four common questions (running costs, public bodies, staff costs, more than one year) answered only from checked lines, otherwise 'not found in the sources read', which is not a no. Give a protection (water, shade, cooling, warn, health, income, green, data) to keep only the lines that speak to it. Give no country for the list. No company named, no score, no eligibility verdict, no spending figure; not legal or tax advice.",
    inputSchema: z.object({ country: z.string().min(2).max(40).optional().describe("Country code or name, for example 'in', 'India' or 'Sri Lanka'"), protection: z.string().max(20).optional().describe("A heat protection id, for example 'water' or 'cooling'") }).strict(),
    annotations: RO
  }, async ({ country, protection }) => wrap(() => { if (!country) return reply(C.listCsr(), C.CSR_URL, [C.CAVEATS.csr]); const r = C.csrRules(country, protection); return reply(r, r.url, [C.CAVEATS.csr]); }));

  s.registerTool("get_district_heat", {
    title: "How the hot season has changed in an Indian district",
    description: "Common Shade's India heat atlas for one district: days over 40 °C from March to May, nights above 26 °C and 30 °C, the longest run over 40 °C and the hottest day, observed since 1979 (NOAA CPC, shown only where it passed a check against India Meteorological Department's gridded record; figures as [average 1991-2020, last ten years, change across the record, clear trend]) and projected to 2041-2060 and at 2 °C of warming (NEX-GDDP-CMIP6, as [median change, 10th percentile, 90th percentile, models agreeing, models]), with Census 2011 conditions (electricity, water within premises, clean cooking fuel, women's schooling, older persons) and whether the district meets two fixed lines (days over 40 °C rose by at least 5 and fewer than 50% of households had water on premises). A null means not shown or not read, never zero. Not a forecast, warning or advice; never a ranking.",
    inputSchema: z.object({ district: z.string().min(2).max(60).describe("District name or id, for example 'Akola' or 'nanded'"), state: z.string().min(2).max(60).optional().describe("State or union territory, needed when a district name is used in more than one, for example 'maharashtra'") }).strict(),
    annotations: RO
  }, async ({ district, state }) => wrapAsync(async () => { const r = await C.districtHeat(district, state); return reply(r, r.url, [C.CAVEATS.atlas]); }));

  s.registerTool("list_atlas_districts", {
    title: "States and districts in the India heat atlas, alphabetical",
    description: "Every state and union territory in Common Shade's India heat atlas, or one state's districts, in alphabetical order with ids for get_district_heat. Names only: never ordered by a value.",
    inputSchema: z.object({ state: z.string().min(2).max(60).optional().describe("A state or union territory, for example 'maharashtra'; leave out for the list of states") }).strict(),
    annotations: RO
  }, async ({ state }) => wrap(() => { const l: any = C.listAtlas(state); return reply(l, l.url || C.ATLAS_URL, [C.CAVEATS.atlas]); }));

  s.registerTool("search_common_shade", {
    title: "Search every page of Common Shade",
    description: "Find pages of the site by words in their title, description and keywords: guides, tools, briefs, city pages, sources and more. Use it when no other tool fits, then read_page for the text.",
    inputSchema: z.object({ query: z.string().min(2).max(120), max_results: z.number().int().min(1).max(25).optional().describe("Default 10") }).strict(),
    annotations: RO
  }, async ({ query, max_results }) => wrapAsync(async () => reply(take(await C.searchSite(query), max_results), `${C.SITE}/`)));

  s.registerTool("read_page", {
    title: "Read one page of Common Shade as text",
    description: "The text of one page of the site, with its sources and limits, as the site publishes it for AI readers. Up to 40,000 characters at a time; next_from says where to go on.",
    inputSchema: z.object({ path: z.string().min(1).max(200).describe("A page path or address, for example '/cities/delhi/'"), from: z.number().int().min(0).max(2000000).optional().describe("Character to start from; default 0") }).strict(),
    annotations: RO
  }, async ({ path, from }) => wrapAsync(async () => { const r = await C.readPage(path, from ?? 0); return reply(r, r.url); }));

  s.registerTool("search_opportunities", {
    title: "Heat calls, tenders, fellowships and jobs",
    description: "Listings from Heat Opportunities, earliest deadline first, each with why it is relevant to heat, its deadline and eligibility as published, the date its source was checked and the official listing. Closed, withdrawn and past listings are left out unless include_past is true.",
    inputSchema: z.object({
      query: z.string().max(120).optional(), kind: z.enum(C.OPP_KINDS).optional().describe("rfp is a tender"),
      for: z.enum(["individual", "organisation"]).optional().describe("Who can apply"), place: z.string().max(60).optional().describe("Country or city as the listing names it, or a two-letter country code"),
      include_past: z.boolean().optional(), max_results: z.number().int().min(1).max(25).optional()
    }).strict(),
    annotations: RO
  }, async ({ max_results, query, ...f }) => wrapAsync(async () => reply(take(await C.searchOpportunities({ ...f, q: query }), max_results), `${C.SITE}/opportunities/`, [C.CAVEATS.opportunities])));

  s.registerTool("get_heat_terms", {
    title: "Heat terms and evidence statements",
    description: "Common Shade's heat taxonomy, a working edition: give a term, its id (for example CS-C-000114) or words for definitions, what a term includes and excludes, broader and related terms, and approved evidence statements with their source and limitation. Nothing given returns the overview.",
    inputSchema: z.object({ query: z.string().max(120).optional().describe("For example 'cool roof', 'wet-bulb' or 'CS-C-000114'") }).strict(),
    annotations: RO
  }, async ({ query }) => wrap(() => { const r: any = C.heatTerms(query); return reply(r, r.url, [C.CAVEATS.taxonomy]); }));

  s.registerTool("get_heat_connections", {
    title: "How records, terms and statements connect",
    description: "The published knowledge graph, one step at a time: give a term (its id or label) for the records that carry it, its broader, narrower and related terms and the approved statements about it; give a record id (for example solutions:active_bldc_ceiling_fan) or words for the terms on matching records. Nothing given returns the counts, the collections and the open files. A classification is not evidence that something worked.",
    inputSchema: z.object({ query: z.string().max(120).optional().describe("For example 'Workplace', 'CS-C-000032' or 'businesses:75f'"), collection: z.string().max(60).optional().describe("One collection, as named in the overview"), limit: z.number().int().min(1).max(25).optional() }).strict(),
    annotations: RO
  }, async ({ query, collection, limit }) => wrapAsync(async () => { const { results, total, ...r }: any = await C.heatConnections(query, collection); return reply({ ...r, ...take(results, limit) }, r.term?.url || C.LINKS_URL, [C.CAVEATS.taxonomy, C.CAVEATS.links]); }));

  return s;
}
