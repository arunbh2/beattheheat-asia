// Tests for the Common Shade partner API: every /v1 endpoint, the OpenAPI document and the MCP server over POST /mcp.
import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import bundle from "../src/data/bundle.json";

// counts come from the bundle the site builds, never typed: the map grows
const B = bundle as any;
const N = { cycles: B.cycles.length, consequences: B.consequences.length, break_points: B.levers.length, institutional_levers: B.institutions.length };

import * as core from "../src/core";
import { earlier } from "../src/index";
import ORIGIN from "../../../data/site/origin.json";
const BASE = ORIGIN.api, SITE = ORIGIN.canonical;
const get = (p: string, init?: RequestInit) => (exports as any).default.fetch(new Request(BASE + p, init)) as Promise<Response>;
const body = async (p: string) => { const r = await get(p); return { r, j: await r.json() as any }; };

function envelope(r: Response, j: any, status = 200) {
  expect(r.status).toBe(status);
  expect(r.headers.get("access-control-allow-origin")).toBe("*");
  expect(r.headers.get("cache-control")).toBe("public, max-age=3600");
  expect(j._meta.source).toBe(`Common Shade (${SITE.slice(8)})`);
  expect(j._meta.license).toBe("CC BY 4.0");
  expect(j._meta.updated_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(j._meta.url.startsWith(SITE + "/")).toBe(true);
}

describe("REST /v1", () => {
  it("meta: counts match the brief and the site", async () => {
    const { r, j } = await body("/v1/meta"); envelope(r, j);
    expect(j.counts).toMatchObject(N); expect(N.cycles).toBeGreaterThan(20);
    expect(j.counts.solutions).toBe(j.counts.site.solutions);
    expect(j.counts.haps).toBe(j.counts.site.hapVerified);
    expect(j.mcp).toBe(`${BASE}/mcp`);
  });
  it("cities: list, paging, one profile, 404 with hint", async () => {
    const { r, j } = await body("/v1/cities?limit=5&offset=1"); envelope(r, j);
    expect(j.limit).toBe(5); expect(j.offset).toBe(1); expect(j.results).toHaveLength(5); expect(j.total).toBeGreaterThan(5);
    const one = await body("/v1/cities/Dhaka"); envelope(one.r, one.j);
    expect(one.j.id).toBe("dhaka"); expect(one.j.url).toBe(SITE + "/cities/dhaka/");
    expect(one.j.not_available.pm25).toBeTruthy(); expect(one.j._meta.caveats.join(" ")).toMatch(/not stored/);
    const miss = await body("/v1/cities/atlantis"); envelope(miss.r, miss.j, 404);
    expect(miss.j.error.hint).toMatch(/singapore/);
  });
  it("solutions: filters by setting, evidence, cost and cycle", async () => {
    const all = await body("/v1/solutions?limit=100"); envelope(all.r, all.j);
    const f = await body("/v1/solutions?setting=work&evidence=measured&limit=100"); envelope(f.r, f.j);
    expect(f.j.total).toBeGreaterThan(0); expect(f.j.total).toBeLessThan(all.j.total);
    for (const s of f.j.results) { expect(s.settings.concat(s.places)).toContain("work"); expect(["evaluated", "measured"]).toContain(s.strongest_evidence); }
    const cheap = await body("/v1/solutions?cost=100&limit=100");
    for (const s of cheap.j.results) expect(s.cost.usd.value).toBeLessThanOrEqual(100);
    const cyc = await body("/v1/solutions?cycle=sleep&limit=100");
    for (const s of cyc.j.results) expect(s.loops).toContain("sleep");
    const q = await body("/v1/solutions?q=fan"); expect(q.j.total).toBeGreaterThan(0);
    const pol = B.solutions.find((s: any) => s.type === "policy_and_finance") || B.solutions.find((s: any) => (s.page_fields || []).length);
    const one = await body(`/v1/solutions/${pol.id}`); envelope(one.r, one.j);
    expect(one.j.id).toBe(pol.id); expect(one.j.url).toMatch(/\/solutions\/[a-z0-9_]+\/$/); expect(Array.isArray(one.j.page_fields)).toBe(true);
    const nope = await body("/v1/solutions/no-such-solution"); envelope(nope.r, nope.j, 404); expect(nope.j.error.hint).toMatch(/search_solutions/);
    expect(q.j._meta.caveats.join(" ")).toMatch(/not quotes/);
    const bad = await body("/v1/solutions?evidence=great"); envelope(bad.r, bad.j, 400);
    const badLimit = await body("/v1/solutions?limit=500"); expect(badLimit.r.status).toBe(400);
  });
  it("cycles: overview, one cycle, keyword search, 404", async () => {
    const { r, j } = await body("/v1/cycles"); envelope(r, j);
    expect(j.counts).toEqual(N);
    const one = await body("/v1/cycles/sleep"); envelope(one.r, one.j);
    expect(one.j.url).toBe(SITE + "/loops/#sleep"); expect(Array.isArray(one.j.break_points)).toBe(true);
    const k = await body("/v1/cycles?q=water"); expect(k.j.cycles.length + k.j.consequences.length).toBeGreaterThan(0);
    expect((await get("/v1/cycles/nope")).status).toBe(404);
  });
  it("haps: state and words", async () => {
    const { r, j } = await body("/v1/haps?state=Gujarat&limit=50"); envelope(r, j);
    expect(j.total).toBeGreaterThan(0); for (const h of j.results) expect(h.state).toBe("Gujarat");
    expect(j.results[0].url).toMatch(/heat-action-plans\/india\/#IN-/);
    const q = await body("/v1/haps?q=ahmedabad"); expect(q.j.total).toBeGreaterThan(0);
    expect((await get("/v1/haps?state=Atlantis")).status).toBe(400);
  });
  it("signals: newest first, filters, honest status", async () => {
    const { r, j } = await body("/v1/signals?limit=100"); envelope(r, j);
    const dates = j.results.map((s: any) => s.latest_development || ""); expect(dates).toEqual([...dates].sort().reverse());
    for (const s of j.results) expect(s.furthest_step_with_evidence).toBeTruthy();
    expect(j._meta.caveats.join(" ")).toMatch(/not verified/);
    const sg = await body("/v1/signals?place=singapore&kind=commitment"); expect(sg.j.total).toBeGreaterThan(0);
    for (const s of sg.j.results) expect(s.kind).toBe("commitment");
    const since = await body("/v1/signals?since=2026-11-01&limit=100");
    for (const s of since.j.results) expect(s.latest_development >= "2026-11-01").toBe(true);
    expect((await get("/v1/signals?since=yesterday")).status).toBe(400);
    expect((await get("/v1/signals?kind=rumour")).status).toBe(400);
  });
  it("basis-risk: by country and city, with disclaimer", async () => {
    const { r, j } = await body("/v1/basis-risk?country=Bangladesh"); envelope(r, j);
    expect(j.total).toBeGreaterThan(0); for (const c of j.results) expect(c.country).toBe("Bangladesh");
    expect(j.method.disclaimer).toMatch(/not an offer or a quote/);
    const c = await body("/v1/basis-risk?city=Chattogram"); expect(c.j.results[0].grid.levels.in5).toBeTypeOf("number");
  });
  it("actions: setting aliases and errors", async () => {
    const { r, j } = await body("/v1/actions?setting=workplaces"); envelope(r, j);
    expect(j.id).toBe("work"); expect(j.cards.length).toBeGreaterThan(0);
    const a = await body("/v1/actions?setting=work&audience=employers"); for (const c of a.j.cards) expect(c.who.concat([c.protects, c.suits].join(" ")).join(" ")).toMatch(/employer/i);
    const m = await body("/v1/actions?setting=markets"); envelope(m.r, m.j, 400); expect(m.j.error.hint).toMatch(/setting=markets/);
    expect((await get("/v1/actions")).status).toBe(400);
  });
  it("errors and methods", async () => {
    const { r, j } = await body("/v1/nothing"); envelope(r, j, 404); expect(j.error.hint).toMatch(/\/v1\/meta/);
    expect((await get("/v1/meta", { method: "POST" })).status).toBe(405);
    const o = await get("/v1/meta", { method: "OPTIONS" }); expect(o.status).toBe(204); expect(o.headers.get("access-control-allow-origin")).toBe("*");
  });
});

describe("OpenAPI", () => {
  it("is a valid-shaped OpenAPI 3.1 document covering every route", async () => {
    const r = await get("/v1/openapi.json"); expect(r.status).toBe(200);
    const d = await r.json() as any;
    expect(d.openapi).toBe("3.1.0"); expect(d.info.title).toBeTruthy(); expect(d.info.version).toBeTruthy();
    expect(d.info.license.identifier).toBe("CC-BY-4.0");
    const paths = Object.keys(d.paths);
    for (const p of ["/v1/meta", "/v1/cities", "/v1/cities/{id}", "/v1/solutions", "/v1/cycles", "/v1/cycles/{id}", "/v1/haps", "/v1/signals", "/v1/basis-risk", "/v1/actions", "/v1/water/pulse.json", "/v1/openapi.json"]) expect(paths).toContain(p);
    const refs = JSON.stringify(d).match(/"\$ref":"#\/components\/[^"]+"/g) || [];
    for (const ref of refs) { const [, kind, name] = ref.match(/components\/(\w+)\/(\w+)/)!; expect(d.components[kind][name], ref).toBeTruthy(); }
    for (const [p, item] of Object.entries<any>(d.paths)) {
      expect(item.get.operationId, p).toBeTruthy(); expect(item.get.responses["200"], p).toBeTruthy();
      for (const prm of item.get.parameters || []) { expect(["query", "path"]).toContain(prm.in); if (prm.in === "path") { expect(prm.required).toBe(true); expect(p).toContain(`{${prm.name}}`); } }
    }
  });
});

describe("address", () => {
  it("answers with the address it was reached at, so a workers.dev deploy points to itself", async () => {
    const dev = "https://common-shade-api.example.workers.dev";
    const call = (p: string) => (exports as any).default.fetch(new Request(dev + p, { redirect: "manual" })) as Promise<Response>;
    const m = await (await call("/v1/meta")).json() as any;
    expect(m.mcp).toBe(`${dev}/mcp`); expect(m.openapi).toBe(`${dev}/v1/openapi.json`);
    const o = await (await call("/v1/openapi.json")).json() as any;
    expect(o.servers[0].url).toBe(dev);
    const r = await call("/"); expect(r.status).toBe(302); expect(r.headers.get("location")).toBe(`${dev}/v1/meta`);
  });
});

describe("water pulse", () => {
  const P = B.water_pulse;
  it("REST /v1/water/pulse.json: the daily file with credits, cached an hour, alphabetical, no tier", async () => {
    const r = await get("/v1/water/pulse.json");
    if (!P) { expect(r.status).toBe(503); return; }
    expect(r.status).toBe(200); expect(r.headers.get("cache-control")).toBe("public, max-age=3600");
    const j = await r.json() as any;
    expect(j._meta.citation).toMatch(/Common Shade/); expect(j.attribution.length).toBeGreaterThan(0);
    const names = j.cities.map((c: any) => c.name); expect(names).toEqual([...names].sort((a: string, b: string) => a.localeCompare(b)));
    expect(JSON.stringify(j)).not.toMatch(/"[a-z_]*(tier|rank|score)[a-z_]*":/i);
    for (const id of ["akola", "jalgaon", "nanded"]) expect(j.cities.some((c: any) => c.city_id === id)).toBe(true);
  });
  it("MCP: one city and the alphabetical list, each with citation and canonical_url", async () => {
    const rpc = async (name: string, args: object) => {
      const r = await get("/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-06-18" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }) });
      const t = await r.text(); const line = t.split("\n").find(l => l.startsWith("data:")); return JSON.parse(line ? line.slice(5) : t).result;
    };
    const one = await rpc("get_city_water_pulse", { city_id: "Akola" });
    if (!P) { expect(one.isError).toBe(true); return; }
    const a = JSON.parse(one.content[0].text);
    expect(a.citation).toMatch(/Common Shade/); expect(a.canonical_url).toMatch(/\/cities\/akola\/#water-pulse$/); expect(a.city.city_id).toBe("akola");
    expect(a.city.local_ground_truth.state).toBe("no_report");
    const list = JSON.parse((await rpc("list_city_water_pulse", { country: "India" })).content[0].text);
    expect(list.citation).toBeTruthy(); expect(list.canonical_url).toMatch(/\/v1\/water\/pulse\.json$/);
    expect(list.cities.every((c: any) => c.country === "India")).toBe(true);
    const missing = await rpc("get_city_water_pulse", { city_id: "Atlantis" }); expect(missing.isError).toBe(true);
  });
});

