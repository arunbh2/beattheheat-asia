#!/usr/bin/env node
// Common Shade: checks /heat-economy/businesses/ (briefs/heat-businesses-100x-prompt.md): the model (unique ids, no
// duplicate pages or names across waves, a segment, a country and a passed source for every wave record, no price
// without currency and year, no reach without a source and date, equity fields only with a passage), the gate (a held
// record never reaches a page or a download), the list page without JavaScript, every per-business page, the filters'
// markup, the "not built yet" view, the downloads and the llms-full.txt twin, plus the formal disability terms.
// Fixtures test the rules on broken records without touching published data. The filters run in a browser in
// tools/check-heat-businesses-ui.js.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), HB = require("./heat-businesses.js"), X = require("./heat-businesses-text.js"), G = require("./source-gate.js");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const L = HB.load(), P = L.public, W = P.filter(b => b.wave);

// ---- the model ----
const v = HB.validate();
ok(v.length === 0, `the records validate (${v.slice(0, 3).join("; ") || "no problems"})`);
ok(W.every(b => (b.sources || []).length && b.sources.every(G.passed)), `every listed wave record rests on a source the content check confirmed (${W.length} listed)`);
ok(L.held.every(h => !P.some(b => b.id === h.id)), `no held record is listed (${L.held.length} held)`);
ok(W.every(b => b.segment && HB.countries(b).length), "every wave record names a kind of protection and a country");
ok(W.every(b => b.evidence.every(e => /^The company says/.test(e.text) || e.kind !== "claimed")), "a company's own description is framed as the company's");
ok(W.every(b => /^Not found/.test(b.reach.text) || (b.reach.source && b.reach.date)), "reach shows only as published, with a source and date");
ok(P.every(b => (b.price || {}).local == null || (b.price.currency && b.price.year)), "no price without a currency and a year");

// ---- fixtures ----
const f0 = { id: "fx", name: "Fixture Co", url: "https://example.org/p", wave: "z", segment: "efficient-fans", countries: ["IN"], kind: "startup", payer: "household", sources: ["hb-fx"], evidence: [], reach: { text: "Not found in the sources read." }, price: {} };
const bad = (patch, re) => HB.validate([Object.assign({}, f0, patch)]).some(x => re.test(x));
ok(bad({ segment: "magic" }, /unknown segment/), "fixture: an unknown segment is refused");
ok(bad({ countries: [], hq_country: null }, /no country/), "fixture: a record with no country is refused");
ok(bad({ price: { local: 100 } }, /price without currency/), "fixture: a price without currency and year is refused");
ok(bad({ reach: { text: "5,000 users" } }, /reach without a source/), "fixture: reach without a source and date is refused");
ok(bad({ serves: [{ group: "women" }] }, /no source passage/), "fixture: an equity field without a passage is refused");
ok(bad({ payer: "everyone" }, /unknown payer/), "fixture: an unknown payer is refused");
ok(bad({ sources: [] }, /no staged source/), "fixture: a wave record without a staged source is refused");
ok(HB.validate([f0, Object.assign({}, f0, { id: "fx2" })]).some(x => /same page/.test(x)), "fixture: two records on the same page are refused");
ok(HB.validate([f0, Object.assign({}, f0, { id: "fx3", url: "https://example.org/q" })]).some(x => /same name/.test(x)), "fixture: two records with the same name are refused");

// ---- the list page ----
const page = read("heat-economy/businesses/index.html");
const cards = (page.match(/<details class="sol he-card" id="/g) || []).length;
ok(cards === P.length, `the page lists every public business without JavaScript (${cards} of ${P.length})`);
ok(new RegExp(`>${P.length} businesses offering`).test(page), "the heading count is the build's own figure");
ok(L.held.every(h => !page.includes(`id="${h.id}"`)), "no held record appears on the page");
for (const k of ["segment", "country", "kind", "payer", "asia", "low", "q"]) ok(page.includes(`data-filter="${k}"`), `filter control: ${k}`);
ok(P.every(b => page.includes(`id="${b.id}" data-segment="${b.segment}"`)), "every card carries its filter attributes");
ok(page.includes('id="not-built"') && page.includes("/heat-economy/opportunities/"), "the \"not built yet\" view links to the ideas page");
ok(page.includes(X.T.empty) && page.includes('id="he-none"'), "the empty state describes the records, not the market");
ok(/id="q-[a-z-]+"/.test(page), "the questions to ask keep their anchors");
ok(!/\bshould\b|\bmust\b|—/.test(page.replace(/<script[\s\S]*?<\/script>/g, "")), "no should, must or em dash in the page's words");

// ---- per-business pages ----
const missing = P.filter(b => !fs.existsSync(path.join(ROOT, "heat-economy", "businesses", b.id, "index.html")));
ok(!missing.length, `every business has its own page (${missing.slice(0, 3).map(b => b.id).join(", ") || "all present"})`);
const extra = fs.readdirSync(path.join(ROOT, "heat-economy", "businesses"), { withFileTypes: true }).filter(d => d.isDirectory() && !P.some(b => b.id === d.name));
ok(!extra.length, `no page for a record that is not listed (${extra.map(d => d.name).join(", ") || "none"})`);
const sample = W[0] || P[0], sp = read(`heat-economy/businesses/${sample.id}/index.html`);
ok(sp.includes(sample.name.replace(/&/g, "&amp;")) && sp.includes("Who could be left out") && sp.includes("/heat-economy/businesses/#"), `a per-business page carries its name, who could be left out and the way back (${sample.id})`);

// ---- downloads and llms ----
const J = JSON.parse(read("heat-economy/data/businesses.json"));
ok(J.count === P.length && J.records.length === P.length && J.version, `businesses.json is versioned and holds every record (${J.version})`);
ok(L.held.every(h => !J.records.some(r => r.id === h.id)), "no held record is in businesses.json");
const C = read("heat-economy/data/businesses.csv");
ok(C.split("\r\n").filter(Boolean).length === P.length + 1, "businesses.csv has one row per business");
const LF = read("llms-full.txt");
ok(LF.includes(`### ${X.T.title}`) && LF.includes("/heat-economy/data/businesses.json") && P.every(b => LF.includes(`/heat-economy/businesses/${b.id}/`)), "llms-full.txt lists every business, the downloads and the same words");

// ---- language ----
const DT = require("./disability-terms.js");
ok(!DT.OLD.test(page.replace(/<script[\s\S]*?<\/script>/g, "")), "the page uses the formal disability terms");

console.log(fails ? `\n${fails} check(s) failed` : `\nheat businesses: all checks passed (${P.length} listed, ${L.held.length} held)`);
process.exit(fails ? 1 : 0);
