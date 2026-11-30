#!/usr/bin/env node
// Checks /heat-and-disability/ and the disability audit (research/2026-12/disability-heat/audit.json):
// - every evidence line on the page rests on a source that passed verify-sources.yml; none is typed by hand
// - every audited section has a status and a reason; every changed or linked page links to /heat-and-disability/
// - the page, its printable check (with citations), the menu entry, the share text and the llms-full section exist
// - no excluded language (pity and objecting words) in the page's own words; no single heat threshold is offered
//   node tools/check-disability.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const G = require("./source-gate.js"), { S } = require("../research/2026-12/disability-heat/studies.js"), B = require("./build-disability-heat.js"), { T, SLUG } = require("./disability-heat-text.js");
const fail = [], ok = [], expect = (c, m) => (c ? ok : fail).push(m);
const page = fs.existsSync(path.join(ROOT, SLUG, "index.html")) ? rd(`${SLUG}/index.html`) : "";
expect(page.length > 0, "the page /heat-and-disability/ is built");
const lines = Object.values(B.lines()).flat();
expect(lines.every(l => G.passed(l.id)), `${lines.length} evidence lines, every one from a source that passed its content check`);
S.filter(s => !G.passed(s.id)).forEach(s => expect(!page.includes(s.finding.slice(0, 60)), `held source ${s.id} stays off the page`));
expect(S.every(s => s.expect && s.expect.length && s.limits && s.transfer), "every study record names its terms, its limits and how far it travels");
const A = JSON.parse(rd("research/2026-12/disability-heat/audit.json")).sections;
A.forEach(a => { expect(["changed", "linked", "assessed"].includes(a.status) && (a.reason || "").length > 20, `audit: ${a.section} has a status and a reason`);
  if (a.status !== "assessed") { const f = path.join(ROOT, a.page); expect(fs.existsSync(f) && fs.readFileSync(f, "utf8").includes("/heat-and-disability/"), `audit: ${a.section} links to /heat-and-disability/`); } });
const chk = fs.existsSync(path.join(ROOT, SLUG, "check", "index.html")) ? rd(`${SLUG}/check/index.html`) : "";
expect(/Getting there/.test(chk) && /pmc\.ncbi\.nlm\.nih\.gov|un\.org/.test(chk) && /window\.print/.test(chk), "the printable check exists, keeps its citations and prints");
expect(rd("data/site/nav.json").includes('"/heat-and-disability/"'), "the page is in the menu");
expect(rd("data/site/share.json").includes('"/heat-and-disability/"'), "the page has its share text");
expect(fs.existsSync(path.join(ROOT, "llms-full.txt")) && rd("llms-full.txt").includes(`## ${T.title}`), "llms-full.txt carries the same words");
const own = JSON.stringify(T).toLowerCase();
["suffering from", "suffers from", "wheelchair-bound", "confined to a wheelchair", "the disabled ", "handicapped", "victims"].forEach(w => expect(!own.includes(w), `no "${w.trim()}" in the page's own words`));
expect(!/safe (limit|threshold) of \d|°c is safe/i.test(own), "no single heat threshold is offered");
ok.forEach(m => console.log("  ok   " + m));
if (fail.length) { console.error(fail.map(m => "  FAIL " + m).join("\n")); console.error(`disability check: ${fail.length} problem(s)`); process.exit(1); }
console.log(`disability check passed: ${lines.length} evidence lines, ${A.length} sections audited`);
