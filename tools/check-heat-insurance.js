#!/usr/bin/env node
// Common Shade: checks the heat insurance model and hub (briefs/heat-insurance-brief.md): one canonical record per
// product version, no zero for a missing value, no blanket promises, aliases merged, the pages and their anchors, the
// versioned JSON, the corrected glossary wording and the llms-full.txt twin. Fixtures test the rules.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), H = require("./heat-insurance.js"), T = require("./heat-insurance-text.js");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const m = H.load(), P = m.products;
ok(H.validate().length === 0, `the records validate (${H.validate().slice(0, 3).join("; ") || "no problems"})`);
ok(new Set(P.map(p => p.earlier_version ? p.id : (p.riskfin_id || p.id))).size === P.length && new Set(P.map(p => p.id)).size === P.length, "one record per product version (no scheme twice; a later version names its earlier one)");
ok(Object.keys(H.ALIAS).every(a => !P.some(p => p.riskfin_id === a)) && P.some(p => (p.aliases || []).length), "schemes recorded twice in the research are merged, the second id kept as an alias");
ok(P.every(p => (p.sources || []).length || (p.claims || []).length), "every product has identifiable sources");
ok(P.every(p => p.results.payouts.every(x => x.currency !== undefined)), "payouts keep their own currency");
// fixtures
const base = H.fromRiskfin(require("./riskfin-data.js").schemes.find(s => s.id === "sewa_wcs_2024"));
ok(H.validate([Object.assign({}, base, { id: "x", contract: Object.assign({}, base.contract, { premium: 0 }) })]).some(x => /zero/.test(x)), "fixture: a zero standing in for a missing value is refused");
ok(H.validate([Object.assign({}, base, { id: "y", hazard: "Pays instantly with guaranteed income" })]).some(x => /blanket promise/.test(x)), "fixture: a blanket promise is refused");
ok(H.validate([Object.assign({}, base, { id: "z", category: "magic" })]).some(x => /known category/.test(x)), "fixture: an unknown category is refused");
// pages
const B = "paying-when-heat-strikes/insurance";
const hub = read(`${B}/index.html`), prod = read(`${B}/products/index.html`), meth = read(`${B}/method/index.html`), J = JSON.parse(read(`${B}/products.json`));
ok(T.readers.every(r => hub.includes(`id="for-${r.id}"`)) && T.lifecycle.every(s => hub.includes(esc(s))), "the hub has a path for each reader and the whole lifecycle");
ok(T.cautions.every(c => hub.includes(esc(c))), "the hub states the cautions (threshold is not a medical limit, payout is not welfare, not a substitute, not an offer)");
ok(P.every(p => prod.includes(`id="${p.id}"`)) && prod.includes('id="compare"'), "every product has its record on the products page, and designs can be compared");
ok(J.version && J.products.length === P.length && J.rules.length, "the versioned JSON carries every record and its rules");
ok(read("paying-when-heat-strikes/index.html").includes('href="/paying-when-heat-strikes/insurance/"'), "Paying when heat strikes links to the insurance hub");
ok(meth.includes("AUDIT.md") && T.method.gaps.every(g => meth.includes(esc(g))), "the method page names the audit and the gaps");
const G = JSON.parse(read("data/core/GLOSSARY.json")).find(g => g.id === "parametric");
ok(G && !/automatically|no claim form/i.test(G.text) && /not a medical safety limit/.test(G.text), "the glossary no longer promises automatic payment or no paperwork");
ok(!/pays out automatically/.test(read("tools/economy-plain.js")), "the heat economy's insurance entry no longer promises automatic payment");
ok(read("llms-full.txt").includes("## " + T.title), "llms-full.txt carries the heat insurance section");
// the shared functions (heat-insurance/insurance-core.js), on fixtures: the same logic the tools page and the MCP contracts use
const C = require("../heat-insurance/insurance-core.js");
const ser = (vals) => vals.map((v, i) => ({ date: `2001-04-${String(i + 1).padStart(2, "0")}`, value: v }));
const base2 = { threshold: 40, comparison: ">=", min_days: 2, payout_per_event: 100, missing: "break", currency: "X", units: "C" };
ok(C.simulatePayouts(ser([40, 40]), base2).events.length === 1 && C.simulatePayouts(ser([40, 40]), Object.assign({}, base2, { comparison: ">" })).events.length === 0, "fixture: '>=' counts a day at the trigger, '>' does not");
ok(C.simulatePayouts(ser([41, 39, 41]), base2).events.length === 0, "fixture: days must be consecutive; a single hot day pays nothing");
ok(C.simulatePayouts(ser([41, 41, 39, 41, 41]), base2).events.length === 2, "fixture: a cooler day resets, and a new run is a new event");
ok(C.simulatePayouts(ser([41, null, 41]), base2).events.length === 0 && C.simulatePayouts(ser([41, null, 41]), Object.assign({}, base2, { missing: "skip" })).events.length === 1, "fixture: a missing day breaks a run, or is skipped, as chosen");
const cap = C.simulatePayouts(ser([41, 41, 41, 39, 41, 41]), Object.assign({}, base2, { payout_per_extra_day: 50, aggregate_cap: 200 }));
ok(cap.events[0].payout === 150 && cap.events[1].payout === 50 && cap.total === 200 && /cap/.test(cap.events[1].limited_by), "fixture: extra days add to an event, and the season limit applies in date order");
ok(C.simulatePayouts(ser([41, 41, 39, 41, 41]), Object.assign({}, base2, { max_events: 1 })).events[1].payout === 0, "fixture: events beyond the maximum pay nothing");
ok(C.simulatePayouts(ser([41, 41]), Object.assign({}, base2, { payout_per_event: 100 / 3, rounding: 2 })).total === 33.33, "fixture: rounding happens once, at the end");
ok(!C.simulatePayouts([], base2).ok && !C.simulatePayouts(ser([41]), { threshold: "x" }).ok, "fixture: no series or bad parameters return an error, not a result");
ok(C.simulatePayouts(ser([41, 41]), base2).limitations.some(l => /not a quote/.test(l)), "fixture: every simulation states it is illustrative, not a quote or a forecast");
const br = C.basisRisk(ser([41, 41, 30, 30]), [{ date: "2001-04-01", loss: 10 }, { date: "2001-04-03", loss: 20 }], base2);
ok(br.loss_days_without_payout === 1 && br.loss_outside_payout_windows === 20 && br.payout_days_without_loss === 1, "fixture: basis risk counts unpaid loss days and paying days without loss");
const gaps = C.assessDesignGaps({ beneficiaries: "x", loss: "health costs", dataset: "ERA5 reanalysis", geography: "India" }).checks, st = k => gaps.find(g => g.field === k).status;
ok(st("beneficiaries") === "documented" && st("timing") === "missing" && st("loss") === "needs professional review" && st("dataset") === "needs professional review" && st("jurisdiction") === "needs professional review", "fixture: design gaps read documented, missing or needs professional review, never a score");
const cb = C.buildConceptBrief({ beneficiaries: "x" });
ok(cb.term_sheet.threshold.startsWith("[to be decided") && cb.term_sheet.insured_population === "x" && !JSON.stringify(cb).match(/premium of|\bprice:/i), "fixture: a concept brief leaves unsupported terms blank and gives no premium");
ok(C.getProduct(P, "sewa_2024").ok && !C.compare(P, [P[0].id]).ok && C.compare(P, [P[0].id, P[1].id]).rows.length, "fixture: products are found by alias, and comparing needs two");
const how = read("paying-when-heat-strikes/insurance/how-it-works/index.html"), tl = read("paying-when-heat-strikes/insurance/tools/index.html");
ok(["compare", "roles", "terms", "basis-risk", "data", "pricing", "funders", "equity", "outcomes"].every(id => how.includes(`id="${id}"`)), "How it works covers comparison, roles, terms, basis risk, data, pricing, funders, equity and outcomes");
ok(["trigger", "basis", "financing", "compare", "concept"].every(id => tl.includes(`data-tool="${id}"`)) && tl.includes(esc(T.tools.synthetic)) && tl.includes(esc(T.tools.concept)) && /insurance-core\.js\?v=\d+/.test(tl), "the tools page has five tools, labels its data synthetic and its brief not a quote, and loads the shared functions");
const ev = read("paying-when-heat-strikes/insurance/evidence/index.html");
ok(["organisations", "regulation", "datasets", "evaluations"].every(id => ev.includes(`id="${id}"`)) && m.organisations.every(o => ev.includes(`id="${o.id}"`)), "the evidence page lists every content-checked organisation, rule, dataset and evaluation");
ok(H.validate(m.held).length === 0, "records waiting for the source check would also validate");
ok(P.filter(p => p.earlier_version).every(p => P.some(b => b.id === p.earlier_version && (b.later_versions || []).includes(p.id))), "a later product version and its earlier version link to each other");
const contracts = read("docs/mcp/heat-insurance-tools.md"), served = read("workers/api/src/mcp.ts");
const named = [...new Set([...contracts.matchAll(/^#+ (?:\d+\. )?`?([a-z]+_[a-z_]+)`?$/gm)].map((m) => m[1]))];
ok(contracts.includes("it does not serve the tools below"), "the MCP contracts say these tools are not served");
ok(named.length > 0 && named.every((n) => !served.includes('"' + n + '"')), "and the MCP server registers none of them (" + named.length + " named)");

console.log(fails ? `heat insurance check: ${fails} failing` : `heat insurance check passed: ${P.length} product versions, ${m.held.length} held back`);
process.exit(fails ? 1 : 0);
