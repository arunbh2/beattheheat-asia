#!/usr/bin/env node
// Common Shade: /understand/corporate-esg/ and /act/workplace-heat-law/ (tools/build-esg-workplace.js from
// tools/esg-workplace-text.js). Checks that a line shows only when verify-sources.yml found every term it rests on (batch
// 2026-12-esg-workplace), that every source is staged here or kept under its earlier id and linked only once checked,
// that each page opens with its note (not investment advice; not legal advice, consult qualified local counsel), that
// explainers, readings and proposals are labelled, that the two pages link each other and are woven into Practical
// actions, the Solutions library and their hubs, that llms-full.txt carries the same words, that the Signals record
// stands only on its checked date, and the voice (no named people, no ranking words, no wrongdoing words, no advice).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const T = require("./esg-workplace-text.js"), G = require("./source-gate.js"), B = require("./build-esg-workplace.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js", STAGE = "node research/2026-12/esg-workplace/stage.js";

// the gate on fixtures
ok(!T.ok(T.C("", ["a term no source holds 0xC0FFEE"], "ew-ilo-2024")), "a line whose term was not found is held back", "keep ok() in tools/esg-workplace-text.js going through G.found");
ok(!T.ok(T.C("", ["heat"], "no-such-source")), "a line citing a source that is not staged is held back");
ok(!T.ok(T.C("", [], "ew-ilo-2024")), "a line that names no term is held back");
{ // a line read from the primary text replaces the summary's line only once its own terms are confirmed
  const old = T.C("old", ["74.7 per cent"], "ew-ilo-2024", { key: "k" }), yes = T.C("new", ["74.7 per cent"], "ew-ilo-2024", { over: "k" }), no = T.C("new", ["0xC0FFEE"], "ew-ilo-2024", { over: "k" });
  ok(T.gate([old, yes]).shown.map(c => c.text).join() === "new" && T.gate([old, no]).shown.map(c => c.text).join() === "old", "a primary-text line replaces the summary's line once confirmed, and not before", "keep over/key in gate() in tools/esg-workplace-text.js");
  const keys = T.ALL().filter(c => c.key).map(c => c.key), overs = T.ALL().filter(c => c.over).map(c => c.over);
  ok(overs.every(k => keys.includes(k)) && new Set(keys).size === keys.length, "every replacing line names an existing line, and keys are unique");
}

// staging: every line's source and terms
const staged = JSON.parse(read("data/inbox/2026-12-esg-workplace/sources.json")), byId = new Map(staged.map(s => [s.id, s]));
const lost = [...new Set(T.ALL().flatMap(c => c.src))].filter(s => !byId.has(s) && !G.get(s));
ok(!lost.length, `every cited source is staged, or kept under its earlier id${lost.length ? `; missing: ${lost.join(", ")}` : ""}`, STAGE);
const unstaged = T.ALL().filter(c => c.src.every(s => { const g = G.get(s) || byId.get(s); return !g || !c.terms.every(t => (g.expect || []).includes(t)); }));
ok(!unstaged.length, `every line's terms are staged with its source${unstaged.length ? `; not: ${unstaged[0].text.slice(0, 50)}` : ""}`, STAGE);

const txtOf = H => H.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const pages = [[T.ESG, T.ESG_SECTIONS, T.NOT_INVEST, T.ESG_READING, T.ESG_PROPOSALS], [T.LAW, T.LAW_SECTIONS, T.NOT_LEGAL, T.LAW_READING, T.LAW_PROPOSALS]];
for (const [P, secs, note, reading, props] of pages) {
  const H = read(`${P.slug}/index.html`), txt = txtOf(H), all = secs.flatMap(s => s.list);
  const on = new Set(T.gate(all).shown), wrong = all.filter(c => on.has(c) !== txt.includes(c.text.slice(0, 70)));
  ok(!wrong.length, `/${P.slug}/ shows exactly the lines whose terms were found (${T.gate(all).shown.length} of ${all.length})${wrong.length ? `; wrong: ${wrong[0].text.slice(0, 50)}` : ""}`, BUILD);
  const D = B.documents(all), bad = D.filter(d => (d.status === "checked") !== H.includes(`href="${d.url.replace(/&/g, "&amp;")}"`));
  ok(!bad.length, `/${P.slug}/ links each source exactly when it is checked (${D.filter(d => d.status === "checked").length} of ${D.length})${bad.length ? `; wrong: ${bad[0].sid}` : ""}`, BUILD);
  const head = H.slice(H.indexOf("<h1"), H.indexOf('aria-label="On this page"'));
  ok(txtOf(head).includes(note.slice(0, 80)), `/${P.slug}/ opens with its note, above the contents`, BUILD);
  ok(H.includes("Common Shade's reading, not the sources'") && reading.every(([t]) => txt.includes(t.slice(0, 60))), `/${P.slug}/: the reading is shown whole and labelled`, BUILD);
  ok(/Proposals, not adopted/.test(H) && props.every(t => txt.includes(t.slice(0, 50))), `/${P.slug}/: proposals are shown and labelled as not adopted`, BUILD);
}
ok(txtOf(read(`${T.ESG.slug}/index.html`)).includes("Common Shade's explainer") && T.PRIMER.every(([, t]) => txtOf(read(`${T.ESG.slug}/index.html`)).includes(t.slice(0, 60))), "the ESG primer is shown whole and labelled as Common Shade's explainer", BUILD);
ok(/consult qualified local counsel/i.test(T.NOT_LEGAL) && /not legal advice/i.test(T.NOT_LEGAL) && /investment/i.test(T.NOT_LEGAL), "the legal note says not legal advice, not investment advice, and to consult qualified local counsel", "keep NOT_LEGAL in tools/esg-workplace-text.js");
ok(/investment/i.test(T.NOT_INVEST) && /rates/.test(T.NOT_INVEST), "the ESG note says nothing is investment advice and nothing rates a company");

