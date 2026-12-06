#!/usr/bin/env node
// The newest pages, 100x (briefs/new-pages-100x-prompt.md), research step 1: the inventory, counted by this script and
// never typed. Phase 1 covers /understand/corporate-esg/ and /act/workplace-heat-law/ (tools/esg-workplace-text.js);
// later phases add their pages to PAGES. For each page: lines shown and held, as first published and with the primary-
// text pass; the sources by kind of document; the open leads (tools/new-reads.js); and, for the law page, which covered
// countries have a row. Writes BASELINE.md and baseline.json beside it.
//   node research/2026-12/new-pages-100x/baseline.js
"use strict";
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const T = require("../../../tools/esg-workplace-text.js"), F = require("../../../tools/fund-lenses-text.js");
const S = require("../../../tools/system-lenses-text.js"), H = require("../../../tools/heat-security-text.js");
const RT = require("../../../tools/heat-reports-text.js"), W = require("../../../tools/wb-heat-text.js");
// the World Bank pages name one source per line (a string) and gate with ok(); read them through the same shape
const WL = c => Object.assign({}, c, { src: [c.src], orig: c });
const WM = { gate: list => { const shown = [], held = []; list.forEach(c => (W.ok(c.orig || c) ? shown : held).push(c)); return { shown, held }; }, via: c => c.src[0] };
const W_ALL = () => [...W.FINDINGS, ...W.DONE, W.INTERVENTIONS_CLAIM, W.CLUSTER_CLAIM, W.TENURE, W.DIMENSIONS_CLAIM, ...W.SCHEMES, ...W.READERS.map(r => r.claim).filter(Boolean), ...W.MARKET, W.ELSEWHERE, ...W.LIMITS, W.LEVELS_CLAIM, W.PRELIM_Q_CLAIM, W.CHANNELS, ...W.PROCESS, ...W.QUESTIONS].map(WL);

// the kind of each document, an editorial reading of what the address holds: the primary text itself (a law,
// regulation, official notice, report or study), a copy of it hosted elsewhere, an official programme's guide to the law,
// a publication or landing page about it, or someone else's summary of it (a law firm, consultancy, news outlet or
// compliance service). Primary-text sources staged in Phase 1 carry their own `doc` in their batch.
const DOC = {
  "ew-sebi-2023": "primary", "ew-sebi-2025": "primary", "ew-sebi-brsr-format": "primary", "ew-ifrs-s2": "page", "ew-acra-2025": "primary",
  "ew-eu-omnibus": "summary", "ew-eu-csddd": "page", "ew-cdp-2026": "page", "ew-lse-wp429": "primary", "ew-aiib-ar": "primary", "ew-ilo-2024": "primary",
  "pub-2026-wb-livable-future": "primary", "src-fh-heat-is-on": "primary", "ew-accord-pilot": "page", "ew-nyu-too-hot": "page", "fin-2026-ilo-sewa-resilience": "primary",
  "sp-singapore-s19": "primary", "hx-a-sg-mom-rest": "primary", "src-sg-mom-page": "primary", "ew-my-dosh-2016": "primary", "ew-my-ktp": "summary", "ew-my-rajah": "summary",
  "phla-newswatch": "summary", "ew-ph-la20": "primary", "csd9-ph-dole-comp": "summary", "ew-ph-la19": "primary", "ew-id-permenaker": "primary", "ew-vn-qcvn": "copy",
  "ew-vn-vnniosh": "primary", "ew-th-enviliance": "summary", "ew-in-taxmann": "summary", "ew-in-odisha": "summary", "ew-pk-factories": "copy", "ew-pk-factories-2": "copy",
  "ew-bd-labour": "copy", "ew-iso-7243": "copy", "src-he-who-work": "primary", "ew-ilo-c193": "primary", "ew-sg-pwa": "primary", "ew-my-isis-gig": "summary",
  "csd9-un-whowmo-2025": "summary", "hi-a-cgap-sewa": "primary",
  // the Fund lenses (Phase 2a): the documents that are not the primary text itself; every other document they cite is
  "fin-2025-bcbs-voluntary-disclosure": "page", "fin-2025-irdai-rsso-circular": "summary", "fin-2026-mongabay-banks-heat-commentary": "summary",
  "fin-2025-celcius-series-b": "summary", "fin-2026-earthshot-mht": "summary", "fin-2026-ojk-cbra-crms": "page", "pub-2026-sg-bca-ee-study": "page",
  "fin-2025-adb-ventures-fund-2": "page", "fin-2024-adb-ifcap": "page", "pub-2026-imf-sri-lanka-eff": "copy", "pub-2025-vn-ncap": "copy",
  // the system lenses and Heat and security (Phase 2b): an organisation's own news post or programme page about its own
  // work is read as the primary text for what it says it did; these are the rest
  "agri-2026-iied-informal-wages-kidney": "page", "cool-2026-iecc-berkeley-india-ac": "page", "cool-2025-clasp-india-iseer-2026": "page",
  "agri-2024-nsu-poultry-roof-paint": "page", "cool-2026-iea-india-night-cooling": "primary",
  // the report pages (Phase 2c): publication pages, records and press releases beside the reports themselves
  "hr-cooling-pr": "page", "hr2-imf-2026-page": "page", "hr2-imf-2026-doi": "page", "hr2-imf-2026-repec": "summary", "hr2-imf-2024-repec": "summary",
  "hr-cooling-okr": "copy", "hr2-wef-story": "page", "hr2-mck-2026": "page"
};
const KIND = { primary: "Primary text", copy: "Copy of the primary text", guide: "Official programme's guide", page: "Publication page", summary: "Someone else's summary" };
const doc = (id, P) => (G.get(id) || {}).doc || DOC[id] || (P && P.primaryByDefault ? "primary" : "unclassified");
// countries the site's open data reads (tools/open-data/regions.json warning_countries), named as the law page names them
const R = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/open-data/regions.json"), "utf8"));
const NAME = { Vietnam: "Viet Nam", Philippines: "Philippines" };
const COUNTRIES = R.warning_countries.map(c => NAME[c.name] || c.name).sort((a, b) => a.localeCompare(b));

