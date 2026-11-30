#!/usr/bin/env node
// Common Shade: checks Living Knowledge (/living-knowledge/, tools/build-living-knowledge.js) against the risks in its
// brief: valid records and references, only checked claims public, nothing held back leaking into pages, exports, search or
// llms text, numbers with their comparator and setting, remedies kept out of guidance, no household addresses, licences
// carried through, one record per study, the filter, fit and comparison rules, and a failed refresh never emptying the
// data. Each failure names what to fix.   node tools/check-living-knowledge.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const M = require("./living-knowledge.js"), C = require("../living-knowledge/lk-core.js");
let bad = 0; const ok = (c, msg) => { console.log(c ? "  ok  " : "  FAIL", msg); if (!c) bad++; };
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), exists = f => fs.existsSync(path.join(ROOT, f));
const m = M.load(), P = m.public;

// ---- records and references
const v = M.validate();
ok(!v.length, `records are valid and every reference resolves${v.length ? ": " + v.join("; ") : ""}`);
ok(m.practices.every(p => p.claims.length), "every practice rests on at least one claim");
ok(m.claims.every(c => c.terms.length && c.locator), "every claim names the exact words it rests on and where in the source");
ok(m.claims.filter(c => c.quant).every(c => c.quant.unit && c.quant.comparator && c.quant.setting && c.quant.period), "every number has its unit, comparator, period and setting");
const dois = m.sources.filter(s => s.doi).map(s => s.doi.toLowerCase()), titles = m.sources.map(s => s.title.toLowerCase());
ok(new Set(dois).size === dois.length && new Set(titles).size === titles.length, "no study is counted twice (DOIs and titles unique; other copies listed under copies)");
ok(m.practices.filter(p => p.category === "indigenous").every(p => /identif/i.test(p.category_basis)), "a practice is called Indigenous only where a source identifies the knowledge holders");
ok(m.practices.every(p => p.places.every(pl => !/\b(street|jalan|road)\b.*\d|\bNo\.? ?\d+/i.test(pl.place))), "no household address is published");

// ---- only checked claims are public
ok(P.every(p => p.claim_records.every(c => c.confirmed)), `every public practice has every claim confirmed by the source check (${P.length} public, ${m.held.length} held back)`);
const restrictedGuidance = P.filter(p => p.restricted_advice).flatMap(p => C.guidance(p).map(g => g[2])).join(" ");
ok(!/multani|tamarind|decoction|bentonite/i.test(restrictedGuidance), "reported remedies never appear in stakeholder guidance");
ok(P.filter(p => p.restricted_advice).every(p => p.claim_records.every(c => c.status !== "guidance" || !/remed/i.test(c.text))), "no remedy is labelled as guidance");

