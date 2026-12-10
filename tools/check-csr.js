#!/usr/bin/env node
// Common Shade: /understand/csr/ ("Company giving and heat", tools/build-csr.js from tools/csr-text.js and
// tools/csr-words.js). Checks that a line shows only when verify-sources.yml found every term it rests on (batch
// 2026-12-csr-heat), that every source is staged and linked only once checked, that all seven covered countries are on
// the page in alphabetical order, that the page opens with its not-advice note and labels Common Shade's readings, that
// the tool's rules (understand/csr/csr-core.js) pick lines, questions and checklist items as documented and write a
// concept note and a checklist, that the menu, share text, learning agenda and llms-full.txt carry it, and the voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const T = require("./csr-text.js"), W = require("./csr-words.js"), G = require("./source-gate.js"), B = require("./build-csr.js");
const CORE = require("../understand/csr/csr-core.js"), { documents } = require("./build-esg-workplace.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js", STAGE = "node research/2026-12/csr-heat/stage.js";

// the gate on fixtures
ok(!T.ok(T.C("", ["a term no source holds 0xC0FFEE"], "csr-in-sched7")), "a line whose term was not found is held back", "keep ok() in tools/csr-text.js going through G.found");
ok(!T.ok(T.C("", ["CSR"], "no-such-source")), "a line citing a source that is not staged is held back");
ok(!T.ok(T.C("", [], "csr-in-sched7")), "a line that names no term is held back");
{ const old = T.C("old", ["disaster management"], "csr-in-sched7", { key: "k" }), yes = T.C("new", ["disaster management"], "csr-in-sched7", { over: "k" }), no = T.C("new", ["0xC0FFEE"], "csr-in-sched7", { over: "k" });
  ok(T.gate([old, yes]).shown.map(c => c.text).join() === "new" && T.gate([old, no]).shown.map(c => c.text).join() === "old", "a replacing line takes the place of the earlier one once confirmed, and not before"); }

// staging
const staged = JSON.parse(read("data/inbox/2026-12-csr-heat/sources.json")), byId = new Map(staged.map(s => [s.id, s]));
const lost = [...new Set(T.ALL().flatMap(c => c.src))].filter(s => !byId.has(s) && !G.get(s));
ok(!lost.length, `every cited source is staged${lost.length ? `; missing: ${lost.join(", ")}` : ""}`, STAGE);
const unstaged = T.ALL().filter(c => c.src.every(s => { const g = byId.get(s) || G.get(s); return !g || !c.terms.every(t => (g.expect || []).includes(t)); }));
ok(!unstaged.length, `every line's terms are staged with its source${unstaged.length ? `; not: ${unstaged[0].text.slice(0, 50)}` : ""}`, STAGE);

// the countries: the seven covered, alphabetical by name, each with lines and tags the tool understands
const codes = Object.keys(T.COUNTRIES), names = codes.map(c => T.COUNTRIES[c].name);
ok(names.join() === "Bangladesh,India,Indonesia,Nepal,Philippines,Sri Lanka,Thailand", "the seven covered countries, in alphabetical order", "keep COUNTRIES in tools/csr-text.js alphabetical by name");
const A = W.ACTION.map(x => x[0]), I = W.IMPL.map(x => x[0]);
const badTag = T.ALL().filter(c => !c.a.every(t => t === "all" || A.includes(t)) || !c.i.every(t => t === "all" || I.includes(t)));
ok(!badTag.length, `every line's tags name a protection or an implementer the tool offers${badTag.length ? `; not: ${badTag[0].text.slice(0, 50)}` : ""}`);
for (const code of codes) { const c = T.COUNTRIES[code], sh = T.gate(c.lines).shown.length;
  ok(c.lines.length >= 3 && c.kind && c.fit && c.fit.all && c.reading && (c.questions || []).length && (c.checklist || []).length, `${c.name}: lines, a kind, a reading, questions and a checklist item (${sh} of ${c.lines.length} lines shown)`); }

// the page
const txtOf = H => H.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const H = read(`${T.PAGE.slug}/index.html`), txt = txtOf(H), all = T.ALL(), on = new Set(T.gate(all).shown);
const wrong = all.filter(c => on.has(c) !== txt.includes(c.text));
ok(!wrong.length, `/${T.PAGE.slug}/ shows exactly the lines whose terms were found (${on.size} of ${all.length})${wrong.length ? `; wrong: ${wrong[0].text.slice(0, 50)}` : ""}`, BUILD);
const D = documents(all), badLink = D.filter(d => (d.status === "checked") !== H.includes(`href="${d.url.replace(/&/g, "&amp;")}"`));
ok(!badLink.length, `a source is linked once it was checked, and not before${badLink.length ? `; ${badLink[0].sid}` : ""}`, BUILD);
ok(txt.indexOf(W.NOT_ADVICE.slice(0, 60)) > -1 && txt.indexOf(W.NOT_ADVICE.slice(0, 60)) < txt.indexOf(W.TOOL.h), "the page opens with its not-advice note, before the tool");
ok(codes.every(c => H.includes(`id="c-${c}"`)), "each country has its own anchor (#c-<code>)");
ok((H.match(/Common Shade's reading, not the sources'/g) || []).length >= 2, "Common Shade's readings are labelled");
ok(H.includes("window.CSRDATA=") && H.includes("csr-core.js") && H.includes("csr.js") && H.includes("data-csr-nojs"), "the tool's data and scripts are on the page, with a no-script note");
ok(fs.existsSync(path.join(ROOT, T.PAGE.slug, "csr.css")), "the page's stylesheet is written");

// the tool's rules
const DATA = B.data(D);
ok(CORE.clean({ c: "xx", a: "water", i: "ngo" }, DATA).c === "" && !CORE.pick(DATA, { c: "in" }).ok, "an unknown or incomplete choice gives no result");
{ const r = CORE.pick(DATA, { c: "in", a: "water", i: "ngo" });
  ok(r.ok && r.country === "India" && r.rules.length > 0 && r.rules.every(l => (l.a.includes("all") || l.a.includes("water")) && (l.i.includes("all") || l.i.includes("ngo"))), "the tool picks only the shown lines tagged for the protection and the implementer");
  ok(r.asks.length === W.QUESTIONS.all.length + W.QUESTIONS.by_action.water.length + W.QUESTIONS.by_impl.ngo.length + T.COUNTRIES.in.questions.length, "questions: the general ones, the protection's, the implementer's and the country's");
  ok(r.checks.length === W.CHECKLIST.all.length + (W.CHECKLIST.by_impl.ngo || []).length + T.COUNTRIES.in.checklist.length, "checklist: the general items, the implementer's and the country's");
  const n = CORE.note(DATA, r, true), k = CORE.checklist(DATA, r, true);
  ok(n.startsWith("# ") && n.includes(W.NOT_ADVICE) && n.includes(W.NOTE.reading) && r.rules.every(l => n.includes(l.text)), "the concept note carries the not-advice note, the picked lines and the labelled reading");
  ok(k.includes("- [ ] ") && k.includes(W.NOT_ADVICE), "the checklist is a list of boxes under the not-advice note"); }
// Phase 2 of briefs/csr-100x-prompt.md: the workbook. Arithmetic on the reader's own figures only: nothing filled in,
// nothing converted, a bad figure refused rather than guessed, and the years with no payer named said so.
{ const P = CORE.plan;
  const e = P({}, DATA);
  ok(e.total == null && e.csr == null && e.gaps.join() === "1,2,3" && e.after === "", "an empty plan has no figures filled in and names every year as without a payer");
  const a = P({ cap: "1000", run: "200", cur: "INR", capBy: "csr", y1: "csr", y2: "city", y3: "none", after: "city" }, DATA);
  ok(a.total === 1600 && a.csr === 1200 && a.gaps.join() === "3" && a.after === "city", "a plan adds capital to three years' running cost, counts only what CSR money is set to pay, and names the year with no payer");
  ok(P({ cap: "1,000", run: "200" }, DATA).bad && P({ cap: "1,000", run: "200" }, DATA).total == null && P({ cap: "-5", run: "1" }, DATA).bad, "a figure with commas, signs or letters is refused, not guessed");
  ok(P({ cap: "0.1", run: "0.2" }, DATA).total === 0.7, "decimals are kept, rounded to two places");
  ok(CORE.cleanPlan({ capBy: "bank", y1: "<b>" }, DATA).capBy === "" && CORE.cleanPlan({ y1: "<b>" }, DATA).y1 === "", "a payer the tool does not offer is dropped");
  const t = CORE.planText(DATA, a, true);
  ok(t.includes("1600 INR") && t.includes(CORE.fill(W.PLAN.gap, { years: "year 3" })) && t.includes("1200 INR of that 1600 INR") && !/[$€£₹]|convert/i.test(t.replace(W.PLAN.lede, "")), "the plan's text keeps the reader's own currency, unconverted");
  const r = CORE.pick(DATA, { c: "in", a: "cooling", i: "city" }), x = CORE.pots(DATA, r);
  ok(x.reading.length === W.POTS.by_action.cooling.length && x.lines.every(l => l.i.includes("public") || l.i.includes("city")), "which pot pays: the labelled reading for the protection and only the lines that speak about a public body or a city");
  ok(CORE.implLines(DATA, r).every(l => l.i.includes("city")), "the implementer's lines are those tagged with it");
  ok(W.ACTION.every(([k]) => (W.POTS.by_action[k] || []).length), "every protection has a labelled reading of which pot pays");
  const c = CORE.committee(DATA, r, true);
  ok(c.includes(W.NOT_ADVICE) && W.COMMITTEE.all.every(q => c.includes(q)) && !/\b(score|points|pass|fail)\b/i.test(c), "the committee's questions carry the not-advice note and no score");
  ok(CORE.clean({ r: "judge" }, DATA).r === "seek" && CORE.clean({ r: "read" }, DATA).r === "read", "the role is one of the two offered, preparing by default"); }
ok(!/\b(score|rank(ed|ing)?|best|worst|eligible for)\b/i.test(JSON.stringify(DATA.words)), "the tool's words carry no score, ranking or eligibility verdict");

// Phase 1 of briefs/csr-100x-prompt.md: four common questions per country, answered only from shown lines; otherwise
// "Not found in the sources read", which the page says describes the lines read, not the rules
{ const bad = [], shownAll = new Set(T.gate(all).shown);
  for (const code of codes) { const ans = T.answers(code), c = T.COUNTRIES[code];
    const keys = Object.values(c.common || {}).flat(), known = new Set(c.lines.map(l => l.key).filter(Boolean));
    if (ans.length !== W.COMMON.length) bad.push(`${c.name}: ${ans.length} answers`);
    keys.filter(k => !known.has(k)).forEach(k => bad.push(`${c.name}: common names a line key that does not exist (${k})`));
    ans.forEach(a => a.lines.forEach(l => { if (!shownAll.has(l)) bad.push(`${c.name}: ${a.id} answered by a held line`); }));
    const box = (H.match(new RegExp(`id="c-${code}"[\\s\\S]*?</details>`)) || [""])[0];
    ans.forEach(a => { if (!box.includes(a.q.replace(/'/g, "'")) || (a.lines.length ? !a.lines.every(l => txtOf(box).includes(l.text)) : !box.includes(W.COMMON_W.none))) bad.push(`${c.name}: ${a.id} not shown as answered`); }); }
  ok(!bad.length, `each country answers the four common questions from checked lines, or says "${W.COMMON_W.none}"${bad.length ? `; ${bad.slice(0, 3).join("; ")}` : ""}`, BUILD);
  ok(txt.includes(W.COMMON_W.note) && read("llms-full.txt").includes(W.COMMON_W.note), "the page and llms-full.txt say that \"not found\" describes the lines read, not the rules", BUILD);
  const r = CORE.pick(DATA, { c: "bd", a: "water", i: "ngo" }), n = CORE.note(DATA, r, true);
  ok(n.includes(W.COMMON_W.h) && n.includes(W.COMMON_W.none), "the concept note carries the country's four common questions, with the not-found words where no line answers");
  ok(fs.existsSync(path.join(ROOT, "research/2026-12/csr-100x/outcome.json")), "every staged primary text has a recorded outcome", "node research/2026-12/csr-100x/outcome.js"); }

// wiring
const nav = read("data/site/nav.json"), share = read("data/site/share.json");
ok(nav.includes('"/understand/csr/"') && share.includes('"/understand/csr/"'), "in the Understand menu (tier 2) and with its own share message");
const Q = JSON.parse(read("data/site/learning.json")).questions.find(q => q.id === T.QUESTION);
ok(!!Q, `its open question (${T.QUESTION}) is on the learning agenda`);
const full = read("llms-full.txt"), md = T.md();
ok(full.includes(md.split("\n").slice(0, 4).join("\n")) && T.gate(all).shown.every(c => full.includes(c.text)), "llms-full.txt carries the same words", BUILD);
ok(read("llms.txt").includes("/understand/csr/"), "listed in llms.txt");

// Phases 3 and 4 of briefs/csr-100x-prompt.md: "Company giving rules here" on country and city pages, the page's
// "In short", printed sheet and feed (tools/build-page-follow.js), and Signals records under the topic "csr"
{ const regions = require("./open-data/regions.json").countries, cities = JSON.parse(read("data/core/LIVE_CITIES.json"));
  const names = Object.fromEntries(Object.entries(T.COUNTRIES).map(([k, c]) => [c.name, k]));
  const block = f => { const h = fs.existsSync(path.join(ROOT, f)) ? read(f) : ""; return (h.match(/<!--csr-ctx-->([\s\S]*?)<!--\/csr-ctx-->/) || [])[1] || ""; };
  const bad = [];
  for (const r of regions) { const code = names[r.name]; if (!code) continue; const b = block(`countries/${r.slug}/index.html`);
    const sh = T.gate(T.COUNTRIES[code].lines).shown.slice(0, 2);
    if (!b || !sh.every(l => b.includes(l.text.replace(/&/g, "&amp;").replace(/'/g, "'"))) || !b.includes(`?c=${code}#${W.TOOL.id}`) || !b.includes(W.PLACE.note)) bad.push(r.name); }
  ok(!bad.length, `each covered country's page carries its company giving rules, two checked lines, the tool link and the not-advice note${bad.length ? ` (missing: ${bad.join(", ")})` : ""}`, BUILD);
  const cb = cities.filter(c => names[c.country]).filter(c => { const b = block(`cities/${c.id}/index.html`); return !b || !b.includes(W.PLACE.city(c.name, c.country).replace(/'/g, "'")); }).map(c => c.name);
  ok(!cb.length, `each city in a covered country carries its country's block, saying the rules are national${cb.length ? ` (missing: ${cb.join(", ")})` : ""}`, BUILD);
  ok(cities.filter(c => !names[c.country]).every(c => !block(`cities/${c.id}/index.html`)), "cities outside the seven countries carry no block"); }
{ const PF = require("./page-follow-text.js"), p = PF.PAGES.find(x => x.slug === T.PAGE.slug);
  ok(!!p && p.place === false && p.topics.includes("csr"), "the page is in the page-follow list (In short, sheet, feed), with Moving now under csr, and stays out of \"Read on the newest pages\"");
  ok(H.includes("<!--pfs-->") && H.includes(PF.SHORT[T.PAGE.slug]) && fs.existsSync(path.join(ROOT, "print", "csr", "index.html")) && fs.existsSync(path.join(ROOT, T.PAGE.slug, "feed.xml")), "In short at the opening, a printed sheet at /print/csr/ and a feed", BUILD);
  const sig = JSON.parse(read("data/site/signals.json")).signals.filter(s => (s.topics || []).includes("csr"));
  ok(sig.length > 0 && sig.every(s => s.relevance && s.read && s.read.startsWith(`/${T.PAGE.slug}/`)), `Signals records under "csr" (${sig.length}) state their heat relevance and link the page`, "node research/2026-12/csr-100x/signals.js");
  ok(fs.existsSync(path.join(ROOT, "research/2026-12/csr-100x/BASELINE.md")), "the baseline is written", "node research/2026-12/csr-100x/baseline.js"); }

// Phase 4: open data, API and MCP, country sheets, translation drafts kept off the site, the evidence scan
{ const J = JSON.parse(read("data/static/csr-rules.json")), raw = read("data/static/csr-rules.json");
  ok(raw.length < 100000, `csr-rules.json is under 100 KB (${raw.length} bytes)`, BUILD);
  const names = J.countries.map(c => c.name);
  ok(names.join() === [...names].sort((a, b) => a.localeCompare(b)).join() && names.length === Object.keys(T.COUNTRIES).length, "open data lists every covered country, alphabetically");
  ok(J.countries.every(c => { const sh = T.gate(T.COUNTRIES[c.code].lines).shown; return c.lines.length === sh.length && c.lines.every((l, i) => l.line === sh[i].text && l.source && l.source.check === "checked"); }), "open data holds only shown lines, each with its checked source", BUILD);
  ok(J.countries.every(c => c.common.length === W.COMMON.length && c.common.every(q => (q.answer === "found") === (q.lines.length > 0) && ["found", "not found in the sources read"].includes(q.answer))), "open data keeps \"found\" and \"not found in the sources read\" apart, never a no");
  ok(!/"(score|rank|eligib\w*|spend\w*_amount)"\s*:/i.test(raw) && J.not_advice === W.NOT_ADVICE, "open data has no score, rank or eligibility field, and carries the not-advice note");
  const bundle = path.join(ROOT, "workers/api/src/data/bundle.json");
  ok(read("workers/api/src/index.ts").includes('case "csr-rules"') && read("workers/api/src/mcp.ts").includes('"get_csr_rules"') && read("workers/api/src/openapi.ts").includes('"/v1/csr-rules/{id}"') && require("./for-ai-text.js").API_TOOLS.some(t => t[0] === "get_csr_rules"), "the partner API serves /v1/csr-rules and the MCP tool get_csr_rules, listed on /for-ai/");
  ok(!fs.existsSync(bundle) || !!JSON.parse(fs.readFileSync(bundle, "utf8")).csr_rules, "the API bundle carries the CSR rules", "node tools/build-api-bundle.js");
  const missing = Object.entries(T.COUNTRIES).filter(([code, c]) => { const f = path.join(ROOT, "print", `csr-${code}`, "index.html"); if (!fs.existsSync(f)) return true; const h = fs.readFileSync(f, "utf8"), e = x => x.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    return !h.includes(e(W.COMMON_W.h)) || !h.includes(e(W.NOT_ADVICE)) || !T.answers(code).every(a => h.includes(e(a.q))) || !H.includes(`/print/csr-${code}/`); }).map(([, c]) => c.name);
  ok(!missing.length, `each country has a two-page sheet with its common questions and the not-advice note, linked from its box${missing.length ? ` (missing: ${missing.join(", ")})` : ""}`, BUILD);
  const dr = JSON.parse(read("research/2026-12/csr-100x/translations/drafts.json")), pub = H + read("llms-full.txt") + read("print/csr/index.html");
  ok(/^\s*- research\/2026-12\/csr-100x\/translations$/m.test(read("_config.yml")) && Object.values(dr.drafts).every(d => !pub.includes(d.short) && !pub.includes(d.none)), "the translation drafts stay off the site until a speaker reviews them");
  const scan = JSON.parse(read("research/2026-12/csr-100x/scan/search-log.json"));
  ok(scan.searches.length > 0 && scan.searches.every(x => x.ok) && fs.existsSync(path.join(ROOT, "research/2026-12/csr-100x/scan/screen.json")), "the evidence scan is logged and screened", "NODE_USE_ENV_PROXY=1 node research/2026-12/csr-100x/scan/search.js"); }

// voice: no should/must or em dashes in Common Shade's own words; no named person
const own = JSON.stringify([W, W.PLACE.city("X", "Y"), T.PAGE, Object.values(T.COUNTRIES).map(c => [c.kind, c.fit, c.reading, c.questions, c.checklist])]);
ok(!/\b(should|must)\b/i.test(own) && !/—/.test(own + JSON.stringify(T.ALL().map(c => c.text))), "voice: no should or must in Common Shade's own words, no em dashes");

console.log(fails ? `\n${fails} check(s) failed` : "\nCSR page: all checks passed");
process.exit(fails ? 1 : 0);