const PAGES = [
  { slug: T.ESG.slug, title: T.ESG.title, sections: T.ESG_SECTIONS },
  { slug: T.LAW.slug, title: T.LAW.title, sections: T.LAW_SECTIONS, countries: true },
  // Phase 2a: the Fund lenses, each page's table rows counted as lines
  ...F.PAGES.map(p => ({ slug: p.slug, title: p.title, sections: [{ list: p.TABLE.rows }, ...p.SECTIONS], M: F, primaryByDefault: true, phase: 2 })),
  // Phase 2b: the system lenses and Heat and security
  ...S.PAGES.map(p => ({ slug: p.slug, title: p.title, sections: [{ list: p.TABLE.rows }, ...p.SECTIONS], M: S, primaryByDefault: true, phase: 2 })),
  { slug: H.PAGE.slug, title: H.PAGE.title, sections: H.SECTIONS, M: H, primaryByDefault: true, phase: 2 },
  // Phase 2c: the report pages, each read from its report (a line resting on a report's publication page counts as page)
  { slug: W.LF.slug, title: W.LF.title, sections: [{ list: W_ALL().filter(c => c.src[0] === W.LF.src) }], M: WM, primaryByDefault: true, phase: 2 },
  { slug: W.TN.slug, title: W.TN.title, sections: [{ list: W_ALL().filter(c => c.src[0] === W.TN.src) }], M: WM, primaryByDefault: true, phase: 2 },
  ...[[RT.LAN, RT.ALL_LAN], [RT.COOL, RT.ALL_COOL], [RT.ECON, RT.ALL_ECON], [RT.ESC, RT.ALL_ESC]].map(([P, all]) => ({ slug: P.slug, title: P.title, sections: [{ list: all() }], M: RT, primaryByDefault: true, phase: 2 }))
].map(P => Object.assign({ M: T, phase: 1 }, P));
// the lines as first published: no replacing line, and each line read only through its first-published sources
const first = list => list.filter(c => !c.over && !c.src.every(s => s.startsWith("nx-"))).map(c => Object.assign({}, c, { src: c.src.filter(s => !s.startsWith("nx-")) }));
function count(P) {
  const M = P.M, all = P.sections.flatMap(s => s.list), was = M.gate(first(all)).shown, now = M.gate(all).shown;
  const ids = [...new Set(all.flatMap(c => c.src))], by = {};
  ids.forEach(id => { const k = doc(id, P); (by[k] = by[k] || []).push(id); });
  const restsOn = list => { const o = {}; list.forEach(c => { const k = doc(M.via(c), P); o[k] = (o[k] || 0) + 1; }); return o; };
  const out = { slug: P.slug, title: P.title, lines: all.length, first_published: { shown: was.length, held: first(all).length - was.length, rests_on: restsOn(was) },
    phase: P.phase, after_pass: { shown: now.length, held: M.gate(all).held.length, rests_on: restsOn(now), held_lines: M.gate(all).held.map(c => ({ source: c.src[0], terms: c.terms })) },
    sources: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.sort()])) };
  if (P.countries) {
    const txt = list => list.map(c => c.text).join(" ");
    const has = (list, n) => new RegExp(`\\b${n}\\b`).test(txt(list));
    out.countries = COUNTRIES.map(n => ({ country: n, first_published: has(was, n), after_pass: has(now, n) }));
  }
  return out;
}
let leads = ""; // tools/new-reads.js --leads, read as text
try { leads = execFileSync(process.execPath, [path.join(ROOT, "tools/new-reads.js"), "--leads"], { encoding: "utf8" }); } catch (e) { leads = ""; }
const leadFor = slug => leads.split("\n").filter(l => l.includes(`/${slug}/`)).map(l => l.replace(/^- /, "").split(" | ")).map(p => ({ id: p[0], kind: p[1], who: p[2], title: p[3] }));
const pages = PAGES.map(P => Object.assign(count(P), { open_leads: leadFor(P.slug) }));
const data = { about: "Inventory for Phases 1 and 2 of briefs/new-pages-100x-prompt.md, written by research/2026-12/new-pages-100x/baseline.js. Counted, never typed. Kinds of document are an editorial reading of what each address holds.", written: new Date().toISOString().slice(0, 10), pages };
fs.writeFileSync(path.join(__dirname, "baseline.json"), JSON.stringify(data, null, 1) + "\n");

