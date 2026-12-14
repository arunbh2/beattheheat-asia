#!/usr/bin/env node
// sx500 intake handoff: writes two plain-text files for the next external research run, from data only.
//   current-exclusions.txt  every published solution (id, name, one-line mechanism), the candidate names already
//                           decided into it (so a new run does not propose them again), then candidates still pending
//   research-gaps.txt       sources that did not pass the check, pending candidates with the evidence each still needs,
//                           and the frozen baseline, the target and the gap, counted from the ledger
// Usage: node handoff.js --out <directory outside the repository>
// Nothing is fetched; nothing is written inside the repository.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", "..");
const R = require(path.join(ROOT, "tools", "solution-records.js"));
const i = process.argv.indexOf("--out"), OUT = i > 0 ? path.resolve(process.argv[i + 1]) : null;
if (!OUT) { console.error("usage: node handoff.js --out <directory outside the repository>"); process.exit(2); }
if (!path.relative(ROOT, OUT).startsWith("..")) { console.error("refused: --out is inside the repository"); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const X = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "solutions", "sx500.json"), "utf8"));
const L = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "ledger.json"), "utf8"));
const one = s => String(s || "").replace(/\s+/g, " ").trim();
const cut = (s, n) => { s = one(s); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "..." : s; };
const into = {}; for (const d of X.decisions || []) if (d.into) (into[d.into] = into[d.into] || []).push(d.cand);
const pub = [
  ...R.published().map(x => ({ id: x.id, name: x.name, mech: x.rec.mechanism && (x.rec.mechanism.text || x.rec.mechanism) })),
  ...R.sxPublished().map(x => ({ id: x.id, name: x.name, mech: x.rec.mechanism }))
].sort((a, b) => a.id.localeCompare(b.id));
const pend = (X.decisions || []).filter(d => d.decision === "pending");
const held = (X.records || []).filter(r => !R.sxPublished().some(p => p.id === r.id));
const c = L.counts || {}, t = L.target || {}, now = L.now || {}, gap = L.deficit || {};
const today = new Date().toISOString().slice(0, 10);

let a = `CURRENT EXCLUSIONS FOR THE NEXT RESEARCH RUN (Common Shade solutions library), written ${today}\n` +
  `Do not propose any of these again as new. A new geography, population, sector, product or brand of one of them is\n` +
  `enrichment, not a new solution. Propose only a different mechanism, or an independently documented, materially\n` +
  `different operating duty. Lines read: id | name | how it works (short) | already covered as.\n\n` +
  `PUBLISHED (${pub.length})\n`;
for (const p of pub) a += `${p.id} | ${one(p.name)} | ${cut(p.mech, 160)}${into[p.id] ? " | also covers: " + into[p.id].map(one).join("; ") : ""}\n`;
a += `\nWRITTEN BUT NOT YET PUBLISHED (waiting for the source check; still excluded)\n`;
for (const r of held) a += `${r.id} | ${one(r.name)} | ${cut(r.mechanism, 160)}\n`;
if (!held.length) a += "(none)\n";
a += `\nPENDING CANDIDATES (not solutions yet; do not repeat them as new, but primary evidence for them is welcome)\n`;
for (const d of pend) a += `${d.run || d.batch} | ${one(d.cand)} | needs: ${one(d.reason)}\n`;
fs.writeFileSync(path.join(OUT, "current-exclusions.txt"), a);

let g = `RESEARCH GAPS FOR THE NEXT RUN (Common Shade solutions library), written ${today}\n\n` +
  `PROGRAMME POSITION (counted from the ledger, never typed)\n` +
  `Frozen baseline: ${L.baseline.B} published solutions. Target: at least ${t.eligible_ids} eligible published ids and ${t.net_new_concepts} net new solutions.\n` +
  `Eligible published ids now: ${now.eligible_published_ids}. Net new published: ${now.sx_published}. Remaining: ${gap.eligible_ids} ids, ${gap.net_new_concepts} net new solutions.\n\n` +
  `RULES FOR WHAT COUNTS AS EVIDENCE\n- Give the original document's own address (publisher page, DOI, official PDF), never a summary, mirror, vendor catalogue or search snippet.\n` +
  `- For each claim give a short exact phrase from the document (no dashes or curly apostrophes inside it) that a script can find.\n` +
  `- Say whether the document recommends, reports implementation, measures, models or infers. A plan or a recommendation is not implementation.\n` +
  `- Clinical items need an evaluated programme, not guidance, before they can be considered.\n\n` +
  `PENDING CANDIDATES AND THE QUESTION EACH NEEDS ANSWERED\n`;
for (const d of pend) g += `- ${one(d.cand)} (${d.run || d.batch}): ${one(d.reason)} Next question: which service or authority in South or Southeast Asia has done this, and is there a dated report, evaluation or official record of it?\n`;
const st = R.sxAll ? R.sxAll() : [];
const failed = st.flatMap(r => (r.pending || []).map(cl => `${r.id}: claim on ${cl.s} not confirmed yet (terms: ${(cl.q || []).map(q => JSON.stringify(q)).join(", ")})`));
g += `\nCLAIMS NOT CONFIRMED BY THE SOURCE CHECK\n${failed.length ? failed.map(x => "- " + x).join("\n") : "- none recorded"}\n`;
g += `\nUNDER-COVERED AREAS (from the decisions so far)\n- Water and sanitation operations in heat: tanker schedules, chlorination timed to heat, insulated storage.\n- Platform and gig work: documented heat-pause rules and their use.\n- Maternal and newborn care: evaluated programmes rather than clinical guidance.\n- Markets and street vending: adopted rules on shade, water and toilets.\n- Geographies thin in the library: Pakistan, Sri Lanka, Myanmar, Cambodia, Laos, Timor-Leste.\n`;
g += `\nRERUN\nnode research/2026-12/solutions-500/intake/import.js --reports <folder of new registers> --out <folder outside the repo> --dry-run\n` +
  `node research/2026-12/solutions-500/intake/handoff.js --out <folder outside the repo>\n`;
fs.writeFileSync(path.join(OUT, "research-gaps.txt"), g);
console.log(`wrote ${path.join(OUT, "current-exclusions.txt")} (${pub.length} published, ${held.length} unpublished, ${pend.length} pending) and research-gaps.txt`);
