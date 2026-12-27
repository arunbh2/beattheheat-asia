#!/usr/bin/env node
// Common Shade: fetches the open-data feeds in tools/open-data/feeds.js into data/live/<feed>.json.
//   node tools/open-data/run.js                 every feed
//   node tools/open-data/run.js wmo-warnings    one or more feeds by name
// A failed or empty fetch never replaces the last good file: the old data stays, marked stale with the error and the time
// of the attempt, and the run still exits 0 so the build is never broken. Writes only when the content changed
// (fetched_at alone is not a change), so a scheduled run with nothing new commits nothing; fetched_at is therefore the
// date the content last changed, and checked_at the last attempt that changed the file.
"use strict";
const ORIGIN = require("../site-origin.js");
const fs = require("fs"), path = require("path");
const { FEEDS } = require("./feeds.js");
const OUT = path.join(__dirname, "..", "..", "data", "live");
const UA = "CommonShade-open-data/1.0 (+" + ORIGIN.SITE + "/sources/open-data/)";

async function get(url, kind, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: kind === "json" ? "application/json" : "*/*" }, signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error(`HTTP ${r.status} from ${new URL(url).host}`);
      return kind === "json" ? await r.json() : await r.text();
    } catch (e) { last = e; await new Promise(res => setTimeout(res, 2000 * (i + 1))); }
  }
  throw last;
}
const strip = o => JSON.stringify(Object.assign({}, o, { _meta: Object.assign({}, o._meta, { fetched_at: null, checked_at: null }) }));

async function run(name) {
  const F = FEEDS[name], file = path.join(OUT, `${name}.json`), now = new Date().toISOString().slice(0, 19) + "Z";
  const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
  const meta = { feed: name, title: F.title, source: F.source, url: F.url, licence: F.licence, cadence: F.cadence, coverage_note: F.coverage };
  try {
    const body = await F.fetch(get);
    if (!body || !Array.isArray(body.data)) throw new Error("no data array in the response");
    if (name !== "wmo-warnings" && !body.data.length) throw new Error("the response held no records");
    const next = Object.assign({ _meta: Object.assign(meta, { status: "ok", stale: false, fetched_at: now, checked_at: now, record_count: body.data.length }) }, body);
    if (prev && strip(prev) === strip(next)) {
      // nothing new: leave the file untouched (no commit), unless it was marked stale and is now fresh again
      if (prev._meta.stale) { Object.assign(prev._meta, { status: "ok", stale: false, checked_at: now }); delete prev._meta.last_error; fs.writeFileSync(file, JSON.stringify(prev, null, 1) + "\n"); }
      console.log(`same     ${name} (${body.data.length} records)`); return; }
    fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(file, JSON.stringify(next, null, 1) + "\n");
    console.log(`updated  ${name} (${body.data.length} records)`);
  } catch (e) {
    if (!prev) { console.log(`failed   ${name}: ${e.message} (no earlier copy; nothing written)`); return; }
    Object.assign(prev._meta, { status: "fetch failed", stale: true, last_error: String(e.message).slice(0, 200), checked_at: now });
    fs.writeFileSync(file, JSON.stringify(prev, null, 1) + "\n");
    console.log(`stale    ${name}: ${e.message} (kept the copy fetched ${prev._meta.fetched_at})`);
  }
}

(async () => { const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(FEEDS);
  for (const n of want) { if (!FEEDS[n]) { console.log(`unknown feed ${n}`); continue; } await run(n); } })();
