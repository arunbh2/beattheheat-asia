#!/usr/bin/env node
"use strict";
// Doorway audit (Phases 6.1 and 6.2): does every significant page lead somewhere useful from its own content?
// The denominator is sitemap.xml (canonical public pages) less print sheets and utility pages, each excluded with its
// reason. A page counts as "already useful" when its <main> holds at least one link to a different canonical page that
// is not a generic utility page; the shared header, menu, breadcrumbs and footer sit outside <main> and never count.
// Editorial doorways (tools/build-doorways.js) are counted apart, so a page's own links and the added block stay
// separable. Structural only: whether a link is relevant is an editorial judgement recorded with each doorway.
//   node tools/doorway-audit.js [--out file.json] [--csv file.csv]   (writes nothing by default; prints a summary)
const fs = require("fs"), path = require("path");
const ROOT = process.env.DOORWAY_ROOT || path.join(__dirname, "..");   // DOORWAY_ROOT: audit another checkout (the base commit, for a before figure)
const SITE = require("./site-origin.js").SITE;
const UTILITY = new Set(["/", "/corrections/", "/privacy/", "/cite/", "/approach/", "/brand/", "/for-ai/", "/my/", "/join/", "/disclaimer/", "/terms/", "/sources/", "/search/", "/use-with-ai/"]);
const EXCLUDE = [
  [/^\/print\//, "printable duplicate of a page"],
  [/^\/(privacy|corrections|disclaimer|terms|cite|brand|join|for-ai)\/$/, "legal or utility page"],
  [/^\/$/, "the homepage is the front door; its map and navigation stay as they are"]
];
// a page "leads out" when its <main> links to a page in another section (the first part of the address; the heat
// taxonomy counts as its own section), so a reader is not kept inside one collection
const section = u => { const s = u.split("/").filter(Boolean); return s[0] === "evidence" && s[1] === "heat-taxonomy" ? "evidence/heat-taxonomy" : s[0] || ""; };
const DW = /<!--dw-->[\s\S]*?<!--\/dw-->/g;

function urls() {
  const xml = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(SITE, "")).filter(u => u.endsWith("/")).sort();
}
const fileOf = u => path.join(ROOT, u, "index.html");
const family = u => {
  const s = u.split("/").filter(Boolean);
  if (!s.length) return "home";
  if (s[0] === "evidence" && s[1] === "heat-taxonomy") return s.length > 3 ? `evidence/heat-taxonomy/${s[2]}/*` : "evidence/heat-taxonomy";
  if (s.length === 1) return "top-level pages";
  return s.length === 2 ? `${s[0]}/*` : `${s[0]}/${s[1]}/*`;
};
function mainOf(html) {
  const a = html.indexOf("<main"), b = html.lastIndexOf("</main>");
  return a < 0 || b < 0 ? "" : html.slice(a, b);
}
function targets(html, self, exists) {
  const out = new Set();
  for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    let h = m[1].replace(/&amp;/g, "&");
    if (h.startsWith(SITE)) h = h.slice(SITE.length);
    if (!h.startsWith("/") || h.startsWith("//")) continue;
    h = h.split("#")[0].split("?")[0];
    if (!h.endsWith("/")) { if (/\.[a-z0-9]+$/i.test(h)) continue; h += "/"; }
    if (h === self || UTILITY.has(h) || !exists(h)) continue;
    out.add(h);
  }
  return out;
}
function audit() {
  const all = urls(), known = new Set(all);
  const exists = h => known.has(h);
  const rows = [], excluded = [];
  for (const u of all) {
    const ex = EXCLUDE.find(([re]) => re.test(u));
    if (ex) { excluded.push({ url: u, why: ex[1] }); continue; }
    const f = fileOf(u);
    if (!fs.existsSync(f)) { excluded.push({ url: u, why: "listed in the sitemap but not built" }); continue; }
    const html = fs.readFileSync(f, "utf8");
    if (/http-equiv="refresh"/i.test(html) || /<meta name="robots" content="noindex/i.test(html)) { excluded.push({ url: u, why: "hand-over or noindex page" }); continue; }
    const main = mainOf(html), dw = (main.match(DW) || []).join("");
    const own = targets(main.replace(DW, ""), u, exists), added = targets(dw, u, exists);
    const fresh = [...added].filter(t => !own.has(t)), sec = section(u);
    const outOwn = [...own].some(t => section(t) !== sec), outAll = outOwn || [...added].some(t => section(t) !== sec);
    rows.push({ url: u, family: family(u), own: own.size, added: fresh.length, leadsOut: outAll, leadsOutOwn: outOwn, disposition: own.size ? "already useful" : fresh.length ? "improved" : "no next step", doorways: [...added] });
  }
  const fam = {};
  for (const r of rows) {
    const f = fam[r.family] = fam[r.family] || { eligible: 0, alreadyUseful: 0, improved: 0, noNextStep: 0, leadsOut: 0 };
    f.eligible++; if (r.leadsOut) f.leadsOut++; if (r.own) f.alreadyUseful++; else if (r.added) f.improved++; else f.noNextStep++;
  }
  const total = rows.reduce((t, r) => (t.eligible++, r.leadsOut && t.leadsOut++, r.own ? t.alreadyUseful++ : r.added ? t.improved++ : t.noNextStep++, t), { eligible: 0, alreadyUseful: 0, improved: 0, noNextStep: 0, leadsOut: 0 });
  return { total, families: fam, excluded: excluded.length, excludedWhy: excluded.reduce((m, e) => (m[e.why] = (m[e.why] || 0) + 1, m), {}), rows, excludedRows: excluded };
}
module.exports = { audit, family, targets, mainOf };

if (require.main === module) {
  const r = audit(), arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  if (arg("--out")) fs.writeFileSync(arg("--out"), JSON.stringify(r, null, 1) + "\n");
  if (arg("--csv")) fs.writeFileSync(arg("--csv"), "url,family,own_links,added,disposition,doorways\n" + r.rows.map(x => [x.url, x.family, x.own, x.added, x.disposition, x.doorways.join(" ")].map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n") + "\n");
  const gaps = Object.entries(r.families).filter(([, f]) => f.noNextStep).sort((a, b) => b[1].noNextStep - a[1].noNextStep);
  console.log(`leads out of its own section: ${r.total.leadsOut} of ${r.total.eligible}`);
  console.log(`doorway audit: ${r.total.eligible} significant pages (${r.excluded} excluded: ${JSON.stringify(r.excludedWhy)}); already useful ${r.total.alreadyUseful}, improved ${r.total.improved}, no next step ${r.total.noNextStep}`);
  for (const [k, f] of gaps) console.log(`  ${k}: ${f.noNextStep} of ${f.eligible} without a next step`);
}
