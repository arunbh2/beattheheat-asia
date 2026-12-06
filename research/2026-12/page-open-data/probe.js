#!/usr/bin/env node
// Common Shade: asks each open data candidate in candidates.json one small question from GitHub's runners and records what
// came back in probes.json (status, content type, a short sample, whether the expected word appeared, and any sign that a
// key or account is needed). It decides nothing: a candidate goes further only after a person reads the result and its
// licence (briefs/new-pages-open-data-prompt.md, section 3). Plain fetch, an honest user agent, no key, no package.
//   node research/2026-12/page-open-data/probe.js [--dry-run]
"use strict";
const fs = require("fs"), path = require("path");
const DIR = __dirname, UA = "CommonShade-open-data-probe/1.0 (+https://beattheheat.asia/sources/open-data/)";
const C = JSON.parse(fs.readFileSync(path.join(DIR, "candidates.json"), "utf8")).candidates;
const KEY = /api[ _-]?key|apikey|access[ _-]?token|client[ _-]?id|unauthori[sz]ed|sign in|log in|register to/i;

async function probe(c) {
  const t0 = Date.now(), rec = { id: c.id, page: c.page, what: c.what, url: c.url };
  try {
    const r = await fetch(c.url, { headers: Object.assign({ "User-Agent": UA, Accept: c.kind === "json" ? "application/json" : "*/*" }, c.kind === "head" ? { Range: "bytes=0-4095" } : {}), signal: AbortSignal.timeout(45000), redirect: "follow" });
    const body = (await r.text()).slice(0, 200000);
    Object.assign(rec, {
      status: r.status, ok: r.ok, final_url: r.url, content_type: r.headers.get("content-type") || "",
      expect_found: c.expect ? body.includes(c.expect) : null, needs_key_hint: !r.ok && (r.status === 401 || r.status === 403 || KEY.test(body.slice(0, 4000))),
      sample: body.replace(/\s+/g, " ").slice(0, 240),
    });
  } catch (e) { Object.assign(rec, { status: null, ok: false, error: String(e.cause && e.cause.code || e.message).slice(0, 160) }); }
  rec.ms = Date.now() - t0;
  return rec;
}

(async () => {
  const out = [];
  for (const c of C) { const r = await probe(c); out.push(r); console.log(`${r.ok ? "answers " : "no      "} ${String(r.status).padEnd(4)} ${r.expect_found ? "word found " : "           "}${r.id}${r.error ? " (" + r.error + ")" : ""}`); }
  const file = path.join(DIR, "probes.json"), rec = { about: "What each candidate answered from GitHub's runners. An answer is not a licence: read the source's terms before any use.", probed_at: new Date().toISOString().slice(0, 10), runner: process.env.GITHUB_ACTIONS ? "GitHub Actions" : "local", results: out };
  if (!process.argv.includes("--dry-run")) fs.writeFileSync(file, JSON.stringify(rec, null, 1) + "\n");
})();
