// Common Shade partner API: one Cloudflare Worker serving read-only REST (/v1/*) and a stateless MCP server (/mcp).
// No database, accounts, keys or logs of what callers ask; every answer comes from the bundled site data.
import { createMcpHandler } from "agents/mcp/server";
import * as C from "./core";
import { createServer } from "./mcp";
import { openapi } from "./openapi";

const HEAD = {
  "content-type": "application/json; charset=utf-8",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "content-type",
  "cache-control": "public, max-age=3600",
  "x-content-type-options": "nosniff"
};
// an answer that failed on our side is never kept: the next request asks again
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: status >= 500 ? { ...HEAD, "cache-control": "no-store" } : HEAD });
const send = (body: object, url: string, caveats: string[] = []) => json({ ...body, _meta: C.meta(url, caveats) });
const fail = (status: number, message: string, hint?: string) =>
  json({ error: { status, message, ...(hint ? { hint } : {}) }, _meta: C.meta(`${C.SITE}/for-ai/`) }, status);

const mcp = createMcpHandler(() => createServer(), { route: "/mcp", allowedOriginHostnames: "*" });

const ENDPOINTS = ["/v1/meta", "/v1/cities", "/v1/cities/{id}", "/v1/solutions", "/v1/solutions/{id}", "/v1/cycles", "/v1/cycles/{id}", "/v1/haps", "/v1/signals", "/v1/basis-risk", "/v1/actions", "/v1/aidmi-corpus", "/v1/system-lens-sources", "/v1/finance-sources", "/v1/water/pulse.json", "/v1/country-scaffold", "/v1/country-scaffold/{id}", "/v1/unit-costs", "/v1/unit-costs/{id}", "/v1/csr-rules", "/v1/csr-rules/{id}", "/v1/district-heat", "/v1/district-heat/{id}", "/v1/heat-terms", "/v1/heat-connections", "/v1/openapi.json", "/mcp"];

