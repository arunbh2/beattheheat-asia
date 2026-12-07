#!/usr/bin/env node
// Common Shade: checks the setting guides built by tools/setting-playbook.js after the market guide (Heat on construction
// sites, and those added to GUIDES below). Each page reuses factory-heat/factory.js, which reads every card's [data-rec]
// and [data-f=...] fields for Compare and Shortlist; this check names the record and field if one is missing. It also
// checks the evidence gate (no unconfirmed claim on the page), the guide's own shortlist key, zones, finder, worksheet,
// the llms-full.txt twin, the menu (tier 2 under Act), the share text, and that nothing names a person or ranks anyone.
// Heat inside factories and Heat in markets keep their own checks (check-market-heat.js and the site checks).
//   node tools/check-setting-playbook.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let bad = 0; const ok = (c, m) => { console.log(c ? "  ok  " : "  FAIL", m); if (!c) bad++; };

const GUIDES = [
  { text: "./construction-heat-text.js", builder: "./build-construction-heat.js", batch: "research/2026-12/construction-heat", key: "ch-shortlist" },
  { text: "./kiln-heat-text.js", builder: "./build-kiln-heat.js", batch: "research/2026-12/kiln-heat", key: "kh-shortlist" }
];
const FIELDS = ["t", "addresses", "how", "where", "works", "caution", "upfront", "recurrent", "owners", "equity", "ev", "measure"];
const llms = read("llms-full.txt"), nav = JSON.parse(read("data/site/nav.json")), share = read("data/site/share.json");
const SG = require("./setting-guides.js");
const navText = JSON.stringify(nav);

for (const G of GUIDES) {
  const T = require(G.text), B = require(G.builder);
  console.log(`${T.TITLE} (/${T.SLUG}/)`);
  const html = read(`${T.SLUG}/index.html`), ws = read(`${T.WORKSHEET.slug}/index.html`);
  const C = JSON.parse(read(`${G.batch}/claims.json`));
  const cf = path.join(ROOT, G.batch, "confirmed.json");
  const OK = new Set(fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, "utf8")).map(c => c.id) : []);

  // 1. Compare and Shortlist read every field on every card
  const cards = [...html.matchAll(/<article class="fh-rec[^"]*" id="rec-([a-z-]+)"[^>]*data-rec="([a-z-]+)"[^>]*>([\s\S]*?)<\/article>/g)];
  ok(cards.length === T.RECORDS.length, `every record is a card (${cards.length} of ${T.RECORDS.length})`);
  const missing = cards.flatMap(([, id, rec, body]) => [...(id !== rec ? [`${id}: anchor and data-rec differ`] : []), ...FIELDS.filter(f => !body.includes(`data-f="${f}"`)).map(f => `${id}: data-f="${f}"`)]);
  ok(!missing.length, `each card carries every field Compare and Shortlist read${missing.length ? "; missing: " + missing.join(", ") : ""}`);
  ok(new RegExp(`window\\.FH_OPTS=\\{"key":"${G.key}"`).test(html), `the page keeps its own shortlist (${G.key})`);
  const ids = new Set(T.RECORDS.map(r => r.id));
  const dangling = [...T.ZONES.flatMap(z => z.fixes), ...T.CONDITIONS.flatMap(c => c.recs), ...T.EXAMPLES.flatMap(e => e.measures), ...T.RECORDS.flatMap(r => r.pair || [])].filter(id => !ids.has(id));
  ok(!dangling.length, `every measure named by a zone, condition, example or pair exists${dangling.length ? "; missing: " + [...new Set(dangling)].join(", ") : ""}`);
  const fams = new Set(T.FAMILIES.map(f => f.id));
  ok(T.RECORDS.every(r => fams.has(r.fam)) && T.CONDITIONS.every(c => c.fams.every(f => fams.has(f))), "every record and condition names a family that exists");

  // 2. evidence: confirmed claims only, every claim named on the page exists in the batch
  const known = new Set(C.claims.map(c => c.id));
  const unknown = T.claimsUsed().filter(id => !known.has(id));
  ok(!unknown.length, `every claim the page names is in the batch${unknown.length ? "; unknown: " + unknown.join(", ") : ""}`);
  const dropped = C.claims.filter(c => !OK.has(c.id));
  const leaked = dropped.filter(c => html.includes(c.text));
  ok(!leaked.length, `no unconfirmed claim reaches the page (${OK.size} confirmed, ${dropped.length} held back)${leaked.length ? "; leaked: " + leaked.map(c => c.id).join(", ") : ""}`);
  ok(cards.every(([, id]) => T.EV[B.evidenceOf(T.RECORDS.find(r => r.id === id), OK)[0].type]), "every record shows an evidence kind from the page's scale");
  ok(T.RECORDS.every(r => r.gap), "every record states what is not known");
  ok(OK.size === 0 || html.includes('id="evidence"') && /<td data-label="Statements">\d+<\/td>/.test(html), "the evidence table lists the sources the page rests on");

  // 3. structure, worksheet, text twin, menu, links, voice
  ok(T.ZONES.every(z => html.includes(`id="zone-${z.id}"`) && html.includes(`data-zone="${z.id}"`)), `all ${T.ZONES.length} zones are on the plan and listed in full`);
  ok(T.CONDITIONS.every(c => html.includes(`id="cond-${c.id}"`)), "every finder condition is in the table");
  ok(ws.includes("Six quick checks") && ws.includes("Protection check") && ws.includes("CC BY 4.0"), "the worksheet has its three parts and the reuse note");
  ok(T.RECORDS.every(r => llms.includes(`[rec-${r.id}]`)) && llms.includes(T.OPEN.q), "llms-full.txt carries the opening and every record");
  ok(navText.includes(`"/${T.SLUG}/"`), "the page is in the menu data (nav.json)");
  ok(SG.GUIDES.some(g => g.url === `/${T.SLUG}/`), "the page is a guide by setting (Plan, Practical actions, Act hub, Evidence map)");
  ok(share.includes(`"/${T.SLUG}/"`) && share.includes(`"/${T.WORKSHEET.slug}/"`), "the page and its worksheet have share messages");
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "");
  ok(!/—/.test(body), "no em dashes on the page");
  ok(!/\b(should|must)\b/i.test(JSON.stringify(require(G.text))), "the words module has no should or must");
  ok(!/\b(best|worst|ranked|ranking|top \d+)\b/i.test(JSON.stringify(require(G.text))), "nothing ranks a country, city, employer or measure");
}
console.log(bad ? `setting playbook check: ${bad} failing` : `setting playbook check passed: ${GUIDES.length} guide${GUIDES.length > 1 ? "s" : ""}`);
process.exit(bad ? 1 : 0);