const kinds = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${KIND[k] ? KIND[k].toLowerCase() : k}`).join(", ") || "none";
const md = [`# The newest pages, 100x: baseline (Phases 1 and 2)`, "",
  `Written by \`research/2026-12/new-pages-100x/baseline.js\` from the text modules, the staged batches and their source checks; rerun it after each check. Counted, never typed. The kind of each document is an editorial reading of what its address holds (${Object.values(KIND).join("; ")}).`, ""];
for (const p of pages) {
  md.push(`## ${p.title} (/${p.slug}/)`, "", `Primary-text pass: Phase ${p.phase}.`, "",
    `- Lines written: ${p.lines}.`,
    `- As first published: ${p.first_published.shown} shown, ${p.first_published.held} held back; the shown lines rest on ${kinds(p.first_published.rests_on)}.`,
    `- With the primary-text pass: ${p.after_pass.shown} shown, ${p.after_pass.held} held back, ${p.lines - p.after_pass.shown - p.after_pass.held} replaced by a line read from the primary text; the shown lines rest on ${kinds(p.after_pass.rests_on)}. A line read from the primary text replaces the summary's line only once its own terms are found.`, "",
    `Sources by kind of document:`, "", ...Object.entries(p.sources).map(([k, v]) => `- ${KIND[k] || k} (${v.length}): ${v.join(", ")}`), "");
  if (p.after_pass.held_lines.length) md.push(`Held back until their terms are found:`, "", ...p.after_pass.held_lines.map(h => `- ${h.source}: ${h.terms.join(" + ")}`), "");
  if (p.countries) md.push(`Covered countries with a row (the countries the open data reads, alphabetical; a missing row describes this page, not the country):`, "",
    `| Country | As first published | With the primary-text pass |`, `| --- | --- | --- |`, ...p.countries.map(c => `| ${c.country} | ${c.first_published ? "yes" : "no"} | ${c.after_pass ? "yes" : "no"} |`), "");
  md.push(`Open leads (\`node tools/new-reads.js --leads\`): ${p.open_leads.length ? p.open_leads.map(l => `${l.id} (${l.who})`).join("; ") : "none"}.`, "");
}
md.push(`## Not yet counted`, "", `- Reader questions (research step 4: the four reader groups' questions mapped to each page) come with the decision tools in Phase 3.`, `- Phase 2 covers every page in this inventory; Phases 3 to 5 add no pages to it.`, "");
fs.writeFileSync(path.join(__dirname, "BASELINE.md"), md.join("\n"));
console.log(pages.map(p => `${p.slug}: ${p.first_published.shown} lines shown as first published, ${p.after_pass.shown} of ${p.lines} with the primary-text pass`).join("\n"));
