"use strict";
// Doorways on built pages (Phases 6.1 and 6.2): "Where to go next", placed at the end of <main> between <!--dw--> markers.
// Two kinds, kept apart, neither counted as evidence:
//   - editorial doorways from data/site/doorways.json (questions a reader may have next; navigation among public pages);
//   - on a record page that the heat taxonomy classifies by a recorded decision, the terms used for it, each with what the
//     term says and what it does not (reverse of "Where this term is used" on the term page).
// Runs after every other builder and before the sitemap and the Markdown twins. Idempotent: a second run changes nothing.
// With the switch off (or no readable manifest), every block is removed and nothing else changes.
// node tools/build-doorways.js [--report] : rebuild the blocks alone (the routine update after editing the manifest)
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const DW = require("./doorways.js");
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const BLOCK = /\n?<!--dw-->[\s\S]*?<!--\/dw-->\n?/g;
const fileOf = u => path.join(ROOT, u.replace(/^\/|\/$/g, ""), "index.html");
const SKIP = /^(\.|node_modules$|tools$|research$|data$|media$|images$|feeds$|docs$|workers$)/;

function pagesWithBlocks() {
  const out = [];
  const walk = (dir, top) => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    if (e.isDirectory()) { if (!(top ? SKIP : /^(\.|node_modules$)/).test(e.name)) walk(path.join(dir, e.name), false); }
    else if (e.name === "index.html") { const f = path.join(dir, e.name); if (fs.readFileSync(f, "utf8").includes("<!--dw-->")) out.push(f); }
  });
  walk(ROOT, true); return out;
}
function allPages() {
  const out = [];
  const walk = (dir, rel, top) => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    if (e.isDirectory()) { if (!(top ? SKIP : /^(\.|node_modules$)/).test(e.name)) walk(path.join(dir, e.name), rel + e.name + "/", false); }
    else if (e.name === "index.html" && rel) out.push(rel.replace(/\/$/, ""));
  });
  walk(ROOT, "", true); return out;
}
// a built, public page: it exists, is not a hand-over and is not marked noindex
function exists(u) {
  const f = fileOf(u); if (!fs.existsSync(f)) return false;
  if (require("./moved.js").isMoved(u.replace(/^\/|\/$/g, ""))) return false;
  const s = fs.readFileSync(f, "utf8").slice(0, 6000);
  return !/<meta name="robots" content="[^"]*noindex/.test(s) && !/http-equiv="refresh"/.test(s);
}
const mainOf = s => { const a = s.indexOf("<main"), b = s.lastIndexOf("</main>"); return a < 0 || b < a ? "" : s.slice(a, b); };
const ownLinks = s => new Set([...mainOf(s.replace(BLOCK, "")).matchAll(/href="(\/[^"#?]*)/g)].map(m => m[1].endsWith("/") ? m[1] : m[1] + "/"));

// the terms a recorded decision uses for each record page, when the vocabulary is public
function termsByPage() {
  const by = {};
  let st; try { st = require("./build-heat-taxonomy.js").publicState(); } catch (e) { return by; }
  if (!st || !st.cfg.open || !st.snap) return by;
  const AS = require("./taxonomy/assign-61.js"), label = new Map(st.snap.concepts.map(c => [c.id, c.prefLabel]));
  const base = require("./heat-taxonomy-text.js").BASE;
  Object.entries(AS.targets(st.snap.assignments)).forEach(([concept, rows]) => rows.forEach(r => {
    // a record that lives at an anchor on a shared page (a plan in the archive, a cycle on /loops/) has no page of its own: its terms stay on the term and record pages
    if (!r.page || r.page.includes("#") || !label.has(concept)) return;
    const role = /places|settings/.test(r.field) ? "a setting the record names as possible" : "what the record describes";
    (by[r.page] = by[r.page] || []).push({ url: `${base}concept/${concept}/`, label: label.get(concept), role });
  }));
  // evidence statements whose subject is a record with a page of its own: shown there with their limitation
  const pageOf = new Map(); Object.values(AS.targets(st.snap.assignments)).flat().forEach(r => { if (r.page && !r.page.includes("#")) pageOf.set(r.record, r.page); });
  (st.snap.assertions || []).forEach(a => { const pg = pageOf.get(a.subject); if (!pg) return;
    (by[pg] = by[pg] || []).push({ statement: true, claim: a.claim, limitation: a.limitation, url: `${base}connections/#st-h` }); });
  return by;
}

const STYLE = `<style>.cs-dw{max-width:72rem;margin:2rem auto 1rem;padding:0 16px;box-sizing:border-box}.cs-dw__in{border:1px solid var(--line,#d9d4c7);border-radius:var(--r-md,10px);background:var(--sand-50,#faf7f0);padding:16px 18px}.cs-dw h2{font:700 1.125rem/1.15 "Hanken Grotesk","Hanken fallback",system-ui,sans-serif;margin:0 0 .5rem;color:var(--ink,#1d1d1b)}.cs-dw ul{list-style:none;margin:0;padding:0}.cs-dw li{padding:.5rem 0;border-top:1px solid var(--line,#d9d4c7)}.cs-dw li:first-child{border-top:0}.cs-dw__q{display:block;font-size:.875rem;line-height:1.5;color:var(--grey-700,#4a4a46)}.cs-dw a{color:inherit;font-weight:700;text-decoration:underline;text-decoration-color:var(--orange,#c2410c);text-underline-offset:3px;overflow-wrap:anywhere}.cs-dw p{font-size:.875rem;line-height:1.5;margin:.5rem 0 0;color:var(--grey-700,#4a4a46)}.cs-dw__terms a{font-weight:600}</style>`;

function block(entries, terms, limit) {
  const items = entries.map(e => `<li><span class="cs-dw__q">${esc(e.ask)}</span><a href="${esc(e.to)}">${esc(e.say || e.to)}</a></li>`).join("");
  const sts = (terms || []).filter(x => x.statement); terms = (terms || []).filter(x => !x.statement);
  const st = sts.map(x => `<p class="cs-dw__terms">Evidence statement in the shared language for heat: ${esc(x.claim)} Limitation: ${esc(x.limitation)} <a href="${esc(x.url)}">How this statement is recorded</a>.</p>`).join("");
  const t = (terms && terms.length ? `<p class="cs-dw__terms">Terms used for this record in the shared language for heat: ${terms.map(x => `<a href="${esc(x.url)}">${esc(x.label)}</a> (${esc(x.role)})`).join("; ")}. A term says what a record describes; it does not report delivery, use or results.</p>` : "") + st;
  const l = limit ? `<p class="cs-dw__limit">${esc(limit)}</p>` : "";
  return `\n<!--dw--><aside class="cs-dw" aria-labelledby="dw-h">${STYLE}<div class="cs-dw__in"><h2 id="dw-h">Where to go next</h2>${items ? `<ul>${items}</ul>` : ""}${t}${l}</div></aside><!--/dw-->`;
}

function run({ quiet = false, file, dry = false } = {}) {
  const M = DW.manifest(file);
  const report = { on: M.on, why: M.why || null, placed: [], skipped: [], removed: 0 };
  // remove every block first, so withdrawn pages and a switched-off manifest leave no trace
  // a page that already has a block keeps it where it is (a later builder may add sections after it), so a rerun is a no-op
  const touched = new Map(), at = new Map();
  pagesWithBlocks().forEach(f => { const s = fs.readFileSync(f, "utf8"), t = s.replace(BLOCK, ""); if (t !== s) { touched.set(f, t); at.set(f, s.search(BLOCK)); report.removed++; } });
  if (M.on) {
    const TB = M.terms ? termsByPage() : {};
    const P = DW.plan(M), slugs = new Set([...Object.keys(M.pages), ...Object.keys(P.adapted), ...Object.keys(TB).map(u => u.replace(/^\/|\/$/g, ""))]);
    // pages a rule matches: every built page whose address matches, found once from the sitemap's own walk
    if (P.rules.length) allPages().forEach(slug => { if (P.rules.some(x => x.re.test(slug))) slugs.add(slug); });
    for (const slug of slugs) {
      const f = fileOf("/" + slug + "/");
      if (!fs.existsSync(f)) { report.skipped.push({ page: slug, why: "page not built" }); continue; }
      const s = touched.has(f) ? touched.get(f) : fs.readFileSync(f, "utf8");
      if (!s.includes("</main>")) { report.skipped.push({ page: slug, why: "no <main>" }); continue; }
      const cfg = P.for(slug) || {}, own = ownLinks(s);
      const r = DW.resolve(slug, cfg.entries, exists, own);
      r.skipped.forEach(x => report.skipped.push({ page: slug, to: x.to, why: x.why }));
      const terms = (TB["/" + slug + "/"] || []).filter(x => exists(x.url.split("#")[0]));
      if (!r.kept.length && !terms.length) continue;
      const i = at.has(f) && at.get(f) <= s.lastIndexOf("</main>") ? at.get(f) : s.lastIndexOf("</main>");
      touched.set(f, s.slice(0, i) + block(r.kept, terms, r.kept.length ? cfg.limit : null) + "\n" + s.slice(i));
      report.placed.push({ page: slug, links: r.kept.map(e => e.to), terms: terms.map(x => x.url) });
    }
  }
  let written = 0;
  report.changed = [];
  touched.forEach((t, f) => { if (fs.readFileSync(f, "utf8") !== t) { if (!dry) fs.writeFileSync(f, t); written++; report.changed.push(path.relative(ROOT, f)); } });
  report.written = written;   // with dry, the files that would change (nothing is written)
  if (!quiet) console.log(`doorways: ${M.on ? "on" : "off (" + M.why + ")"}, ${report.placed.length} pages with a block, ${report.skipped.length} links held back, ${written} files changed` +
    (report.skipped.length ? "\n  held back: " + report.skipped.map(x => `${x.page} -> ${x.to || ""} (${x.why})`).join("; ") : ""));
  return report;
}
module.exports = { run, block, exists, ownLinks, termsByPage, BLOCK };
if (require.main === module) { const r = run(); if (process.argv.includes("--report")) console.log(JSON.stringify(r, null, 1)); }
