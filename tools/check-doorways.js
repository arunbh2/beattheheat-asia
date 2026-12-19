#!/usr/bin/env node
"use strict";
// Doorways and recorded classifications (Phases 6.1 and 6.2). Fails, saying what to fix, when:
//   - a doorway in data/site/doorways.json lacks a question, a target or a reason, or its words break the voice rules;
//   - a built block links to a page that is not built and public, to itself, twice, or more than three times;
//   - a rerun of the injector would change any file (it is not idempotent);
//   - the switch does not work: off or a missing manifest must remove every block, and an unavailable taxonomy must
//     leave the editorial doorways in place with no term links;
//   - the routine update does not behave: adding, editing, withdrawing and restoring an entry change exactly the page
//     concerned, and a no-change rerun changes nothing;
//   - the pilot journey breaks (market guide -> shade record -> worksheet and illustrative case; record <-> term pages);
//   - an assignment would publish when it should be held: changed words, changed source, changed concept, a missing or
//     mismatched decision, an approval by string alone, a promoted negative control, a withdrawn record;
//   - doorway copy reaches the search index.
// Reads built pages and data; writes nothing (the lifecycle runs on temporary manifests in dry mode).
const fs = require("fs"), path = require("path"), os = require("os");
const ROOT = path.join(__dirname, "..");
const DW = require("./doorways.js"), B = require("./build-doorways.js");
const fails = [], ok = [];
const fail = (m) => fails.push(m), pass = (m) => ok.push(m);
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-dw-"));
const manifestWith = (fn, name) => { const m = JSON.parse(read("data/site/doorways.json")); fn(m); const f = path.join(tmp, name + ".json"); fs.writeFileSync(f, JSON.stringify(m)); return f; };

// 1. the manifest
const M = JSON.parse(read("data/site/doorways.json"));
const VOICE = /\b(should|must)\b|—|–/i;
const allEntries = [].concat(...Object.entries(M.pages || {}).map(([k, v]) => (v.entries || []).map(e => [k, e])),
  ...(M.rules || []).map(r => (r.entries || []).map(e => [r.match, e])));
for (const [k, e] of allEntries) {
  if (!e.ask || !e.to || !e.why || !e.say) fail(`${k}: an entry needs ask, say, to and why (${JSON.stringify(e).slice(0, 80)})`);
  for (const f of ["ask", "say", "why"]) if (VOICE.test(e[f] || "")) fail(`${k}: "${e[f]}" breaks the voice rules (no should, must or long dashes)`);
}
for (const [k, v] of Object.entries(M.pages || {})) if (v.limit && VOICE.test(v.limit)) fail(`${k}: its limit breaks the voice rules`);
pass(`manifest: ${allEntries.length} entries checked`);

