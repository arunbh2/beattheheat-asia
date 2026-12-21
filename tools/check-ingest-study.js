#!/usr/bin/env node
// Common Shade: the study importer (/ingest-study, tools/ingest-study/core.js) on fixtures, and the lines it has led to
// (research/2026-12/study-updates/). Checks the reference parser and its audit, citation ranges broken across a column,
// numbers in sentences never read as markers, duplicate DOIs, ambiguous matches, a rerun that adds nothing, that a line
// shows only when its terms were found, that a commentary is named as an argument beside the measured evidence that
// tests it, and that no private working file or draft path is in the repository or on a page.
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const C = require("./ingest-study/core.js"), G = require("./source-gate.js"), S = require("../research/2026-12/study-updates/claims.js"), T = require("./heat-reports-text.js");
let pass = 0, fails = 0; const ok = (c, m) => { if (c) pass++; else { fails++; console.log(`  FAIL ${m}`); } };
const LIST = `Body text with heat.[[1]] More [[2–]]\n[[4,6]] text in 2016. A range split[[3–\n5]] here.
References
1
Vargas Zeppetello LR, Raftery AE, Battisti DS. Probabilistic projections of increased heat stress driven by climate change. Commun Earth Environ 2022; 3: 183.
2
Coyle E, Below P. Dehydration markedly impairs cardiovascular function in heat- related exercise. J Appl Physiol (1985) 1997; 82: 1229–36.
www.thelancet.com Vol 398 August 21, 2021
708
3
Wei Y, Tiwari AS, Li L, et al. Assessing mortality risk in Ahmedabad, 1987 to 2017. Environ Res 2021; 198: 111232.
4
Leon LR, Bouchama A. Heat stroke. Compr Physiol 2015; 5: 611–47. https://doi.org/10.1002/cphy.c140017
5
Leon L, Bouchama A. Heat stroke. Compr Physiol 2015; 5: 611. https://doi.org/10.1002/cphy.c140017
6
World Bank. Population living in slums. https://data.worldbank.org/indicator/EN.POP.SLUM.UR.ZS (accessed June 16, 2026).`;
const r = C.refs(LIST), t = n => r.refs[n - 1];
ok(r.audit.count === 6 && r.audit.last === 6, "every numbered entry is read, and page furniture is not one");
ok(/^Probabilistic projections/.test(t(1).title) && t(1).year === 2022, "a surname of two words is not taken for the title");
ok(t(2).year === 1997 && t(3).year === 2021, "the year is the publication's, not one in a journal name or a title");
ok(r.audit.duplicates.length === 1 && r.audit.duplicates[0].join() === "4,5", "the same DOI printed twice is reported as one work");
ok(t(6).url === "https://data.worldbank.org/indicator/EN.POP.SLUM.UR.ZS", "a printed address is kept whole");
ok(C.same("heat- related mortality in cities", "Heat-related mortality in cities") && !C.same("Heat stroke", "Heat stroke in a desert climate: a review"), "titles match across line breaks, and a short title does not match a longer one");
const m = C.markers(LIST, 6);
ok([1, 2, 3, 4, 5, 6].every(n => m.at[n]) && m.at[4].length === 2 && !m.unmatched.length, "ranges broken across a line or a column are read whole");
ok(C.markers("Deaths rose in 2016 across 40 cities, with PM2.5 and CO2.\nReferences\n", 50).occurrences === 0, "numbers in a sentence are never markers");
ok(C.expand("5–3", 9) === null && C.expand("2–80", 90) === null && C.expand("4,12", 9) === null, "a reversed, very long or out-of-range marker is refused, not guessed");
ok(C.markers("Heat.[[99]]\nReferences\n", 9).unmatched.length === 1, "a marker with no entry is reported");
const idx = [{ id: "a", title: "Heat wave and work", year: 2020, doi: "10.1/a", url: "https://doi.org/10.1/a" }, { id: "b", title: "Heat wave and work", year: 2020, doi: "10.1/b", url: "https://doi.org/10.1/b" }];
ok(C.reconcile({ doi: "10.1/a", title: "Heat wave and work", year: 2020 }, idx).ids.join() === "a", "a DOI decides before a title");
ok(C.reconcile({ doi: "10.1/a", title: "Something else entirely here", year: 2020 }, idx).conflict, "a DOI whose title disagrees is a conflict");
ok(C.reconcile({ title: "Heat wave and work", year: 2020 }, idx).ambiguous, "two works with one title are ambiguous, never picked");
ok(C.reconcile({ title: "Heat wave and work", year: 2010 }, idx).how === "none", "the same title ten years apart is not a match");
ok(JSON.stringify(C.refs(LIST)) === JSON.stringify(r), "reading the same text again gives the same record");
// the lines
const ids = S.LINES.map(l => l.key), src = S.SOURCES.map(s => s.id);
ok(new Set(ids).size === ids.length && new Set(src).size === src.length, "line and source ids are unique");
ok(S.LINES.every(l => S.source(l.src) && l.terms.length && l.text), "every line names a listed source and the words it rests on");
const html = p => fs.readFileSync(path.join(ROOT, p, "index.html"), "utf8").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const PAGE = { health: "heat-health-risks", home: "home-is-also-the-workplace", care: "care-through-heat", rest: "rest-without-losing-income", assessment: "heat-risk-assessment", "public-finance": "fund/public-finance", "cooling-spaces": "community-cooling-spaces" };
for (const l of S.LINES) { const f = G.found(l.src, l.terms); ok(html(PAGE[l.page]).includes(l.text) === f, `${l.key}: on /${PAGE[l.page]}/ ${f ? "because" : "only when"} its terms were found (node tools/build-static.js)`); }
ok(!G.found("st-consecutive-days", ["None observed a cumulative impact on heat strain", "a term no study holds 0xC0FFEE"]), "one missing term holds a line back");
const h = html(PAGE.health), blind = T.gate(T.LAN_BLIND).shown.length, test = T.gate(T.LAN_TEST).shown.length;
ok(!blind || (h.includes(T.LAN_BLIND_LEDE) && test > 0 && h.includes("What measured evidence says so far")), "the Personal View is named as an argument, with the measured evidence that tests it beside it");
ok(T.LAN_LATER.every(c => c.rel && c.cite.url), "each later study says how it meets the review and links its source");
const tracked = require("child_process").execSync("git ls-files", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 }).split("\n");
ok(!tracked.some(f => /(^|\/)(forward|reconcile|lookup|identity)\.json$/.test(f)) && !tracked.some(f => /PIIS\w+.*\.pdf$/i.test(f)), "no private ledger or uploaded paper is tracked");
ok(!/phase61-62|\.claude|ingest-study/.test(h + html(PAGE.rest)), "no production note or private path on a page");
ok(/tools\/ingest-study/.test(fs.readFileSync(path.join(ROOT, "_config.yml"), "utf8")), "the importer stays off the served site");
console.log(`check-ingest-study: ${pass} passed, ${fails} failed (${S.LINES.filter(l => G.found(l.src, l.terms)).length} of ${S.LINES.length} lines shown)`);
process.exit(fails ? 1 : 0);
