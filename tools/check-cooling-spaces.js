#!/usr/bin/env node
// Common Shade: /community-cooling-spaces/ (built by tools/build-cooling-spaces.js from tools/cooling-spaces-text.js).
// Checks that a line shows only when verify-sources.yml found every term it rests on (batch 2026-12-cooling-spaces, or
// the earlier batch that checked it), that a source is linked only once checked, that the 24-hour picture draws only
// rows whose line passed, that the principles, ideas, risks and pilots are complete and cross-referenced, the experiment
// designer (community-cooling-spaces/cool-core.js) on fixtures, links, llms-full.txt, the Act menu and the voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const T = require("./cooling-spaces-text.js"), G = require("./source-gate.js"), B = require("./build-cooling-spaces.js");
const K = require("../community-cooling-spaces/cool-core.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js", STAGE = "node research/2026-12/cooling-spaces/stage.js", TXT = "tools/cooling-spaces-text.js";

// the gate on fixtures
ok(!T.ok({ text: "", terms: ["a term no source holds 0xC0FFEE"], src: ["ccs-bkk-hours"] }), "a line whose term was not found is held back", "keep ok() going through G.found");
ok(!T.ok({ text: "", terms: ["between 10.00 and 15.00 hr"], src: ["no-such-source"] }), "a line citing a source that is not staged is held back");
ok(!T.ok({ text: "", terms: [], src: ["ccs-bkk-hours"] }), "a line that names no term is held back");

// staging: every line's terms are staged with its source
const unstaged = T.ALL().filter(c => c.src.every(s => { const g = G.get(s); return !g || !c.terms.every(t => (g.expect || []).includes(t)); }));
ok(!unstaged.length, `every line's terms are staged with its source${unstaged.length ? `; not: ${unstaged[0].text.slice(0, 50)}` : ""}`, STAGE);
ok(T.EARLIER.every(id => G.get(id) && !id.startsWith("ccs-")), "sources checked earlier keep their earlier ids", "cite them by the id they were checked under");

// the page shows exactly the lines that passed, and links a source only once it is checked
const H = read(`${T.PAGE.slug}/index.html`), txt = H.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const wrong = T.ALL().filter(c => T.ok(c) !== txt.includes(c.text.slice(0, 70)));
ok(!wrong.length, `the page shows exactly the lines whose terms were found (${T.gate(T.ALL()).shown.length} of ${T.ALL().length})${wrong.length ? `; wrong: ${wrong[0].text.slice(0, 50)}` : ""}`, BUILD);
const S = B.sources(), badLink = S.filter(s => s.ok !== H.includes(`href="${String(s.url).replace(/&/g, "&amp;")}"`));
ok(!badLink.length, `each source is linked exactly when it is checked (${S.filter(s => s.ok).length} of ${S.length})${badLink.length ? `; wrong: ${badLink[0].id}` : ""}`, BUILD);
const rows = (H.match(/class="ccs-row"/g) || []).length;
ok(rows === T.HOURS.filter(h => T.ok(h.line)).length, `the 24-hour picture draws only rows whose line passed (${rows})`, BUILD);

// principles, ideas, risks, pilots: complete and cross-referenced
const pid = new Set(T.PRINCIPLES.map(p => p.id)), rid = new Set(T.RISKS.map(r => r.id)), who = new Set(T.WHO.map(w => w.id)), fam = new Set(T.FAMILIES.map(f => f.id));
ok(T.IDEAS.every((x, i) => x.n === i + 1), "ideas are numbered in order", `renumber IDEAS in ${TXT}`);
const badRef = T.IDEAS.filter(x => !fam.has(x.fam) || !x.serves.length || x.serves.some(s => !pid.has(s)) || x.watch.some(w => !rid.has(w)) || !x.who.length || x.who.some(w => !who.has(w)) || !["day", "night", "both"].includes(x.hours) || !x.measure);
ok(!badRef.length, `every idea names a family, principles, hours, who, risks and a measure that exist${badRef.length ? `; not: ${badRef[0].n}` : ""}`, TXT);
const unserved = T.PRINCIPLES.filter(p => !T.IDEAS.some(x => x.serves.includes(p.id)));
ok(!unserved.length, `every principle is served by at least one idea${unserved.length ? `; not: ${unserved[0].id}` : ""}`, TXT);
ok(T.WHO.every(w => w.conditions.every(c => T.CONDITIONS[c])), "every group's conditions are on the Living Knowledge list", TXT);
const lk = read("living-knowledge/lk-core.js"); ok(Object.values(T.CONDITIONS).every(l => lk.includes(l)), "condition labels match Living Knowledge word for word", "copy the labels from CONDITION in living-knowledge/lk-core.js");
ok(T.PILOTS.every(p => p.ideas.every(n => T.IDEAS.some(x => x.n === n))), "pilots name ideas that exist", TXT);
ok(T.PRINCIPLES.every(p => H.includes(`id="p-${p.id}"`)) && T.IDEAS.every(x => H.includes(`id="idea-${x.n}"`)) && T.RISKS.every(r => H.includes(`id="r-${r.id}"`)), "every principle, idea and risk has its anchor on the page", BUILD);
ok(H.includes("Common Shade's reading") && H.includes("Proposals, not proven measures") && txt.includes(T.PILOT_NOTE.slice(0, 60)), "principles, ideas and pilots are labelled as Common Shade's reading and proposals", BUILD);

// the experiment designer on fixtures
const D = T.toolData();
ok(!K.design(D, K.clean({}, D)).ok, "no ideas chosen: the designer asks for one");
const q1 = K.clean({ who: "older,nobody", when: "night", climate: "humid", ideas: "1,10,99,2,5,6,7" }, D);
ok(q1.who.join() === "older" && q1.ideas.join() === "1,10,2,5", "unknown choices are dropped and at most four ideas are kept");
const r1 = K.design(D, q1);
ok(r1.ok && !r1.gaps.length, "an idea that reaches the night (10) closes the night gap");
ok(K.design(D, K.clean({ when: "night", ideas: "1,2,5" }, D)).gaps.includes(D.words.nightGap), "day-only ideas for hot nights show the night gap");
ok(r1.climate.some(c => c.n === 10 && /mist/i.test(c.note)), "a humid climate shows the idea's humidity note");
ok(r1.touched.length + r1.open.length === D.principles.length && r1.open.every(p => p.ask), "every principle is either touched or left open with its question");
ok(r1.fit.some(x => x.n === 5), "an idea not sketched for the chosen group is flagged");
ok(r1.measure.length === q1.ideas.length + D.always.length, "each idea's measure plus the shared measures are listed");
const r2 = K.design(D, K.clean({ when: "both", ideas: "3,9" }, D));
ok(!r2.gaps.length && !r2.fit.length, "a mix that reaches day and night shows no gap");
ok(!/score|rank|best/i.test(K.plain(D, q1, r1)), "the plain text gives no score or ranking");

// links resolve
const all = [...T.PRINCIPLES, ...T.IDEAS, ...T.RISKS].flatMap(x => x.links || []).concat(T.LINKS, T.QUESTION.why.flatMap(([, l]) => l));
const dead = all.map(([u]) => u.split("#")[0]).filter(u => u !== "/" && !fs.existsSync(path.join(ROOT, u.replace(/^\//, ""), "index.html")));
ok(!dead.length, `every Common Shade link resolves${dead.length ? `; not: ${dead.join(", ")}` : ""}`, "point the link at a published page");

// llms-full.txt carries the same words
const L = read("llms-full.txt"), lw = T.gate(T.ALL()).shown.filter(c => !L.includes(c.text));
ok(L.includes(`## ${T.PAGE.title}`) && !lw.length && T.PRINCIPLES.every(p => L.includes(p.text)) && T.IDEAS.every(x => L.includes(x.text)), "llms-full.txt carries the page's lines, principles and ideas word for word", BUILD);
ok(read("llms.txt").includes(`/${T.PAGE.slug}/`), "llms.txt lists the page", BUILD);

// in the Act section of the menu, listed on its hub page
const nav = JSON.parse(read("data/site/nav.json")), act = nav.groups.find(g => g.hub === "/act/");
ok(!!act && act.items.some(i => i[0] === `/${T.PAGE.slug}/`), "the page is in the Act section (data/site/nav.json)", "add it to the Act group's items");
ok(read("act/index.html").includes(`href="/${T.PAGE.slug}/"`), "the Act hub page links to it", BUILD);

// voice: no em dashes, should or must, ranking words or counts typed into the words
const own = [T.PAGE.title, T.PAGE.lede, T.PAGE.desc, ...T.ALL().map(c => c.text), ...T.PRINCIPLES.flatMap(p => [p.h, p.text, p.ask]), ...T.IDEAS.flatMap(x => [x.h, x.text, x.measure]), ...T.RISKS.flatMap(r => [r.h, r.text]), ...T.PILOTS.flatMap(p => [p.h, p.where, ...p.steps, p.measure]), ...T.GAPS, ...T.LIMITS, ...Object.values(T.TOOL)].join(" ");
ok(!/—|\bshould\b|\bmust\b/i.test(own), "no em dashes, should or must in the page's own words", `reword in ${TXT}`);
ok(!/\b(best|worst|leading|lagging|top \d+)\b/i.test(own), "no ranking words", `reword in ${TXT}`);

console.log(fails ? `\n${fails} failed` : "\ncommunity cooling spaces: all checks passed");
process.exit(fails ? 1 : 0);