// 2. the built blocks
const report = B.run({ dry: true, quiet: true });
if (!report.on) fail("the switch in data/site/doorways.json is off, so no block is checked; set \"on\": true or remove this check from tools/checks.js");
if (report.written) fail(`a rerun of tools/build-doorways.js would change ${report.written} files (${report.changed.slice(0, 3).join(", ")}); run node tools/build-static.js and commit the result`);
let blocks = 0;
for (const p of report.placed) {
  const f = path.join(ROOT, p.page, "index.html"), s = fs.readFileSync(f, "utf8"), m = s.match(/<!--dw-->([\s\S]*?)<!--\/dw-->/);
  if (!m) { fail(`/${p.page}/: planned block missing from the built page`); continue; }
  blocks++;
  const main = s.slice(s.indexOf("<main"), s.lastIndexOf("</main>"));
  if (!main.includes("<!--dw-->")) fail(`/${p.page}/: the block sits outside <main>`);
  const links = [...m[1].matchAll(/<li><span class="cs-dw__q">[^<]+<\/span><a href="([^"]+)"/g)].map(x => x[1]);
  if (links.length > 3) fail(`/${p.page}/: ${links.length} doorways; three at most`);
  if (new Set(links).size !== links.length) fail(`/${p.page}/: a doorway is repeated`);
  for (const l of links.concat([...m[1].matchAll(/class="cs-dw__terms"[\s\S]*?<\/p>/g)].flatMap(t => [...t[0].matchAll(/href="([^"]+)"/g)].map(x => x[1])))) {
    const base = l.split("#")[0];
    if (base === `/${p.page}/`) fail(`/${p.page}/: links to itself`);
    if (!B.exists(base)) fail(`/${p.page}/: ${l} is not a built public page`);
  }
  if (VOICE.test(m[1].replace(/<style>[\s\S]*?<\/style>/, ""))) fail(`/${p.page}/: block words break the voice rules`);
}
pass(`built blocks: ${blocks} pages, rerun changes nothing`);

// 3. the switch
const off = B.run({ dry: true, quiet: true, file: manifestWith(m => { m.on = false; }, "off") });
if (off.on || off.placed.length || off.written !== report.placed.length) fail(`switch off: expected every block removed (${report.placed.length}), got ${off.written} changes and ${off.placed.length} placed`);
const missing = B.run({ dry: true, quiet: true, file: path.join(tmp, "no-such-file.json") });
if (missing.on || missing.placed.length || missing.written !== report.placed.length) fail("a missing manifest must remove every block, as the switch does");
{ // taxonomy unavailable: editorial doorways stay, term links go
  const key = require.resolve("./build-heat-taxonomy.js"), real = require.cache[key];
  require.cache[key] = { id: key, filename: key, loaded: true, exports: { publicState: () => { throw new Error("taxonomy unavailable (test)"); } } };
  const r = B.run({ dry: true, quiet: true });
  require.cache[key] = real;
  if (!r.placed.length) fail("with the taxonomy unavailable, the editorial doorways vanished; they must stay");
  if (r.placed.some(p => p.terms.length)) fail("with the taxonomy unavailable, a term link was still placed");
}
pass("switch: on, off, missing manifest and taxonomy unavailable behave");

// 4. the routine update: add, edit, withdraw, restore, no change
{
  const pick = Object.keys(M.pages).find(k => k === "market-heat");
  const changedOnly = (r, page) => r.changed.length === 1 && r.changed[0] === path.join(page, "index.html");
  const add = B.run({ dry: true, quiet: true, file: manifestWith(m => { m.pages["heat-futures"] = { entries: [{ ask: "Where do these hot days fall in a city?", say: "Open a city's page", to: "/cities/", why: "test entry", keep: true }] }; }, "add") });
  if (!changedOnly(add, "heat-futures")) fail(`adding an entry changed ${add.changed.join(", ") || "nothing"}; expected heat-futures only`);
  const edit = B.run({ dry: true, quiet: true, file: manifestWith(m => { m.pages[pick].entries[0].say = "Compare ways to shade a stall (edited)"; }, "edit") });
  if (!changedOnly(edit, pick)) fail(`editing an entry changed ${edit.changed.join(", ") || "nothing"}; expected ${pick} only`);
  const wd = B.run({ dry: true, quiet: true, file: manifestWith(m => { delete m.pages[pick]; }, "withdraw") });
  if (!changedOnly(wd, pick)) fail(`withdrawing an entry changed ${wd.changed.join(", ") || "nothing"}; expected ${pick} only`);
  const rs = B.run({ dry: true, quiet: true, file: manifestWith(() => {}, "restore") });
  if (rs.written) fail("restoring the manifest as committed changed files");
  pass("update: add, edit, withdraw, restore and no-change behave");
}

// 5. the pilot journey, both ways
{
  const has = (page, href) => { const s = read(page.replace(/^\//, "") + "index.html"); return s.includes(`href="${href}"`); };
  const J = [["/market-heat/", "/solutions/passive_public_shade_structures/"],
    ["/solutions/passive_public_shade_structures/", "/market-heat/worksheet/"],
    ["/solutions/passive_public_shade_structures/", "/fund/heat-finance-lab/cases/market/"],
    ["/fund/heat-finance-lab/cases/market/", "/solutions/passive_public_shade_structures/"]];
  const open = require("./build-heat-taxonomy.js").publicState().cfg.open;
  if (open) J.push(["/solutions/passive_public_shade_structures/", "/evidence/heat-taxonomy/concept/CS-C-000112/"],
    ["/solutions/passive_public_shade_structures/", "/evidence/heat-taxonomy/concept/CS-C-000040/"],
    ["/evidence/heat-taxonomy/concept/CS-C-000112/", "/solutions/passive_public_shade_structures/"],
    ["/evidence/heat-taxonomy/concept/CS-C-000040/", "/solutions/passive_public_shade_structures/"]);
  for (const [a, b] of J) if (!has(a, b)) fail(`pilot journey: ${a} no longer links to ${b}`);
  const sp = read("solutions/passive_public_shade_structures/index.html");
  if (!/does not report delivery, use or results/.test(sp)) fail("the shade record's term line lost what a term does not report");
  if (open && !/says nothing about childcare provision/.test(read("evidence/heat-taxonomy/concept/CS-C-000040/index.html"))) fail("School and childcare: the term page lost 'says nothing about childcare provision'");
  pass(`pilot journey: ${J.length} links`);
}

// 6. assignments: the two recorded decisions pass, every tampered copy is held
{
  const AS = require("./taxonomy/assign-61.js"), L = require("./taxonomy/lib.js");
  const T = L.load(), A = T.approvals, own = T.assignments.filter(a => /^assignment:owner-61-/.test(a.id));
  if (own.length !== 2) fail(`expected the two owner assignments, found ${own.length}`);
  for (const a of own) { const why = AS.check(a, T, A, null); if (why) fail(`${a.id} is held: ${why}`); }
  const base = own[0], clone = (o) => Object.assign(JSON.parse(JSON.stringify(base)), o);
  const held = (label, a, T2 = T, A2 = A) => { const why = AS.check(a, T2, A2, null); if (!why) fail(`negative case published: ${label}`); return why; };
  held("changed quoted words", clone({ quote: "Public shade halls; blocks direct solar radiation" }));
  held("changed meaning", clone({ meaning: "Classifies the intervention." }));
  held("reviewRef that differs from the decision", clone({ reviewRef: "D-0052" }));
  held("approval by string alone (no approval record)", clone({ id: "assignment:owner-61-99" }));
  held("decision missing from the registry", base, T, Object.assign({}, A, { decisions: {} }));
  held("withdrawn record", clone({ record: "solution:no_such_record" }));
  held("draft status", clone({ status: "draft" }));
  held("changed method (binding)", clone({ method: "automatic" }));
  { const T2 = Object.assign({}, T, { approved: T.approved.map(c => c.id === base.concept ? Object.assign({}, c, { definition: c.definition + " (edited)" }) : c) }); held("changed concept", base, T2); }
  { const ad = AS.ADAPTERS.solution, find = ad.find;
    ad.find = function (id) { const h = find.call(this, id); if (!h) return h; const r = JSON.parse(JSON.stringify(h.rec)); r.mechanism.text += " Edited."; return { file: h.file, rec: r }; };
    held("changed source record", base); ad.find = find; }
  { const ad = AS.ADAPTERS.solution, fields = ad.fields.slice();
    const rec = ad.find("passive_public_shade_structures").rec;
    ad.fields = fields.concat("family");
    const why = held("promoted negative control", clone({ field: "family", quote: String(rec.family || "") }));
    if (why && !/negative control/.test(why) && rec.family) fail(`a promoted control was held for another reason (${why}); the control rule did not fire`);
    ad.fields = fields; }
  pass("assignments: 2 publish, 11 tampered copies held");
}

// 7. the search index carries no doorway copy
{
  const idx = read("search-index.json"), asks = allEntries.map(([, e]) => e.ask).filter(a => a.length > 24);
  const leak = asks.find(a => idx.includes(a));
  if (leak) fail(`search index carries doorway copy ("${leak}"); doorways are navigation, not content`);
  pass("search index: no doorway copy");
}

fs.rmSync(tmp, { recursive: true, force: true });
ok.forEach(m => console.log("  ok  " + m));
if (fails.length) { console.error(`check-doorways: ${fails.length} problem(s)\n` + fails.map(f => "  - " + f).join("\n")); process.exit(1); }
console.log("check-doorways: ok");
