#!/usr/bin/env node
// Common Shade: counts readers see agree with the build. Checks that the search index (search-index.json) holds only
// published pages (never a copy from a hidden folder such as .claude/worktrees, whose old pages once showed stale counts
// in search), that every page it lists exists, and that the counts written in the descriptions, titles and share
// messages of the pages that carry them equal data/site/counts.json (written by the builders from data; never typed).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const C = JSON.parse(read("data/site/counts.json"));

// ---- the search index ----
const J = JSON.parse(read("search-index.json")), items = Array.isArray(J) ? J : (J.items || []);
const hidden = items.filter(x => /\/\./.test(x.u));
ok(!hidden.length, `search index: no entries from hidden folders${hidden.length ? ` (${hidden.length}, e.g. ${hidden[0].u}); build-pages.js searchIndex() walks only published folders` : ""}`);
const missing = items.filter(x => x.g === "Pages" && !fs.existsSync(path.join(ROOT, x.u.split("#")[0], "index.html")));
ok(!missing.length, `search index: every page it lists exists${missing.length ? ` (missing: ${missing.slice(0, 3).map(x => x.u).join(", ")})` : ""}`);

// ---- counts on the pages that carry them: "<n> <noun>" in the description, title and share message ----
const RULES = [
  ["heat-network", "organisations", "organisations"],
  ["evidence-map", "studies", "studies"],
  ["evidence-map", "questions", "learningQuestions"],
  ["glossary", "terms", "glossaryTerms"],
  ["cities", "Asian cities", "cities"],
  ["heat-tools", "tools", "heatTools"]
];
for (const [slug, noun, key] of RULES) {
  const h = read(`${slug}/index.html`);
  const text = [/<title>([^<]*)/, /name="description" content="([^"]*)"/, /property="og:description" content="([^"]*)"/].map(re => (h.match(re) || [, ""])[1]).join(" ");
  const fromIndex = (items.find(x => x.u === `/${slug}/`) || {}).d || "";
  const nums = [...(text + " " + fromIndex).matchAll(new RegExp(`\\b(\\d[\\d,]*) ${noun}\\b`, "g"))].map(m => +m[1].replace(/,/g, ""));
  ok(nums.every(n => n === C[key]), `/${slug}/: "${noun}" ${nums.length ? `reads ${[...new Set(nums)].join(", ")}` : "carries no count"}${C[key] != null ? `, counts.json has ${C[key]}` : ""}`);
}
// ---- one study is counted once, however many cycles it speaks to ----
const DS = require("./distinct-studies.js"), rows = JSON.parse(read("evidence-map/studies.json")).studies, pick = (title, url) => ({ title, url });
ok(DS.distinct(rows).length === C.studies && rows.length === C.studyListings, `studies: ${DS.distinct(rows).length} distinct in ${rows.length} rows of evidence-map/studies.json, counts.json has ${C.studies} and ${C.studyListings}`);
ok(DS.distinct([pick("Shade at work", "https://x.org/1"), pick("Shade at work", "https://y.org/2"), pick("Shade at work: a trial", "https://x.org/1/")]).length === 1, "one study under two addresses, or a longer title at the same address, counts once");
ok(DS.distinct([pick("One name", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12/"), pick("Another", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12/")]).length === 1, "one PubMed Central article under two titles counts once");
ok(DS.distinct([pick("Chapter on trees", "https://doi.org/10.1/book"), pick("Chapter on water", "https://doi.org/10.1/book")]).length === 2, "two chapters of one book stay two studies");
console.log(fails ? `\n${fails} check(s) failed` : `\ncounts: all checks passed (${items.length} search entries)`);
process.exit(fails ? 1 : 0);