describe("REST /v1/system-lens-sources", () => {
  it("lists the cooling trap and food lens documents, filters by page, kind and words, and refuses an unknown page", async () => {
    const { r, j } = await body("/v1/system-lens-sources?limit=100"); envelope(r, j);
    expect(j.total).toBeGreaterThan(30); for (const s of j.results) { expect(s.url).toMatch(/^https?:\/\//); expect(["checked", "not confirmed"]).toContain(s.check); expect(s).not.toHaveProperty("takeaway"); }
    const ct = await body("/v1/system-lens-sources?page=cooling-trap&limit=100"); for (const s of ct.j.results) expect(s.page).toMatch(/\/understand\/cooling-trap\/$/);
    const off = await body("/v1/system-lens-sources?kind=official&limit=100"); for (const s of off.j.results) expect(s.tier).toBe(1);
    const q = await body("/v1/system-lens-sources?q=rice"); expect(q.j.total).toBeGreaterThan(0);
    const bad = await body("/v1/system-lens-sources?page=moon"); envelope(bad.r, bad.j, 400); expect(bad.j.error.message).toMatch(/page must be one of/);
  });
});

describe("REST /v1/csr-rules", () => {
  it("lists the covered countries alphabetically and answers one, keeping 'not found' apart from 'no'", async () => {
    const { r, j } = await body("/v1/csr-rules"); envelope(r, j);
    const names = j.results.map((c: any) => c.name); expect(names).toEqual([...names].sort((a: string, b: string) => a.localeCompare(b)));
    expect(j.results.length).toBe(B.csr_rules.countries.length);
    const one = await body("/v1/csr-rules/india"); envelope(one.r, one.j);
    expect(one.j.code).toBe("in"); expect(one.j.common.length).toBe(4);
    for (const q of one.j.common) expect(["found", "not found in the sources read"]).toContain(q.answer);
    expect(one.j._meta.caveats.join(" ")).toMatch(/not a no/);
    const w = await body("/v1/csr-rules/in?protection=water"); envelope(w.r, w.j);
    for (const l of w.j.lines) expect(l.protections.includes("all") || l.protections.includes("water")).toBe(true);
    const bad = await body("/v1/csr-rules/in?protection=money"); envelope(bad.r, bad.j, 400);
    const miss = await body("/v1/csr-rules/moon"); envelope(miss.r, miss.j, 404);
  });
});

describe.skipIf(!B.atlas_india)("REST /v1/district-heat", () => {
  it("lists states and a state's districts alphabetically, answers one district, and asks for the state when a name repeats", async () => {
    const { r, j } = await body("/v1/district-heat"); envelope(r, j);
    const names = j.results.map((s: any) => s.name); expect(names).toEqual([...names].sort((a: string, b: string) => a.localeCompare(b)));
    const mh = await body("/v1/district-heat?state=maharashtra"); envelope(mh.r, mh.j);
    const dn = mh.j.results.map((d: any) => d.name); expect(dn).toEqual([...dn].sort((a: string, b: string) => a.localeCompare(b)));
    const one = await body("/v1/district-heat/akola?state=maharashtra"); envelope(one.r, one.j);
    expect(one.j.url).toMatch(/\/atlas\/india\/maharashtra\/\?district=akola#map$/); expect(one.j.columns.projected.length).toBe(5);
    expect(one.j._meta.caveats.join(" ")).toMatch(/never ranked/);
    const dup: Record<string, string[]> = {}; for (const S of B.atlas_india.states) for (const d of S.districts) (dup[d.name.toLowerCase()] = dup[d.name.toLowerCase()] || []).push(S.id);
    const twice = Object.entries(dup).find(([, v]) => v.length > 1);
    if (twice) { const t = await body(`/v1/district-heat/${encodeURIComponent(twice[0])}`); envelope(t.r, t.j, 400); expect(t.j.error.hint).toMatch(/Give the state/); }
    const miss = await body("/v1/district-heat/atlantis"); envelope(miss.r, miss.j, 404);
  });
});

describe("REST /v1/country-scaffold", () => {
  it("lists every covered country alphabetically and answers one by slug, name or ISO3", async () => {
    const { r, j } = await body("/v1/country-scaffold"); envelope(r, j);
    const names = j.results.map((c: any) => c.name);
    expect(names).toEqual([...names].sort((a: string, b: string) => a.localeCompare(b)));
    const one = await body("/v1/country-scaffold/BGD"); envelope(one.r, one.j);
    const c = one.j; expect(c.slug).toBe("bangladesh"); expect(c.stages.length).toBe(5); expect(c.url).toMatch(/\/countries\/bangladesh\/#stage-by-stage$/);
    const miss = await body("/v1/country-scaffold/moon"); envelope(miss.r, miss.j, 404);
    expect(Array.isArray(c.money)).toBe(true);
  });
});

describe("REST /v1/unit-costs", () => {
  it("lists countries with a library, answers one with ranges, and names no supplier", async () => {
    const { r, j } = await body("/v1/unit-costs"); envelope(r, j);
    expect(j.results.map((c: any) => c.id)).toEqual(B.unit_costs.map((c: any) => c.slug).sort());
    const one = await body("/v1/unit-costs/india?item=hand-pump"); envelope(one.r, one.j);
    for (const it of one.j.items) for (const g of it.ranges) { if (g.awards < 3) expect(g.median).toBeNull(); else expect(typeof g.median).toBe("number"); }
    expect(JSON.stringify(one.j)).not.toMatch(/"supplier/i);
    const miss = await body("/v1/unit-costs/moon"); envelope(miss.r, miss.j, 404);
  });
});

describe("REST /v1/finance-sources", () => {
  it("lists the Fund lens documents, filters by page, kind and check, and refuses unknown values", async () => {
    const { r, j } = await body("/v1/finance-sources?limit=100"); envelope(r, j);
    expect(j.total).toBeGreaterThan(50); expect(j._meta.url).toBe(SITE + "/sources/#fund-lenses");
    for (const s of j.results) { expect(s.url).toMatch(/^https?:\/\//); expect(["checked", "not confirmed"]).toContain(s.check); expect(s.page.slice(SITE.length)).toMatch(/^\/fund\//); expect(s.takeaway).toBeUndefined(); }
    const pf = await body("/v1/finance-sources?page=public-finance&limit=100"); for (const s of pf.j.results) expect(s.page).toMatch(/\/fund\/public-finance\/$/);
    const off = await body("/v1/finance-sources?kind=official&limit=100"); for (const s of off.j.results) expect(s.tier).toBe(1);
    const q = await body("/v1/finance-sources?q=Finance%20Commission"); expect(q.j.total).toBeGreaterThan(0);
    const bad = await body("/v1/finance-sources?page=moon"); envelope(bad.r, bad.j, 400); expect(bad.j.error.message).toMatch(/page must be one of/);
  });
});

describe("REST /v1/aidmi-corpus", () => {
  it("searches, filters, credits AIDMI and links aidmi.org", async () => {
    const { r, j } = await body("/v1/aidmi-corpus?q=parametric%20insurance"); envelope(r, j);
    expect(j.results[0].issue_number).toBe(218); expect(j.credit).toMatch(/AIDMI/); expect(j._meta.url).toBe(SITE + "/sources/#aidmi");
    const sb = await body("/v1/aidmi-corpus?q=small%20businesses"); expect(sb.j.results[0].issue_number).toBe(228);
    const all = await body("/v1/aidmi-corpus?limit=100"); expect(all.j.total).toBeGreaterThan(20);
    for (const i of all.j.results) { expect(i.url).toMatch(/^https:\/\/aidmi\.org\//); expect(i.credit).toMatch(/AIDMI/); }
    const t = await body("/v1/aidmi-corpus?intervention=heat_action_plan&limit=100");
    expect(t.j.total).toBeGreaterThan(0); for (const i of t.j.results) expect(i.interventions).toContain("heat_action_plan");
    const bad = await body("/v1/aidmi-corpus?group=astronauts"); envelope(bad.r, bad.j, 400); expect(bad.j.error.message).toMatch(/group must be one of/);
  });
});

describe("MCP /mcp", () => {
  const rpc = async (method: string, params: object = {}, id = 1) => {
    const r = await get("/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-06-18" }, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }) });
    expect(r.status).toBe(200);
    const t = await r.text();
    const line = t.split("\n").find(l => l.startsWith("data:"));
    return JSON.parse(line ? line.slice(5) : t);
  };
  const call = async (name: string, args: object) => { const m = await rpc("tools/call", { name, arguments: args }); return m.result; };
  const parsed = (res: any) => JSON.parse(res.content[0].text);

  it("initialize", async () => {
    const m = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } });
    expect(m.result.serverInfo.name).toBe("common-shade"); expect(m.result.capabilities.tools).toBeTruthy();
  });
  it("tools/list: the read-only tools with strict schemas", async () => {
    const m = await rpc("tools/list");
    const names = m.result.tools.map((t: any) => t.name).sort();
    expect(names).toEqual(["search_common_shade", "read_page", "search_opportunities", "get_heat_terms", "get_heat_connections", "get_city_heat_profile", "get_city_water_pulse", "get_country_scaffold", "get_csr_rules", "get_district_heat", "list_atlas_districts", "get_unit_costs", "get_practical_actions", "get_signals", "get_solution", "get_underwriter_basis_risk", "get_vicious_cycles", "search_aidmi_corpus", "search_finance_sources", "search_indian_haps", "list_city_water_pulse", "search_solutions", "search_system_lens_sources"].sort());
    for (const t of m.result.tools) { expect(t.annotations.readOnlyHint).toBe(true); expect(t.inputSchema.additionalProperties).toBe(false); }
  });
  it("get_unit_costs: list and one country", async () => {
    const list = parsed(await call("get_unit_costs", {})); expect(list.results.length).toBe(B.unit_costs.length);
    const id = parsed(await call("get_unit_costs", { country: "indonesia" })); expect(id.items.length).toBeGreaterThan(0);
  });
  it("get_csr_rules: list, one country, a protection, and 'not found' kept apart from 'no'", async () => {
    const list = parsed(await call("get_csr_rules", {})); expect(list.results.length).toBe(B.csr_rules.countries.length);
    const lk = parsed(await call("get_csr_rules", { country: "Sri Lanka", protection: "cooling" }));
    expect(lk.code).toBe("lk"); expect(lk.url).toMatch(/\/understand\/csr\/#c-lk$/);
    for (const q of lk.common) expect(["found", "not found in the sources read"]).toContain(q.answer);
    expect(JSON.stringify(lk)).not.toMatch(/eligib(le|ility) verdict|score:/i);
  });
  it.skipIf(!B.atlas_india)("get_district_heat and list_atlas_districts: one district with its spread, and alphabetical lists", async () => {
    const list = parsed(await call("list_atlas_districts", {})); expect(list.results.length).toBe(B.atlas_india.states.length);
    const ak = parsed(await call("get_district_heat", { district: "Akola", state: "Maharashtra" }));
    expect(ak.state).toBe("maharashtra"); expect(ak.overlap_lines.hot_days_rise_at_least).toBe(5);
    expect(JSON.stringify({ ...ak, _meta: null })).not.toMatch(/\brank(ed|ing)?\b|worst|score:/i);
  });
  it("tools/call: every tool answers with _meta and citation URLs", async () => {
    const city = parsed(await call("get_city_heat_profile", { city: "Bangkok" }));
    expect(city.id).toBe("bangkok"); expect(city._meta.license).toBe("CC BY 4.0");
    const sol = parsed(await call("search_solutions", { query: "roof", evidence_level: "measured", max_results: 3 }));
    expect(sol.results.length).toBeLessThanOrEqual(3); for (const s of sol.results) expect(s.url).toMatch(/\/solutions\/[a-z0-9_]+\/$/);
    const full = parsed(await call("get_solution", { id: sol.results[0].id })); expect(full.id).toBe(sol.results[0].id); expect(full.page_fields).toBeTruthy();
    const cyc = parsed(await call("get_vicious_cycles", { system_or_keyword: "sleep" })); expect(cyc.id).toBe("sleep");
    const all = parsed(await call("get_vicious_cycles", {})); expect(all.counts.cycles).toBe(N.cycles);
    const hap = parsed(await call("search_indian_haps", { state: "Odisha", max_results: 2 })); expect(hap.total).toBeGreaterThan(0);
    const sig = parsed(await call("get_signals", { place: "Singapore", limit: 3 })); expect(sig._meta.caveats.join(" ")).toMatch(/not verified/);
    const br = parsed(await call("get_underwriter_basis_risk", { city_or_country: "Bangladesh" })); expect(br.method.disclaimer).toMatch(/quote/);
    const act = parsed(await call("get_practical_actions", { setting: "schools" })); expect(act.id).toBe("schools");
  });
  it("search_finance_sources: the Fund lens documents with their check, filtered by page", async () => {
    const p = parsed(await call("search_finance_sources", { page: "banks-regulators", max_results: 25 }));
    expect(p.total).toBeGreaterThan(10); expect(p._meta.caveats.join(" ")).toMatch(/not financial/i);
    for (const s of p.results) expect(s.page).toMatch(/\/fund\/banks-regulators\/$/);
    const bad = await rpc("tools/call", { name: "search_finance_sources", arguments: { kind: "rumour" } }); expect(bad.error || bad.result.isError).toBeTruthy();
  });
  it("search_system_lens_sources: the cooling and food lens documents with their check, filtered by page", async () => {
    const p = parsed(await call("search_system_lens_sources", { page: "food-and-agriculture", max_results: 25 }));
    expect(p.total).toBeGreaterThan(10); expect(p._meta.caveats.join(" ")).toMatch(/not advice/i);
    for (const s of p.results) expect(s.page).toMatch(/\/understand\/food-and-agriculture\/$/);
    const bad = await rpc("tools/call", { name: "search_system_lens_sources", arguments: { page: "moon" } }); expect(bad.error || bad.result.isError).toBeTruthy();
  });
  it("search_aidmi_corpus: issue 218 for parametric insurance, issue 228 for small businesses, credit and aidmi.org links", async () => {
    const credited = (res: any) => {
      expect(res.credit).toMatch(/All India Disaster Mitigation Institute \(AIDMI\)/); expect(res.rights).toMatch(/not covered by Common Shade's CC BY licence/);
      expect(res._meta.caveats.join(" ")).toMatch(/credit AIDMI/);
      for (const i of res.results) {
        expect(i.credit).toMatch(/^All India Disaster Mitigation Institute \(AIDMI\)/); expect(i.url).toMatch(/^https:\/\/aidmi\.org\//);
        if (i.pdf_url) expect(i.pdf_url).toMatch(/^https:\/\/aidmi\.org\/.+\.pdf$/);
        for (const q of i.quotes) { expect(q.source_url).toMatch(/^https:\/\/aidmi\.org\//); expect(q.pdf_page).toBeGreaterThan(1); expect(q.text).not.toMatch(/\d/); }
      }
    };
    const p = parsed(await call("search_aidmi_corpus", { query: "parametric insurance" })); credited(p);
    expect(p.results[0].issue_number).toBe(218); expect(p.results[0].pdf_url).toBe("https://aidmi.org/wp-content/uploads/2025/03/218-Parametric-Insurance-Solutions-for-All.pdf");
    const b = parsed(await call("search_aidmi_corpus", { query: "small businesses" })); credited(b);
    expect(b.results[0].issue_number).toBe(228); expect(b.results[0].url).toBe("https://aidmi.org/small-heat-resilience-measures-big-impact-in-small-towns-and-on-small-businesses-in-india/");
    const g = parsed(await call("search_aidmi_corpus", { group: "small_businesses", max_results: 25 })); credited(g);
    expect(g.results.map((i: any) => i.issue_number)).toContain(228);
    const bad = await rpc("tools/call", { name: "search_aidmi_corpus", arguments: { intervention: "magic" } }); expect(bad.error || bad.result.isError).toBeTruthy();
  });
  it("every solution, cycle and setting answers, whatever shape its record has", async () => {
    for (const x of B.solutions) expect((await get(`/v1/solutions/${x.id}`)).status, x.id).toBe(200);
    for (const c of B.cycles) { expect((await get(`/v1/cycles/${c.id}`)).status, c.id).toBe(200); expect((await get(`/v1/solutions?cycle=${c.id}`)).status, c.id).toBe(200); }
    const found = await body("/v1/solutions?q=dairy"); expect(found.j.total).toBeGreaterThan(0);
  });
  it("the session: initialize, initialized, then calls; unknown methods and tools are errors", async () => {
    const i = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } });
    expect(i.result.serverInfo.name).toBe("common-shade"); expect(i.result.capabilities.tools).toBeTruthy(); expect(i.result.instructions).toContain(ORIGIN.canonical.slice(8));
    const none = await rpc("no/such/method"); expect(none.error).toBeTruthy();
    const t = await rpc("tools/call", { name: "delete_everything", arguments: {} }); expect(t.error || t.result.isError).toBeTruthy();
  });
  it("get_heat_terms: overview, a term with its limits, a statement, and nothing held back is named", async () => {
    const o = parsed(await call("get_heat_terms", {})); expect(o.terms).toBe(B.taxonomy.terms.length); expect(o.statements).toBe(B.taxonomy.statements.length);
    const t = parsed(await call("get_heat_terms", { query: "CS-C-000114" })); expect(t.term.label).toBe("Roof insulation"); expect(t.term.statements.length).toBeGreaterThan(0);
    for (const s of t.term.statements) { expect(s.limitation).toBeTruthy(); expect(s.sources.length).toBeGreaterThan(0); }
    expect(t.term.uri).toBe(`${ORIGIN.identifiers}/evidence/heat-taxonomy/concept/CS-C-000114/`); expect(t.term.url.startsWith(ORIGIN.canonical + "/")).toBe(true);
    const w = parsed(await call("get_heat_terms", { query: "roof" })); expect(w.terms.length).toBeGreaterThan(0); expect(w._meta.caveats.join(" ")).toMatch(/working edition/);
  });
  it("heat connections: overview, term to records and back, unknown collection, and the same over REST", async () => {
    const real = globalThis.fetch, seen: string[] = [];
    globalThis.fetch = (async (u: any) => { seen.push(String(u)); return Response.json({ edition: "x", releaseDate: "2026-01-01", meaning: "m", counts: { records: 2 }, collections: [{ collection: "solutions", state: "classified" }],
      records: [{ record: "solutions:a", collection: "solutions", label: "A roof", page: "/solutions/a/", concepts: [{ id: "CS-C-000114", label: "Roof insulation", uri: "u", field: "f", quote: "q" }] }, { record: "solutions:b", collection: "solutions", label: "B", page: null, concepts: [] }] }); }) as any;
    try {
      const o = parsed(await call("get_heat_connections", {})); expect(o.counts.records).toBe(2); expect(o.open_files.length).toBe(3);
      const t = parsed(await call("get_heat_connections", { query: "CS-C-000114" })); expect(t.term.label).toBe("Roof insulation"); expect(t.results.map((r: any) => r.record)).toEqual(["solutions:a"]); expect(t.results[0].url).toBe(SITE + "/solutions/a/"); expect(t.statements.length).toBeGreaterThan(0); expect(t._meta.caveats.join(" ")).toMatch(/not evidence that anything was delivered/);
      const r = parsed(await call("get_heat_connections", { query: "solutions:b" })); expect(r.total).toBe(1); expect(r.results[0].terms).toEqual([]); expect(r.results[0].url).toBe(null);
      expect((await call("get_heat_connections", { collection: "nope" })).isError).toBe(true);
      const j = (await body("/v1/heat-connections?q=CS-C-000114&limit=1")).j; expect(j.total).toBe(1); expect(j.limit).toBe(1);
      expect((await get("/v1/heat-connections?collection=nope")).status).toBe(400); expect((await body("/v1/heat-terms?q=CS-C-000114")).j.term.id).toBe("CS-C-000114");
      // the hourly water pulse refresh runs in the background of any request, so it is set aside here
      expect(new Set(seen.filter(u => u !== `${SITE}/v1/water/pulse.json`))).toEqual(new Set([`${SITE}/evidence/heat-taxonomy/connections/record-index.json`]));
    } finally { globalThis.fetch = real; }
  });
  it("a broken address and an oversized question are refused plainly", async () => {
    expect((await get("/v1/cities/%E0%A4")).status).toBe(400);
    expect((await get("/mcp", { method: "POST", headers: { "content-type": "application/json", "content-length": "70000" }, body: "x".repeat(70000) })).status).toBe(413);
  });
  it("read_page and search: only this site's own pages, and an outage is said plainly", async () => {
    for (const path of ["https://example.org/", "//example.org/", "/../secret/", "/data.js", "/a b/", "http://127.0.0.1/"]) { const r = await call("read_page", { path }); expect(r.isError, path).toBe(true); expect(r.content[0].text).toMatch(/page of this site/); }
    const real = globalThis.fetch, seen: string[] = [];
    globalThis.fetch = (async (u: any) => { seen.push(String(u)); return new Response("off", { status: 502 }); }) as any;
    try { const r = await core.readPage("/cities/delhi/").then(() => null, e => e); expect(r.status).toBe(503); expect(seen).toEqual([`${SITE}/cities/delhi/index.md`]); } finally { globalThis.fetch = real; }
  });
  it("leaves a read that stalls, asks once more, and says so when both stall", async () => {
    const real = globalThis.fetch; let n = 0;
    try {
      globalThis.fetch = (async () => ++n === 1 ? { status: 200, ok: true, text: () => new Promise(() => { /* never ends */ }) } : new Response("# Pune")) as any;
      expect((await core.readPage("/cities/pune/")).text).toContain("# Pune"); expect(n).toBe(2);
      n = 0; globalThis.fetch = (async () => { n++; return new Promise(() => { /* never answers */ }); }) as any;
      const e = await core.readPage("/cities/surat/").then(() => null, x => x); expect(e.status).toBe(503); expect(n).toBe(2);
    } finally { globalThis.fetch = real; }
  }, 15000);
  it("search, read_page and opportunities over the site's files", async () => {
    const real = globalThis.fetch;
    const long = "word ".repeat(10000);
    globalThis.fetch = (async (u: any) => { const p = String(u).slice(SITE.length);
      if (p === "/search-index.json") return Response.json([{ u: "/plan/", t: "Plan a response", d: "Heat plan" }, { u: "/x/", t: "Other", d: "a plan" }]);
      if (p === "/plan/index.md") return new Response(long);
      if (p === "/opportunities/opportunities.json") return Response.json({ items: [
        { id: "a", title: "Past", cat: "grant", who: "organisation", countries: ["IN"], deadline: { date: "2026-01-01" }, stated_status: "open" }, { id: "b", title: "Later", cat: "grant", who: "organisation", countries: ["IN"], deadline: { date: "2027-05-01" }, stated_status: "open" },
        { id: "c", title: "No date", cat: "rfp", who: "organisation", countries: ["NP"], deadline: null, stated_status: "" }, { id: "d", title: "Withdrawn", cat: "grant", who: "organisation", countries: ["IN"], withdrawn: true }, { id: "e", title: "Soon", cat: "grant", who: "individual", countries: ["IN"], deadline: { date: "2027-01-02" } }] });
      return new Response("", { status: 404 }); }) as any;
    try {
      const f = await core.searchSite("plan"); expect(f.map((x: any) => x.path)).toEqual(["/plan/", "/x/"]); expect(f[0].url).toBe(SITE + "/plan/");
      const a = await core.readPage(SITE + "/plan/#top"); expect(a.text.length).toBe(40000); expect(a.next_from).toBe(40000); const b = await core.readPage("/plan/", 40000); expect(b.next_from).toBe(null); expect(a.text + b.text).toBe(long);
      expect((await core.readPage("/nope/").then(() => null, (e: any) => e)).status).toBe(404);
      const o = await core.searchOpportunities({}, "2026-12-27"); expect(o.map((x: any) => x.id)).toEqual(["e", "b", "c"]); expect(o[2].deadline_passed).toBe(null); expect(o[2].status_stated_by_the_listing).toBe("not stated");
      expect((await core.searchOpportunities({ include_past: true }, "2026-12-27")).length).toBe(5); expect((await core.searchOpportunities({ kind: "grant", for: "organisation", place: "in" }, "2026-12-27")).map((x: any) => x.id)).toEqual(["b"]);
    } finally { globalThis.fetch = real; }
  });
  it("the earlier address: one page for saved work, everything else to the same path, HTTP as well", async () => {
    const page = "<!DOCTYPE html><title>x</title>", at = (u: string) => earlier(new URL(u), page);
    for (const u of ["https://beattheheat.asia/saved-work/", "http://beattheheat.asia/saved-work", "https://beattheheat.asia/saved-work/?a=1"]) { const r = at(u); expect(r.status).toBe(200); expect(r.headers.get("content-security-policy")).toMatch(/default-src 'none'/); expect(await r.text()).toBe(page); }
    const r = at("https://beattheheat.asia/fund/x/?case=market&b=%20"); expect(r.status).toBe(301); expect(r.headers.get("location")).toBe(`${SITE}/fund/x/?case=market&b=%20`);
    expect(at("https://beattheheat.asia/saved-work/other/").status).toBe(301);
  });
  it("tools/call: bad input is a tool error, not a crash", async () => {
    const miss = await call("get_city_heat_profile", { city: "Atlantis" }); expect(miss.isError).toBe(true); expect(miss.content[0].text).toMatch(/Known cities/);
    const m = await rpc("tools/call", { name: "search_solutions", arguments: { evidence_level: "great" } });
    expect(m.error || m.result.isError).toBeTruthy();
    const extra = await rpc("tools/call", { name: "get_city_heat_profile", arguments: { city: "Delhi", sneaky: 1 } });
    expect(extra.error || extra.result.isError).toBeTruthy();
  });
});
