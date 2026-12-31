#!/usr/bin/env node
// Common Shade: tests a running partner API from the outside, as a client meets it. Not part of check-all, because it needs
// an address:   node tools/check-api-live.js https://api.example        (or http://127.0.0.1:8787 with `npm run dev`)
// It speaks the MCP protocol (initialize, initialized, tools/list, tools/call), calls every tool once, follows citations to
// the site, checks that taxonomy ids and the published connections come back whole, and that bad input and writes are refused.
"use strict";
const ORIGIN = require("./site-origin.js"), BASE = String(process.argv[2] || "").replace(/\/$/, "");
if (!/^https?:\/\//.test(BASE)) { console.error("Give the address to test, for example: node tools/check-api-live.js http://127.0.0.1:8787"); process.exit(2); }
const UA = "common-shade-api-check/1.0", PROTOCOL = "2025-06-18";
let bad = 0, id = 1, session = null;
const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) bad++; };
const get = (u, o = {}) => fetch(u, { ...o, headers: { "user-agent": UA, ...(o.headers || {}) }, signal: AbortSignal.timeout(30000) });
async function post(body, extra = {}) {
  const r = await get(BASE + "/mcp", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": PROTOCOL, ...(session ? { "mcp-session-id": session } : {}), ...extra } });
  const t = await r.text(), line = t.split("\n").filter(x => x.startsWith("data: ")).map(x => x.slice(6)).pop() || t;
  let j = null; try { j = JSON.parse(line); } catch { /* not JSON: the caller says so */ }
  return { r, j, t };
}
const rpc = (method, params = {}) => post({ jsonrpc: "2.0", id: id++, method, params });
const call = async (name, args = {}) => { const { r, j, t } = await rpc("tools/call", { name, arguments: args }); let data = null; const text = j?.result?.content?.[0]?.text || ""; try { data = JSON.parse(text); } catch { /* an error text */ } return { status: r.status, error: !!(j?.error || j?.result?.isError), data, text: text || t.slice(0, 160) }; };

// one ordinary question for each tool
const ASK = {
  search_common_shade: { query: "market shade" }, read_page: { path: "/cities/delhi/" }, search_opportunities: { max_results: 3 }, get_heat_terms: { query: "cool roof" }, get_heat_connections: { query: "Workplace", limit: 3 },
  get_city_heat_profile: { city: "Delhi" }, search_solutions: { query: "shade" }, get_solution: null, get_vicious_cycles: {}, search_indian_haps: { state: "Odisha" }, get_signals: { place: "India" },
  get_underwriter_basis_risk: { city_or_country: "Bangladesh" }, get_practical_actions: { setting: "schools" }, search_aidmi_corpus: { query: "insurance" }, search_finance_sources: {}, search_system_lens_sources: {},
  get_city_water_pulse: { city_id: "akola" }, list_city_water_pulse: {}, get_country_scaffold: { country: "India" }, get_unit_costs: {}, get_csr_rules: { country: "India" }, get_district_heat: { district: "Akola", state: "Maharashtra" }, list_atlas_districts: {}
};

(async () => {
  console.log(`partner API at ${BASE}`);
  const front = await get(BASE + "/v1/meta");
  if (!/json/.test(front.headers.get("content-type") || "")) {
    const shown = await front.text(), why = front.headers.get("cf-mitigated");
    console.error(`FAIL ${BASE}/v1/meta answered ${front.status} ${front.headers.get("content-type")}, not data${why ? `; cf-mitigated: ${why}` : ""}; title: ${(shown.match(/<title>([^<]*)/) || [])[1] || shown.slice(0, 80)}`);
    console.error("  A Cloudflare filter in front of the API stopped this client before the Worker saw it. AI apps connect from servers too, so they can be stopped the same way: look at the domain's bot and browser checks (Security > Settings).");
    process.exit(1);
  }
  const meta = await front.json();
  ok(meta.counts && meta._meta?.license === "CC BY 4.0", `REST: /v1/meta answers, data built ${meta._meta?.updated_at}`);

  let x = await rpc("initialize", { protocolVersion: PROTOCOL, capabilities: {}, clientInfo: { name: UA, version: "1" } });
  session = x.r.headers.get("mcp-session-id");
  ok(x.j?.result?.serverInfo?.name === "common-shade" && x.j.result.protocolVersion === PROTOCOL, `MCP: initialize, protocol ${x.j?.result?.protocolVersion}`);
  x = await post({ jsonrpc: "2.0", method: "notifications/initialized" }); ok(x.r.status === 202, `MCP: initialized is accepted (${x.r.status})`);
  x = await rpc("tools/list"); const tools = x.j?.result?.tools || [];
  ok(tools.length > 0 && tools.every(t => t.annotations?.readOnlyHint && t.inputSchema?.additionalProperties === false), `MCP: ${tools.length} tools, all read-only with strict input`);
  const untested = tools.filter(t => !(t.name in ASK)).map(t => t.name), gone = Object.keys(ASK).filter(n => !tools.some(t => t.name === n));
  ok(!untested.length && !gone.length, `MCP: every tool has a question here${untested.length ? `; add ${untested.join(", ")}` : ""}${gone.length ? `; missing ${gone.join(", ")}` : ""}`);

  const got = {}, first = await call("search_solutions", { query: "roof" }); ASK.get_solution = { id: first.data?.results?.[0]?.id || first.data?.solutions?.[0]?.id };
  for (const t of tools.filter(t => t.name in ASK)) {
    const s = Date.now(), y = await call(t.name, ASK[t.name]); got[t.name] = y.data;
    const m = y.data?._meta, cite = m?.url || m?.canonical_url;
    ok(!y.error && y.data && String(cite).startsWith(ORIGIN.SITE + "/"), `${t.name}: ${Math.round(y.text.length / 1024)} KB in ${Date.now() - s} ms, cites ${cite || y.text.slice(0, 120)}`);
  }

  // evidence and citations: what an answer cites is there to open, and a statement carries its source and limitation
  const cites = [...new Set(Object.values(got).map(d => d?._meta?.url || d?._meta?.canonical_url).filter(Boolean).map(u => u.split("#")[0]))];
  const open = await Promise.all(cites.map(async u => [u, (await get(u, { method: "HEAD" }).catch(() => ({ status: 0 }))).status]));
  ok(open.every(([, s]) => s === 200), `citations: ${open.length} cited pages open${open.filter(([, s]) => s !== 200).map(([u, s]) => `; ${u} ${s}`).join("")}`);
  const term = (await call("get_heat_terms", { query: "CS-C-000114" })).data?.term;
  ok(term?.uri === `${ORIGIN.ID}/evidence/heat-taxonomy/concept/CS-C-000114/`, `taxonomy: a published id is unchanged (${term?.uri})`);
  ok(term?.statements?.length && term.statements.every(s => s.limitation && s.sources.length && s.sources.every(o => o.url)), "taxonomy: statements carry a limitation and a source address");
  const over = (await call("get_heat_connections")).data, site = await (await get(`${ORIGIN.SITE}/evidence/heat-taxonomy/connections/record-index.json`)).json();
  ok(JSON.stringify(over?.counts) === JSON.stringify(site.counts), `connections: counts equal the published file (${JSON.stringify(over?.counts)})`);
  const t0 = Object.keys(site.concepts)[0], want = site.records.filter(r => r.concepts.some(c => c.id === t0)).length, back = (await call("get_heat_connections", { query: t0, limit: 1 })).data;
  ok(back?.total === want && back.results[0].terms.some(c => c.id === t0), `connections: ${t0} leads to its ${want} records and back`);
  const files = await Promise.all((over?.open_files || []).map(async u => (await get(u, { method: "HEAD" })).status)); ok(files.length && files.every(s => s === 200), "connections: the open files are there");

  // nothing unpublished: terms and statements are the published edition's, and repository or private paths are not pages
  const pub = await (await get(`${ORIGIN.SITE}/evidence/heat-taxonomy/downloads/snapshot.json`)).json(), known = new Set(pub.assertions.map(a => a.id)), all = await (await get(BASE + "/v1/heat-terms?limit=50")).json();
  ok(over?.edition && all.edition === over.edition, `published only: terms and connections come from one public edition (${over?.edition})`);
  const said = new Set(); for (const a of known) for (const x of (await call("get_heat_terms", { query: a })).data?.statements || []) said.add(x.id);
  ok(said.size === known.size && over.counts.assertions === known.size && [...said].every(x => known.has(x)), `published only: the API's ${said.size} evidence statements are the public edition's ${known.size}, no more and no fewer`);
  const shut = await Promise.all(["/research/", "/data/inbox/", "/.git/", "/.claude/", "/docs/", "/tools/", "/../"].map(path => call("read_page", { path }))); ok(shut.every(x => x.error), "published only: repository and private paths are not readable");

  // refusals
  ok((await call("get_solution", { id: 42 })).error && (await call("read_page", { path: "/x/", extra: 1 })).error, "refused: wrong type, unknown field");
  ok((await call("read_page", { path: "https://example.org/" })).error, "refused: another site's address");
  ok((await call("get_city_heat_profile", { city: "Atlantis" })).error, "refused: an unknown city, with a message");
  ok((await post("{not json")).r.status === 400 && !!(await rpc("no/such/method")).j?.error, "refused: broken JSON, unknown method");
  ok((await post("x".repeat(70000))).r.status === 413, "refused: a question over 64 KB");
  let r = await get(BASE + "/v1/cities", { method: "POST" }); ok(r.status === 405, "refused: writing"); r = await get(BASE + "/v1/nope"); ok(r.status === 404, "refused: an unknown address");
  const py = await get(BASE + "/v1/meta", { headers: { "user-agent": "Python-urllib/3.13" } });
  if (/\.workers\.dev$/.test(new URL(BASE).hostname)) console.log(`  note Python's default client: ${py.status} (Cloudflare always checks browsers on workers.dev)`); else ok(py.status === 200, `Python's default client is let in (${py.status})`);
  r = await get(BASE + "/v1/cities/%E0%A4"); ok(r.status === 400, "refused: a broken address");

  // browser clients and the REST side
  r = await get(BASE + "/mcp", { method: "OPTIONS", headers: { origin: "https://claude.ai", "access-control-request-method": "POST", "access-control-request-headers": "content-type,mcp-protocol-version" } });
  ok(r.ok && !!r.headers.get("access-control-allow-origin"), "browser clients may connect (CORS preflight)");
  const api = await (await get(BASE + "/v1/openapi.json")).json(), paths = Object.keys(api.paths).filter(p => !p.includes("{") && p !== "/v1/actions");
  ok(api.servers?.[0]?.url === BASE || /^http:\/\/127|localhost/.test(BASE), `OpenAPI names this address (${api.servers?.[0]?.url})`);
  const codes = await Promise.all(paths.map(async p => [p, (await get(BASE + p)).status])); ok(codes.every(([, s]) => s === 200), `REST: ${codes.length} listed addresses answer${codes.filter(([, s]) => s !== 200).map(([p, s]) => `; ${p} ${s}`).join("")}`);
  console.log(bad ? `\n${bad} check(s) failed` : "\npartner API, live: all checks passed");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error("FAIL the API could not be tested: " + e.message); process.exit(1); });