function route(url: URL): Response | Promise<Response> {
  const g = (k: string) => url.searchParams.get(k) || undefined;
  const pg = <T>(rows: T[]) => C.page(rows, url.searchParams.get("limit"), url.searchParams.get("offset"));
  const parts = url.pathname.replace(/\/+$/, "").split("/").filter(Boolean).map(p => { try { return decodeURIComponent(p); } catch { throw new C.ApiError(400, "The address holds a character code that cannot be read"); } });
  const [v, name, id, extra] = parts;
  if (v !== "v1" || extra !== undefined) throw new C.ApiError(404, `No endpoint ${url.pathname}`, `Endpoints: ${ENDPOINTS.join(", ")}`);
  switch (name) {
    case "meta": return send({ name: "Common Shade partner API", version: "1.0.0", about: C.PLATFORM.descriptor, coverage: { regions: C.PLATFORM.regions, note: `${C.PLATFORM.coverage} ${C.PLATFORM.no_record}` }, counts: C.data.counts, endpoints: ENDPOINTS, mcp: `${url.origin}/mcp`, openapi: `${url.origin}/v1/openapi.json`, attribution: `${C.SOURCE}, ${C.LICENSE}. Link the record's url.`, etiquette: "No key needed. Keep to a few requests a second and cache answers for an hour." }, `${C.SITE}/for-ai/`);
    case "openapi.json": if (!id) return json(openapi(url.origin)); break;
    case "cities":
      if (id) { const c = C.cityProfile(id); return send(c, c.url || `${C.SITE}/cities/`, [C.CAVEATS.city_live, C.CAVEATS.signals]); }
      return send(pg(C.listCities({ country: g("country"), q: g("q") })), `${C.SITE}/cities/`);
    case "solutions":
      if (id) { const s = C.solutionById(id); return send(s, s.url, [C.CAVEATS.solutions]); }
      return send(pg(C.searchSolutions({ q: g("q"), setting: g("setting"), evidence: g("evidence"), cost: g("cost"), cycle: g("cycle") })), `${C.SITE}/solutions/`, [C.CAVEATS.solutions]);
    case "cycles":
      if (id) { const c = C.cycleById(id); return send(c, c.url); }
      return send(C.searchCycles(g("q")), `${C.SITE}/loops/`);
    case "haps": if (!id) return send(pg(C.searchHaps({ state: g("state"), q: g("q"), level: g("level"), year: g("year") })), `${C.SITE}/resources/heat-action-plans/india/`, [C.CAVEATS.haps]); break;
    case "signals": if (!id) return send(pg(C.searchSignals({ place: g("place"), kind: g("kind"), status: g("status"), since: g("since") })), `${C.SITE}/signals/`, [C.CAVEATS.signals]); break;
    case "basis-risk": if (!id) return send({ ...pg(C.basisRisk({ country: g("country"), city: g("city") })), method: C.data.basis_meta }, `${C.SITE}/paying-when-heat-strikes/insurance/city-records/`, [C.CAVEATS.basis]); break;
    case "aidmi-corpus":
      if (!id) return send({ credit: C.AIDMI.meta.attribution, rights: C.AIDMI.meta.rights, ...pg(C.searchAidmi({ q: g("q"), theme: g("theme"), intervention: g("intervention"), group: g("group") })) }, C.AIDMI.meta.page, [C.CAVEATS.aidmi]);
      break;
    case "finance-sources":
      if (!id) return send(pg(C.searchFinanceSources({ q: g("q"), page: g("page"), kind: g("kind"), check: g("check"), place: g("place") })), `${C.SITE}/sources/#fund-lenses`, [C.CAVEATS.finance]);
      break;
    case "system-lens-sources":
      if (!id) return send(pg(C.searchLensSources({ q: g("q"), page: g("page"), kind: g("kind"), check: g("check"), place: g("place") })), `${C.SITE}/sources/#system-lenses`, [C.CAVEATS.lenses]);
      break;
    case "country-scaffold":
      if (id) { const c = C.countryScaffold(id); return send(c, c.url, [C.CAVEATS.scaffold]); }
      return send({ results: C.listScaffold() }, C.SCAFFOLD_URL, [C.CAVEATS.scaffold]);
    case "unit-costs":
      if (id) { const c = C.unitCosts(id, g("item")); return send(c, c.url, [C.CAVEATS.costs]); }
      return send(C.listUnitCosts(), C.COSTS_URL, [C.CAVEATS.costs]);
    case "csr-rules":
      if (id) { const c = C.csrRules(id, g("protection")); return send(c, c.url, [C.CAVEATS.csr]); }
      return send(C.listCsr(), C.CSR_URL, [C.CAVEATS.csr]);
    case "district-heat":
      if (id) return C.districtHeat(id, g("state")).then(c => send(c, c.url, [C.CAVEATS.atlas]));
      { const l = C.listAtlas(g("state")); return send(l, (l as any).url || C.ATLAS_URL, [C.CAVEATS.atlas]); }
    case "heat-terms": if (!id) { const t: any = C.heatTerms(g("q")); return send(t, t.url, [C.CAVEATS.taxonomy]); } break;
    case "heat-connections":
      if (!id) return C.heatConnections(g("q"), g("collection")).then(({ results, total, ...r }: any) => send({ ...r, ...pg(results) }, r.term?.url || C.LINKS_URL, [C.CAVEATS.taxonomy, C.CAVEATS.links]));
      break;
    case "water":
      // the daily file as written, from memory: the bundled copy or the hourly refresh
      if (id === "pulse.json") { const P = C.pulse(); if (!P) throw new C.ApiError(503, "The water pulse has not been read yet", `It is read daily; see ${C.PULSE_URL}`); return json(P); }
      break;
    case "actions":
      if (!id) {
        const s = g("setting");
        if (!s) throw new C.ApiError(400, "setting is required", `Settings: ${C.ACTION_SETTINGS.join(", ")}`);
        const a = C.practicalActions(s, g("audience")); return send(a, a.url, [C.CAVEATS.actions]);
      }
      break;
  }
  throw new C.ApiError(404, `No endpoint ${url.pathname}`, `Endpoints: ${ENDPOINTS.join(", ")}`);
}

// The earlier address: /saved-work/ is a page that reads only the reader's own browser; anything else goes to the same path at the
// site's address (Cloudflare's redirect rule answers those first, so this is a second line, never the main one).
export function earlier(url: URL, page: string): Response {
  if (!/^\/saved-work\/?$/.test(url.pathname)) return Response.redirect(C.SITE + url.pathname + url.search, 301);
  return new Response(page, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300", "x-robots-tag": "noindex", "referrer-policy": "no-referrer", "x-content-type-options": "nosniff", "x-frame-options": "DENY",
    "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" } });
}

export default {
  async fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const was = C.data.earlier;   // after a move, the earlier address keeps one page: a reader's saved work can only be read there
    if (was && (url.hostname === was.host || url.hostname === `www.${was.host}`)) return earlier(url, was.page);
    ctx.waitUntil(C.refreshPulse());
    if (url.pathname === "/mcp") {
      // a question to a read-only tool is short: anything much longer is refused before it is read
      if (Number(request.headers.get("content-length") || 0) > 65536) return fail(413, "The request is too long: keep it under 64 KB");
      return mcp(request, env, ctx);
    }
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: HEAD });
    if (request.method !== "GET" && request.method !== "HEAD") return fail(405, "This API is read-only: use GET");
    if (url.pathname === "/" || url.pathname === "") return Response.redirect(`${url.origin}/v1/meta`, 302);
    try { return await route(url); } catch (e) {
      if (e instanceof C.ApiError) return fail(e.status, e.message, e.hint);
      return fail(500, "The request could not be answered");
    }
  }
} satisfies ExportedHandler;
