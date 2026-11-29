#!/usr/bin/env node
// Common Shade: checks the heat economy model and "Where heat's costs land" (briefs/heat-economy-1000x-prompt.md,
// Phase 1): the gate (only confirmed evidence), the numbers discipline (every figure in its frame and word for word in
// its checked text; no totals), the editorial labels, the page without JavaScript, the diagram and its text twin, and
// the same words in llms-full.txt. Fixtures test the rules on broken records without touching published data.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), M = require("./heat-economy.js"), T = require("./heat-economy-text.js");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const m = M.load(), P = m.public;
ok(M.validate().length === 0, `the model validates (${M.validate().slice(0, 3).join("; ") || "no problems"})`);
ok(P.length > 0, `${P.length} public records`);
ok(P.every(f => f.evidence && f.evidence.text && f.evidence.sources.length && f.evidence.sources.every(s => /^https?:\/\//.test(s.url))), "every public record carries its checked text and a source with a link");
ok(P.every(f => !f.ref.claim || fs.existsSync(path.join(ROOT, f.evidence.via))), "every cited claim comes from a batch's confirmed.json");
ok(P.filter(f => f.ref.source).every(f => f.evidence.via.startsWith("data/inbox/")), "every cited staged source comes from a checked inbox batch");
ok(P.every(f => (f.figures || []).every(g => f.evidence.text.includes(g.value))), "every figure appears word for word in its checked text");
ok(P.every(f => (f.figures || []).every(g => g.value && g.unit && g.year && g.scope && M.METHOD[g.method])), "every figure keeps its frame: value, what it measures, when, scope and method");

// fixtures: the rules on broken records
const base = { id: "f-fixture", channel: "work", place: { country: "IN" }, first: "workers", lands: null, method: "reported", visibility: "studied", reading: "A reading.", ref: { claim: "x/y" }, evidence: { text: "Workers lost 10% of their hours.", sources: [] } };
const has = (f, re) => M.check([f]).some(x => re.test(x));
ok(has(Object.assign({}, base, { figures: [{ value: "12%", unit: "hours", year: "2024", scope: "a study", method: "reported" }] }), /not in the cited text/), "fixture: a figure not in its checked text is refused");
ok(has(Object.assign({}, base, { figures: [{ value: "10%", unit: "hours" }] }), /has no year/), "fixture: a figure without its year (frame) is refused");
ok(has(Object.assign({}, base, { figures: [{ value: "10%", unit: "total of hours", year: "2024", scope: "x", method: "reported" }] }), /total Common Shade made/), "fixture: a total made by Common Shade is refused");
ok(has(Object.assign({}, base, { channel: "tourism" }), /channel tourism/) && has(Object.assign({}, base, { lands: "mayors" }), /lands mayors/), "fixture: an unknown channel or actor is refused");
ok(has(Object.assign({}, base, { reading: "" }), /reading missing/), "fixture: a record without its editorial reading is refused");
ok(has(Object.assign({}, base, { visibility: "hidden" }), /visibility hidden/), "fixture: an unknown visibility is refused");

// the page
const page = read("heat-economy/where-costs-land/index.html"), md = read("heat-economy/where-costs-land/index.md"), llms = read("llms-full.txt");
ok(P.every(f => page.includes(`id="${f.id}"`) && page.includes(esc(f.evidence.text))), "every public record is on the page in the HTML (works without JavaScript)");
ok(m.held.every(f => !page.includes(`id="${f.id}"`)), "no held-back record is on the page");
ok(page.includes('class="hx-svg"') && page.includes('role="img"') && page.includes(esc(T.diagram.table)), "the diagram is an image with a title and a text list beside it");
ok(page.includes(esc(T.editorial)) && page.includes("Common Shade's reading") || page.includes("Common Shade&#39;s reading"), "the editorial reading is labelled");
ok(T.limits.every(l => page.includes(esc(l))), "the limits of adaptation and the link with mitigation are on the page");
ok(!/\b(total|in all|altogether|combined)\b[^.]{0,40}(US\$|USD|THB|S\$|₹|billion|million)/i.test(md), "the page adds no money together");
ok(/aria-current="page"[^>]*>Where costs land/.test(page) || page.includes('href="/heat-economy/where-costs-land/" aria-current="page"'), "the page sits in the heat economy section's tabs");
ok(read("heat-economy/index.html").includes('href="/heat-economy/where-costs-land/"'), "the heat economy hub links to it");
ok(llms.includes("## " + T.title) && P.every(f => llms.includes(f.evidence.text)), "llms-full.txt carries the section with every public record, in the same words");
// the role ledger (Phase 3)
const PR = M.protections(), lp = read("heat-economy/who-keeps-it-running/index.html");
ok(M.checkProtections(PR.all).length === 0, `the role ledger validates (${M.checkProtections(PR.all).slice(0, 2).join("; ") || "no problems"})`);
ok(PR.public.every(p => p.ev.every(Boolean)), "every ledger entry rests only on confirmed evidence");
ok(PR.public.every(p => lp.includes(`id="${p.id}"`)) && PR.held.every(p => !lp.includes(`id="${p.id}"`)), "every public ledger entry is on the page and no held one is");
ok(PR.public.filter(p => p.recurring && p.running_payer !== "named").every(p => lp.includes(`href="#${p.id}"`)), "every protection whose running costs have no named payer is listed as such");
ok(lp.includes(esc(T.ledger.none)) && lp.includes(esc(T.editorial)), "unnamed roles say so, and readings are labelled editorial");
ok(M.checkProtections([{ id: "p-x", label: "x", reading: "r", roles: { decides: ["mayors"], acts: [], pays_build: [], pays_running: [], maintains: [], benefits: [] }, running_payer: "named", recurring: true, evidence: [{ flow: "f" }] }]).some(x => /unknown actor mayors/.test(x) && true) &&
  M.checkProtections([{ id: "p-x", label: "x", reading: "r", roles: { decides: [], acts: [], pays_build: [], pays_running: [], maintains: [], benefits: [] }, running_payer: "named", recurring: true, evidence: [{ flow: "f" }] }]).some(x => /pays_running is empty/.test(x)), "fixture: an unknown actor, or a named running payer with no one named, is refused");
ok(llms.includes("## " + T.ledger.title), "llms-full.txt carries the role ledger");
// the decision tools (Phase 4): arithmetic on fixtures, and the page without JavaScript
const X = require("../heat-economy/tools-core.js"), BH = require("./build-heat-economy.js");
const r1 = X.rest({ pay: 600, hours: 10, rest: 10 });
ok(r1.ok && r1.perDay === 100 && r1.arrangements.find(a => a.id === "unpaid").worker === 100 && r1.arrangements.find(a => a.id === "paid").employer === 100, "tools: rest arithmetic puts the same cost on the worker or the employer by arrangement");
ok(!X.rest({ pay: 600, hours: 10, rest: 60 }).ok && !X.rest({}).ok, "tools: impossible or missing rest inputs give no result");
const h1 = X.household({ months: 3, cooling: 200, daysLost: 2, dayPay: 500, income: 6000 });
ok(h1.monthly === 1200 && h1.season === 3600 && h1.share === 20, "tools: a household's season adds only the figures entered");
const p1 = X.plan([{ measure: "A", once: 100, yearly: 50, payer: "" }, { measure: "B", yearly: 20, payer: "Not decided yet" }, { measure: "C", yearly: 10, payer: "City" }]);
ok(p1.once === 100 && p1.yearly === 80 && p1.orphans.length === 2 && p1.orphanYearly === 70, "tools: one-time and yearly costs kept apart; yearly costs with no payer flagged");
const e1 = X.employer({ absenceDays: 10, absenceCost: 300, defects: 500 });
ok(e1.carriedYear === 3500 && !("payback" in e1), "tools: the employer's ledger shows costs carried, with no payback calculated");
const wp = read("heat-economy/work-it-through/index.html");
ok(["rest", "household", "plan", "employer"].every(id => wp.includes(`data-tool="${id}"`)) && wp.includes("tools-core.js"), "the page carries every tool's form (a printable worksheet without JavaScript)");
ok(BH.ROUTES.every(r => wp.includes(`id="route-${r.id}"`)) && BH.ROUTES.every(r => r.ex.every(id => P.some(f => f.id === id) ? wp.includes(`where-costs-land/#${id}`) : true)), "every route to pay is listed, its examples linking to public records");
ok(!/value="\d/.test(wp), "no tool holds a default figure");
ok(llms.includes("## " + T.tools.title), "llms-full.txt carries Work it through");
// integration (Phase 5): country and city pages, open data, Living Knowledge
const BHE = require("./build-heat-economy.js");
Object.entries(BHE.COUNTRY_PAGE).forEach(([c, slug]) => { const pth = `countries/${slug}/index.html`; if (!fs.existsSync(path.join(ROOT, pth))) return; const h = read(pth), mine = P.filter(f => f.place.country === c);
  ok(h.includes("<!--hx-ctx-->") && mine.every(f => h.includes(`where-costs-land/#${f.id}`)) && (mine.length || h.includes(esc(T.here.none))), `${slug}: the country page carries its checked records, or says none has been found`); });
const dj = JSON.parse(read("heat-economy/data/costs-land.json")), dc = read("heat-economy/data/costs-land.csv");
ok(dj.flows.length === P.length && dj.flows.every(f => f.reading_is) && dc.split("\r\n").length - 2 === P.length, "the open data carries every public record, readings labelled editorial, as CSV and JSON");
ok(dj.flows.every(f => !m.held.some(h => h.id === f.id)), "the open data holds no held-back record");
ok(read("living-knowledge/conditions/index.html").includes("/heat-economy/where-costs-land/#ch-work"), "Living Knowledge's conditions link to the part of the economy their costs travel through");
const v = M.views(P);
ok(v.empty.every(l => page.includes(esc(l))), "parts of the economy with no checked record are named, not hidden");
console.log(fails ? `heat economy check: ${fails} failing` : `heat economy check passed: ${P.length} public records, ${m.held.length} held back, ${v.channels.length} of ${Object.keys(M.CHANNEL).length} channels with records`);
process.exit(fails ? 1 : 0);