// links resolve, and the pages are woven in
const links = [...T.ESG_READING, ...T.LAW_READING].flatMap(([, l]) => l).concat(T.ESG_LINKS, T.LAW_LINKS).map(([u]) => u.split("#")[0]);
const dead = links.filter(u => !fs.existsSync(path.join(ROOT, u.replace(/^\//, ""), "index.html")));
ok(!dead.length, `every Common Shade link resolves${dead.length ? `; not: ${dead.join(", ")}` : ""}`, "point the link at a published page");
ok(read(`${T.ESG.slug}/index.html`).includes(`href="/${T.LAW.slug}/"`) && read(`${T.LAW.slug}/index.html`).includes(`href="/${T.ESG.slug}/"`), "the two pages link each other", BUILD);
ok(read(`${T.LAW.slug}/index.html`).includes('href="/heat-and-security/"') && read(`${T.ESG.slug}/index.html`).includes('href="/heat-and-security/"'), "both pages link Heat and security", BUILD);
ok(/<!--wl:practical--><p[^>]*>[^<]*<a href="\/act\/workplace-heat-law\/">/.test(read("practical/index.html")) && read("practical/index.html").includes(`href="/${T.LAW.slug}/"`), "Practical actions points to the workplace heat law guide", BUILD);
ok(read("solutions/index.html").includes(`href="/${T.LAW.slug}/"`), "the Solutions library points to the workplace heat law guide", BUILD);
const nav = JSON.parse(read("data/site/nav.json")), grp = h => nav.groups.find(g => g.hub === h);
ok(grp("/understand/").items.some(i => i[0] === `/${T.ESG.slug}/` && i[3] === 2), "the ESG page is tier 2 in Understand (data/site/nav.json)", "add it to the Understand group's items with tier 2");
ok(grp("/act/").items.some(i => i[0] === `/${T.LAW.slug}/` && i[3] === 2), "the workplace guide is tier 2 in Act (data/site/nav.json)", "add it to the Act group's items with tier 2");
ok(read("understand/index.html").includes(`href="/${T.ESG.slug}/"`) && read("act/index.html").includes(`href="/${T.LAW.slug}/"`), "each hub page lists its page", BUILD);

// "What applies to my workplace" (act/workplace-heat-law/applies-core.js): every law line carries a fit, the page passes in
// only the checked lines, one country at a time, no score, and gaps describe the lines
{
  const K = require("../act/workplace-heat-law/applies-core.js"), A = T.APPLIES, codes = Object.keys(A.countries);
  const law = T.gate(T.ALL_LAW()).shown, badFit = law.filter(c => !c.fit || !(c.fit.at === "all" || codes.includes(c.fit.at)) || !["any", "outdoor", "indoor"].includes(c.fit.where) || !c.fit.who.every(w => ["any", "employee", "platform", "informal"].includes(w)));
  ok(!badFit.length, `every checked law line carries a fit with a known country, place and arrangement${badFit.length ? `; not: ${badFit[0].text.slice(0, 50)}` : ""}`, "add fit: F(at, where, who, names) to the line in tools/esg-workplace-text.js");
  const L = (at, where, who, names = []) => ({ text: `${at}-${where}-${who}`, at, where, who: [].concat(who), names });
  const fx = [L("aa", "any", "employee", ["measure"]), L("aa", "indoor", "employee"), L("aa", "any", "platform"), L("bb", "outdoor", "employee", ["pay"]), L("all", "any", "any", ["measure"]), L("all", "any", "any", ["context"]), L("all", "any", "platform")];
  const r1 = K.match(fx, { c: "aa", where: "outdoor", who: "contract" });
  ok(r1.ok && r1.hit.map(l => l.text).join() === "aa-any-employee" && r1.other.length === 2 && r1.gaps.includes("contract") && r1.gaps.includes("outdoor") && r1.gaps.includes("pay") && !r1.gaps.includes("measure"),
    "a contract worker outdoors reads the employees' lines, with the contract, outdoor and pay gaps, and the rest listed as other lines", "keep match() in act/workplace-heat-law/applies-core.js");
  ok(!r1.hit.concat(r1.other).some(l => l.at === "bb") && !r1.across.some(l => l.names.includes("context")), "one country at a time, and a figure that is not a rule stays out");
  const r2 = K.match(fx, { c: "aa", where: "indoor", who: "platform" });
  ok(r2.hit.map(l => l.text).join() === "aa-any-platform" && !r2.gaps.includes("platform") && r2.across.some(l => l.text === "all-any-platform"), "a platform worker sees the lines that name platform workers, with no platform gap");
  ok(!K.match(fx, { c: "aa", where: "", who: "employee" }).ok && K.clean({ c: "zz", where: "moon", who: "x" }, ["aa"]).c === "", "an incomplete or unknown choice shows nothing and is cleaned");
  const H = read(`${T.LAW.slug}/index.html`), m = H.match(/window\.WLAW=(\{[\s\S]*?\});<\/script>/), data = m ? JSON.parse(m[1]) : null;
  ok(data && data.lines.length === law.length && data.lines.every(l => law.some(c => c.text === l.text)) && data.note === T.NOT_LEGAL, `the page passes in exactly the checked lines (${law.length}) and the not-legal-advice note`, BUILD);
  ok(data && data.lines.every(l => !l.src || l.src.url) && Object.keys(data.words.countries).every(k => law.some(c => c.fit.at === k)), "the tool offers only countries with a checked line, and links a source only once it passed", BUILD);
  ok(H.indexOf(`id="${A.id}"`) > 0 && H.indexOf(`id="${A.id}"`) < H.indexOf('id="kinds"') && H.includes("data-wl-nojs") && H.includes("applies-core.js") && H.includes("applies.js"), "the law page carries the tool first, with its scripts and a no-JavaScript note", BUILD);
  const gl = Object.values(A.gaps).flatMap(([, l]) => l).map(([u]) => u).filter(u => !fs.existsSync(path.join(ROOT, u.replace(/^\//, ""), "index.html")));
  ok(!gl.length && /not the country's law/.test(A.gapLabel) && Object.values(A.gaps).every(([t]) => /\b(no line|none of the matching lines|whether)\b/i.test(t)), `the gaps link published pages and describe the lines, not the law${gl.length ? `; dead: ${gl.join(", ")}` : ""}`);
  const words = JSON.stringify(A);
  ok(!/\b(score|scored|rating|rated|rank|ranked|grade|compliant|non-compliant)\b/i.test(words), "the tool's words give no score, rating or verdict", "reword APPLIES in tools/esg-workplace-text.js");
  ok(read("llms-full.txt").includes(T.APPLIES_MD), "llms-full.txt describes the tool in the same words", BUILD);
}

// "Questions to ask about heat" (understand/corporate-esg/questions-core.js): each question rests on a checked line, buyers
// and investors come first, a rule's questions show only for that rule, and the page passes in exactly the questions whose
// line passed
{
  const K = require("../understand/corporate-esg/questions-core.js"), Q = T.ASK, esg = T.gate(T.ALL_ESG()).shown;
  const keys = new Set(T.ALL_ESG().flatMap(c => [c.key, c.over]).filter(Boolean)), roles = Q.role.map(r => r[0]), rules = Q.rule.map(r => r[0]);
  const orphan = Q.list.filter(([role, rule, k]) => !keys.has(k) || !roles.includes(role) || (rule && !rules.includes(rule)));
  ok(!orphan.length, `every question names a line on the ESG page, a known role and a known rule${orphan.length ? `; not: ${orphan[0][3].slice(0, 50)}` : ""}`, "use a key from tools/esg-workplace-text.js in ASK.list");
  ok(roles[0] === "buyer" && roles[1] === "investor" && roles.every(r => Q.list.some(q => q[0] === r)), "buyers and investors come first, and every role has questions (the owner's choice, 7 December 2026)");
  const fx = [{ role: "buyer", rule: null, text: "a" }, { role: "buyer", rule: "eu", text: "b" }, { role: "investor", rule: null, text: "c" }];
  const p1 = K.pick(fx, { role: "buyer", rule: "unknown" }), p2 = K.pick(fx, { role: "buyer", rule: "eu" });
  ok(p1.list.map(x => x.text).join() === "a" && p1.other === 1 && p2.list.map(x => x.text).join() === "a,b" && !K.pick(fx, { role: "" }).ok, "a rule's questions show only when that rule is chosen; no role shows nothing", "keep pick() in understand/corporate-esg/questions-core.js");
  ok(K.clean({ role: "x", rule: "y" }, roles, rules).rule === "unknown" && K.clean({ role: "x" }, roles, rules).role === "", "an unknown choice is cleaned");
  ok(/Why ask this: B/.test(K.plain([{ text: "Q", basis: { text: "B", src: null } }], "H", "Why ask this")), "the copied text keeps the line each question rests on");
  const H = read(`${T.ESG.slug}/index.html`), m = H.match(/window\.ASKDATA=(\{[\s\S]*?\});<\/script>/), data = m ? JSON.parse(m[1]) : null;
  const want = Q.list.filter(([, , k]) => esg.some(c => c.key === k || c.over === k));
  ok(data && data.list.length === want.length && data.list.every(q => esg.some(c => c.text === q.basis.text)) && data.note === T.NOT_INVEST, `the page passes in exactly the questions whose line passed (${want.length} of ${Q.list.length}), each with that line, and the not-investment-advice note`, BUILD);
  ok(H.indexOf(`id="${Q.id}"`) > 0 && H.indexOf(`id="${Q.id}"`) < H.indexOf('id="plain-english"') && H.includes("data-ask-nojs") && H.includes("questions-core.js"), "the ESG page carries the tool first, with its scripts and a no-JavaScript note", BUILD);
  ok(!/\b(score|scored|rank|ranked|grade|compliant)\b/i.test(JSON.stringify(Q)) && !/\b(apple|nike|h&m|zara|gap inc|primark|walmart|adidas)\b/i.test(JSON.stringify(Q)), "the questions name no company and give no score", "reword ASK in tools/esg-workplace-text.js");
  ok(read("llms-full.txt").includes(T.ASK_MD), "llms-full.txt describes the questions tool in the same words", BUILD);
}

// llms-full.txt carries the same words
const L = read("llms-full.txt"), lw = T.gate(T.ALL()).shown.filter(c => !L.includes(c.text));
ok(L.includes(`## ${T.ESG.title}`) && L.includes(`## ${T.LAW.title}`) && !lw.length && L.includes(T.NOT_LEGAL) && L.includes(T.NOT_INVEST), "llms-full.txt carries both pages' lines and notes word for word", BUILD);

// the Signals record stands only on its checked date
const S = JSON.parse(read("data/site/signals.json")).signals, rec = S.find(r => r.id === "sig-my-heat-stress-employer-liability-2026");
const dated = G.found("ew-my-rajah", ["24 September 2026", "Occupational Safety and Health Act 1994", "heat stress"]);
ok(!!rec === dated, rec ? "the Malaysia Signals record stands on its checked date and terms" : "the Malaysia Signals record waits until its date and terms are found", "node research/2026-12/esg-workplace/signals.js && node tools/signals-sync.js");
ok(!rec || (rec.date === "2026-09-24" && rec.topics.includes("labour") && !/\btop\b|leading/i.test(rec.summary)), "the record is dated 24 September 2026, under Labour and cities, and ranks no firm");

// voice: no em dashes, should or must, ranking or wrongdoing words, no named people
const own = [JSON.stringify(T.APPLIES), T.APPLIES_MD, JSON.stringify(T.ASK), T.ASK_MD, T.ESG.title, T.ESG.lede, T.ESG.desc, T.LAW.title, T.LAW.lede, T.LAW.desc, T.NOT_INVEST, T.NOT_LEGAL, T.HEAT_INDEX, ...T.PRIMER.flat(), ...T.KINDS.flat(),
  ...T.ALL().map(c => c.text), ...T.ESG_READING.map(([t]) => t), ...T.LAW_READING.map(([t]) => t), ...T.ESG_PROPOSALS, ...T.LAW_PROPOSALS, ...T.ESG_LIMITS, ...T.LAW_LIMITS,
  ...T.ESG_SECTIONS.concat(T.LAW_SECTIONS).flatMap(s => [s.h, s.lede])].join(" ");
ok(!/—|\bshould\b|\bmust\b/i.test(own), "no em dashes, should or must in the pages' own words", "reword in tools/esg-workplace-text.js");
ok(!/\b(best|worst|leading|lagging|laggard|top \d+|top (law )?firms?)\b/i.test(own), "no ranking words", "reword in tools/esg-workplace-text.js");
ok(!/greenwash|theatre|negligen|violat|fail(ed|s|ure) to|breach/i.test(own), "no words that suggest wrongdoing", "reword in tools/esg-workplace-text.js");
ok(!/\b(we recommend|you should|buy|sell|invest in)\b/i.test(own), "nothing reads as advice to buy, sell or invest");

console.log(fails ? `\n${fails} failed` : "\ncorporate ESG and workplace heat law: all checks passed");
process.exit(fails ? 1 : 0);
