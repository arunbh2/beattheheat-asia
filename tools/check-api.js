#!/usr/bin/env node
// Common Shade: the partner API and MCP server (workers/api/) agree with the site. Rebuilds the API bundle from the site's
// data (tools/build-api-bundle.js) and checks that its counts equal data/site/counts.json, that it stays under 2 MB, that
// every record's url points at a page and anchor that exist, that the Worker's MCP tools and REST routes are the ones
// /for-ai/ lists (tools/for-ai-text.js), that data/site/api.json is well formed, and that /for-ai/ shows the address only
// once a deploy is confirmed live. The Worker's own tests (every route, OpenAPI, MCP over POST /mcp) run with
// `cd workers/api && npm install && npm test`; they need the Worker's dev packages, so they are not part of check-all.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };

cp.execFileSync(process.execPath, [path.join(__dirname, "build-api-bundle.js")], { stdio: ["ignore", "ignore", "inherit"] });
const B = JSON.parse(read("workers/api/src/data/bundle.json")), C = JSON.parse(read("data/site/counts.json"));
const kb = fs.statSync(path.join(ROOT, "workers/api/src/data/bundle.json")).size / 1024;
ok(kb < 2048, `bundle is ${Math.round(kb)} KB (under 2 MB, so it ships inside the Worker)`);
for (const [k, c] of [["solutions", "solutions"], ["cycles", "loops"], ["break_points", "levers"], ["haps", "hapVerified"], ["cities", "cities"]])
  ok(B.counts[k] === C[c], `bundle ${k}: ${B.counts[k]}, counts.json ${c}: ${C[c]}`);

// every url points at a built page, and its anchor is on that page
const pages = {}, has = (u) => {
  const m = u.match(new RegExp(String.raw`^https:\/\/${ORIGIN.HOST_RE}(\/[^#]*)(?:#(.+))?$`)); if (!m) return false;
  const f = path.join(ROOT, m[1], "index.html"); if (!fs.existsSync(f)) return false;
  if (!m[2]) return true; const h = pages[f] || (pages[f] = fs.readFileSync(f, "utf8"));
  // /practical/ opens a setting from #practical-<id> in script.js (the links the solutions page already uses)
  if (m[1] === "/practical/" && /^practical-/.test(m[2])) return h.includes('id="practical"') && B.actions.some(a => `practical-${a.id}` === m[2]);
  return h.includes(`id="${m[2]}"`);
};
for (const key of ["cities", "solutions", "cycles", "levers", "haps", "basis_risk", "actions"]) {
  const bad = B[key].filter(r => !r.url || !has(r.url));
  ok(!bad.length, `${key}: every url and anchor exists (${B[key].length})${bad.length ? `; missing ${bad.slice(0, 3).map(r => r.url).join(", ")}` : ""}`);
}
const sigBad = B.signals.filter(s => !new RegExp(String.raw`^https:\/\/${ORIGIN.HOST_RE}\/signals\/#`).test(s.url || ""));
ok(!sigBad.length, `signals: every url points at its Signals record (${B.signals.length})`);

// the Worker's tools and routes are the ones /for-ai/ lists
const T = require("./for-ai-text.js");
const mcp = read("workers/api/src/mcp.ts"), idx = read("workers/api/src/index.ts");
const tools = [...mcp.matchAll(/registerTool\("([a-z_]+)"/g)].map(m => m[1]).sort();
ok(JSON.stringify(tools) === JSON.stringify(T.API_TOOLS.map(t => t[0]).sort()), `MCP tools in mcp.ts (${tools.length}) match /for-ai/'s list`);
ok(!/\.register(Resource|Prompt)\(|destructiveHint: true/.test(mcp), "MCP server is read-only: tools only, none destructive");
const routes = (idx.match(/const ENDPOINTS = \[([^\]]+)\]/) || [, ""])[1].match(/"([^"]+)"/g).map(s => s.slice(1, -1));
const listed = T.API_ROUTES.map(r => r[0]);
ok(listed.every(r => routes.includes(r)) && routes.filter(r => r.startsWith("/v1/") && !r.includes("{")).every(r => listed.includes(r)), "REST routes in index.ts match /for-ai/'s list");
ok(/access-control-allow-origin": "\*"/.test(idx) && /cache-control": "public, max-age=3600"/.test(idx), "REST answers send CORS * and Cache-Control public, max-age=3600");

// the status record, and what /for-ai/ shows for it
const A = JSON.parse(read("data/site/api.json"));
ok(typeof A.live === "boolean" && (!A.live || /^\d{4}-\d{2}-\d{2}$/.test(A.confirmed || "")), `data/site/api.json: live is ${A.live}${A.live ? ` (confirmed ${A.confirmed})` : ""}; a live API needs its confirmed date`);
const page = read("for-ai/index.html"), rec = JSON.parse(read("for-ai.json"));
ok(page.includes('id="fa-api-h"') && rec.api && rec.api.mcp_tools.length === tools.length, "/for-ai/ and for-ai.json carry the partner API section");
ok(A.live ? page.includes(A.mcp) && !!rec.api.setup : !page.includes(A.mcp) && !rec.api.mcp && /prepared, not yet live/.test(page),
  A.live ? "/for-ai/ lists the live MCP address and setup lines" : "/for-ai/ says prepared, not yet live, and lists no address until a deploy is confirmed");
const live = T.api.call(null); ok(live && live.status, "api() record builds");
const dw = read(".github/workflows/deploy-api.yml");
ok(/workflow_dispatch:/.test(dw) && !/schedule:|push:|pull_request:/.test(dw) && /contents: read/.test(dw) && (dw.match(/secrets\.\w+/g) || []).every(x => /CLOUDFLARE_(API_TOKEN|ACCOUNT_ID)/.test(x)) && /actions\/checkout@[0-9a-f]{40}/.test(dw) && /actions\/setup-node@[0-9a-f]{40}/.test(dw) && /npm run deploy/.test(dw) && /\/v1\/meta/.test(dw) && /tools\/check-api-live\.js/.test(dw), "deploy workflow: runs only when pressed, reads only the two Cloudflare secrets, pins actions, deploys with the bundle and checks /v1/meta and the MCP tool list");
ok(/^\[observability\]\r?\nenabled = false$/m.test(read("workers/api/wrangler.toml")), "wrangler.toml keeps request logs off ([observability] enabled = false), as the README and /privacy/ describe");
ok(/Cloudflare Workers/.test(read("privacy/index.html")), "/privacy/ names Cloudflare Workers for the partner API");
console.log(fails ? `\n${fails} check(s) failed` : "\napi: all checks passed");
process.exit(fails ? 1 : 0);