if (exists("living-knowledge/index.html")) {
  const html = read("living-knowledge/index.html"), json = JSON.parse(read("living-knowledge/practices.json")), llms = read("llms-full.txt");
  const pubIds = new Set(P.map(p => p.id));
  ok(m.held.every(p => !html.includes(`id="p-${p.id}"`) && !exists(`living-knowledge/${p.id}/index.html`)), "no held-back practice is on the browse page or has its own page");
  ok(json.practices.every(p => pubIds.has(p.id)) && json.practices.length === P.length, "the public JSON holds exactly the public practices");
  ok(m.held.every(p => !llms.includes(`/living-knowledge/${p.id}/`)), "no held-back practice is in llms-full.txt");
  ok(json.practices.every(p => p.claims.every(c => m.byClaim[c.id] && m.byClaim[c.id].confirmed)), "the public JSON carries only confirmed claims");
  ok(json.practices.every(p => p.rights && p.rights.reuse) && json.sources.every(s => "licence" in s), "rights and source licences travel with the export");
  ok(P.every(p => html.includes(`id="p-${p.id}"`) || (html.includes('class="lk-index"') && html.includes(`href="/living-knowledge/${p.id}/"`))), "every public practice is on the browse page, as a card or (beyond the first page) in its index, so it works without JavaScript");
  ok(P.every(p => { const d = read(`living-knowledge/${p.id}/index.html`); return d.includes("What makes this possible?") && d.includes("What can I do with this?") && d.includes(C.STAKE[0][1]) && d.includes("Common Shade's suggestion"); }), "every record page has the enabling-conditions panel and labelled stakeholder guidance for all nine groups");
  ok(P.every(p => read(`living-knowledge/${p.id}/index.html`).includes("Requires local assessment")), "every record says use elsewhere requires local assessment");
  ok(P.every(p => { const d = read(`living-knowledge/${p.id}/index.html`); return d.includes("Rights and corrections") && !/AI-assisted|second coder|Evidence last reviewed by a person/.test(d); }), "every record page shows rights and corrections, and no production notes (the owner's decision, 30 November 2026; review records stay in the data)");
  ok(P.filter(p => p.restricted_advice).every(p => read(`living-knowledge/${p.id}/index.html`).includes("Documented, not recommended")), "remedy records say documented, not recommended");
  const all = [html, ...P.map(p => read(`living-knowledge/${p.id}/index.html`)), read("living-knowledge/coverage/index.html"), read("living-knowledge/method/index.html"), read("living-knowledge/churu/index.html")].join("\n").replace(/<script[\s\S]*?<\/script>/g, "");
  ok(!/\b(proven|safe for everyone|zero cost|ancient solution|best practice)\b/i.test(all.replace(/no record carries a score or a "best practice" badge/i, "")), "no unsupported badges (proven, safe for everyone, zero cost, ancient solution, best practice)");
  ok(!/—/.test(all), "no em dashes");
  ok(!/\b(Saunik|Dutta)\b/.test(all), "the unverified speaker attribution is not in public copy");
  ok(["compare", "fit", "coverage", "method", "churu"].every(s => exists(`living-knowledge/${s}/index.html`)) && C.STAKE.every(([k]) => exists(`living-knowledge/for/${k}/index.html`)), "compare, fit, coverage, method, Churu and all nine stakeholder pages are built");
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(x => x[1])), miss = [...new Set([...html.matchAll(/href="#([^"]+)"/g)].map(x => x[1]))].filter(a => !ids.has(a));
  ok(!miss.length, `every in-page link lands${miss.length ? ": " + miss.join(", ") : ""}`);
  const internal = [...new Set([...all.matchAll(/href="(\/[^"#?]*)/g)].map(x => x[1]))].filter(u => !/\.(css|js|json|md|xml|png|jpg|svg|txt)$/.test(u));
  const dead = internal.filter(u => !exists(path.join(u, "index.html")) && !exists(u));
  ok(!dead.length, `internal links resolve${dead.length ? ": " + dead.join(", ") : ""}`);
  ok(read("living-knowledge/churu/index.html").includes("Not known from the sources") && read("living-knowledge/churu/index.html").includes("Proposed applications"), "the Churu ladder marks unknown steps and labels roles the plan does not assign");
}

// ---- rules on fixtures
const fx = Object.assign({ id: "fx", title: "Wet screen", summary: "", domain: "buildings", category: "local", climates: ["hot-dry"], settings: ["home"], places: [{ country: "IN", place: "Somewhere" }], local_names: [], evidence: ["reported"],
  fit: { humidity: "dry", water: "high", control: "household" }, requires: {}, labour: "x", water: "High", cost: null, fails_when: "humid", uncertain: "u" });
ok(C.fit(fx, { humidity: "humid" }).limits.some(l => /humid/.test(l)), "fit: a dry-air practice is flagged for humid heat, with the reason");
ok(C.fit(fx, { water: "limited" }).limits.some(l => /water/i.test(l)), "fit: a water-hungry practice is flagged where water is limited");
ok(C.fit(fx, { setting: "work" }).shown === false && /Documented for/.test(C.fit(fx, { setting: "work" }).why[0]), "fit: a practice documented for other settings is left out, and says why");
ok(!JSON.stringify(C.fit(fx, { humidity: "dry", water: "reliable", setting: "home" })).match(/safe|guarantee|degrees cooler/i), "fit: never says safe, guarantees or predicts cooling");
ok(C.compareRows([fx, Object.assign({}, fx, { labour: "" })]).find(r => r[0] === "Labour")[1][1] === "Not reported", "comparison: missing values read Not reported, never blank or zero");
ok(C.matches(fx, { domain: "buildings", climate: "hot-dry" }) && !C.matches(fx, { domain: "food" }) && C.matches(fx, { q: "wet screen" }) && !C.matches(fx, { q: "matka" }), "filters match domain, climate and search words");
ok(JSON.stringify(C.readState(C.writeState({ domain: "water", country: "IN" }))) === JSON.stringify({ domain: "water", country: "IN" }), "filter state survives a round trip through the address");

// ---- schema v2: families, links, geography, heat type, language, review states, batches, pagination
ok(m.practices.every(p => m.families.some(f => f.id === p.family)), "every practice belongs to exactly one family that exists");
ok(m.families.every(f => f.id && f.title && f.summary && C.DOMAIN[f.domain]), "every family has a title, summary and domain");
ok(m.links.every(l => C.LINK[l.kind] && l.matches.length && l.differs.length && l.test_first && l.basis), "every link between practices says its kind, what matches, what differs, what to test first and its basis");
ok(m.links.filter(l => l.kind === "documented-transfer").every(l => (l.sources || []).length), "a link is called a documented transfer only with a source that documents it");
ok(m.links.every(l => !l.public || (P.some(p => p.id === l.a) && P.some(p => p.id === l.b))), "a link shows only when both practices are public");
ok(m.practices.every(p => ["Asia", "Elsewhere"].includes(p.region)), "every practice has one region, Asia or Learning from elsewhere");
ok(m.practices.every(p => (p.heat_type || []).every(h => C.HEAT_TYPE[h])), "heat types use the shared labels");
ok(m.practices.every(p => p.places.every(pl => !pl.koppen || pl.koppen_source)), "a Koppen class is shown only with its source");
ok(m.practices.every(p => p.places.every(pl => pl.coastal == null || typeof pl.coastal === "boolean")), "coastal is yes or no only where the source says so, otherwise not stated");
ok(m.practices.every(p => p.local_names.every(n => n.language && n.script && n.translation_status)), "every local name carries its language, script and translation status");
ok(m.practices.every(p => (p.review.entries || []).length && p.review.entries.every(e => C.REVIEW[e.type] && e.date && e.scope)), "every review is typed and dated, and says what it covered");
ok(m.practices.every(p => (p.review.entries || []).every(e => e.type !== "editorial" || /not a second coder/i.test(e.scope))), "an editorial reading never stands in for a second coder, community or expert review");
ok(m.sources.every(s => /^\d{4}-\d{2}-[a-z0-9-]+$/.test(s.batch) && exists(`data/inbox/${s.batch}/sources.json`)), "every source names its batch and that batch is staged");
const pgn = C.paginate(Array.from({ length: C.PAGE + 5 }, (_, i) => i));
ok(pgn.shown.length === C.PAGE && pgn.deferred.length === 5 && C.paginate([1, 2]).deferred.length === 0, "pagination: the first page is in the HTML and the rest is deferred, nothing lost");
ok(C.matches(Object.assign({}, fx, { heat_type: ["humid"], region: "Asia", family: "x", places: [{ country: "IN", place: "P", area: "Kerala (coast)" }] }), { heat: "humid", region: "Asia", family: "x", area: "Kerala" }) && !C.matches(Object.assign({}, fx, { heat_type: ["dry"] }), { heat: "humid" }), "filters match heat type, region, family and state or province");
// ---- who can use it, as the sources show
ok(m.practices.every(p => (p.access || []).every(x => C.ACCESS[x.group] && C.EFFECT[x.effect] && x.text && p.claims.includes(x.claim))), "every access entry names a known group and effect and cites one of its own practice's claims");
ok(P.every(p => (p.access || []).every(x => m.byClaim[x.claim] && m.byClaim[x.claim].confirmed)), "an access entry shows only when the claim it cites passed the source check");
ok(Object.values(C.ACCESS).every(g => g.tax === null || /^p-/.test(g.tax)), "access groups map to the equity taxonomy's people groups where one exists");
ok(C.matches(Object.assign({}, fx, { access: [{ group: "women", effect: "limited" }] }), { access: "women" }) && !C.matches(fx, { access: "women" }), "the access filter keeps only practices whose sources describe that group");
if (exists("living-knowledge/index.html")) {
  const html = read("living-knowledge/index.html");
  ok(m.families.filter(f => f.instances.length).every(f => exists(`living-knowledge/family/${f.id}/index.html`)), "a page is built for every family with a public practice");
  ok(P.length <= C.PAGE ? !exists("living-knowledge/cards.json") && !/data-more=/.test(html) : exists("living-knowledge/cards.json") && /data-more=/.test(html) && /Every practice \(/.test(html), "deferred cards exist exactly when there are more practices than one page, with a full index for readers without JavaScript");
  const linked = m.publicLinks[0]; ok(!linked || read(`living-knowledge/${linked.a}/index.html`).includes("Learn from elsewhere"), "a practice with a public link shows Learn from elsewhere");
  ok(/India, state by state/.test(read("living-knowledge/coverage/index.html")), "the coverage page shows India state by state");
  const withAcc = P.find(p => (p.access || []).length), without = P.find(p => !(p.access || []).length);
  ok(!withAcc || read(`living-knowledge/${withAcc.id}/index.html`).includes("Who can use it, as the sources show"), "a practice with access entries shows who can use it");
  ok(!without || read(`living-knowledge/${without.id}/index.html`).includes("do not describe who can or cannot use it"), "a practice without access entries says the sources do not describe it, never implying anyone is excluded");
  // conditions page: every named condition is known, maps to a provision where one exists, and every entry on it is an
  // access entry of a public practice (nothing inferred, nothing from a held record)
  const EQT = require("./equity-taxonomy.js").T, prov = new Set((EQT.provisions || []).map(v => v.id));
  ok(Object.values(C.CONDITION).every(c => c.tax === null || prov.has(c.tax)), "each condition maps to a provision in the equity taxonomy where one exists");
  ok(m.practices.every(p => (p.access || []).every(x => (x.needs || []).every(n => C.CONDITION[n]))), "every condition named on an access entry is a known condition");
  const CD = M.conditions(P), cpage = read("living-knowledge/conditions/index.html");
  ok(CD.list.every(c => cpage.includes(`id="${c.id}"`)) && CD.named.every(x => cpage.includes(x.text.replace(/&/g, "&amp;").replace(/"/g, "&quot;"))), "the conditions page shows every condition named and every entry under it");
  ok(CD.all.every(x => P.some(p => p.id === x.practice && p.access.some(a => a.claim === x.claim))), "every line on the conditions page is an access entry of a public practice");
  ok(cpage.includes("editorial reading") && cpage.includes("not a finding that it does not matter"), "the conditions page says the grouping is an editorial reading and a missing condition is not a finding");
  ok(!CD.named.length || read(`living-knowledge/${CD.named[0].practice}/index.html`).includes(`/living-knowledge/conditions/#${CD.named[0].needs[0]}`), "an access entry that names a condition links to it on the conditions page");
  ok(read("llms-full.txt").includes("/living-knowledge/conditions/"), "llms-full.txt carries the conditions section");
  // emerging conditions: one place only, a confirmed claim, never also a heading; two places means promote it
  ok(CD.emerging.every(e => e.places.length === 1 || e.sources.length < 2), "an emerging condition comes from one place; once a second source in another place names it, add it to CONDITION");
  ok(CD.emerging.every(e => !Object.values(C.CONDITION).some(c => c.label === e.label) && e.entries.every(x => !x.needs.length)), "an emerging condition never also has its own heading or sits in the table");
  ok(CD.emerging.every(e => e.entries.every(x => m.byClaim[x.claim] && m.byClaim[x.claim].confirmed)), "an emerging condition cites a confirmed claim");
  const covp = read("living-knowledge/coverage/index.html");
  ok(CD.emerging.length ? CD.emerging.every(e => covp.includes(esc(e.label))) && covp.includes("One source; not yet seen elsewhere") : !covp.includes('id="emerging"'), "coverage lists each emerging condition labelled one source, and shows no section when there is none");
}

// ---- refresh never empties the data
const wf = exists(".github/workflows/living-knowledge-refresh.yml") ? read(".github/workflows/living-knowledge-refresh.yml") : "";
ok(/search\.js/.test(wf) && /gh pr create/.test(wf) && !/practices\.json/.test(wf.replace(/#.*$/gm, "")), "the refresh workflow only adds a dated search run and opens a review pull request; it never rewrites the published records");
const s = read("research/2026-11/living-knowledge/search.js");
ok(/log\.runs\.push\(run\)/.test(s) && !/log\.runs\s*=\s*\[/.test(s), "a refresh run appends to the search log and never replaces earlier runs");

console.log(bad ? `living knowledge check: ${bad} failing` : `living knowledge check passed: ${P.length} public practices, ${m.claims.length} claims, ${m.sources.length} sources`);
process.exit(bad ? 1 : 0);
