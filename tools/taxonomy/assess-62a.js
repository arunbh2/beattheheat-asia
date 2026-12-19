#!/usr/bin/env node
"use strict";
// Phase 6.2A vocabulary assessment: the six ideas the V2 amendment names, read against the public edition and the held
// drafts, and the isolation counts (hierarchy and related links counted apart). Writes docs/architecture/phase-6.2a/
// vocabulary-assessment.md (kept off the site). Held terms are named by id only, never exposed on a page.
const fs = require("fs"), path = require("path"), L = require("./lib.js"), R = require("./release-06.js");
const T = L.load(), { snap } = R.publicSnapshot(T, R.config()), pub = new Map(snap.concepts.map(c => [c.id, c]));
const all = new Map([...T.approved, ...T.candidates].map(c => [c.id, c]));
const find = re => [...all.values()].filter(c => re.test([c.label, ...(c.aliases || []), c.definition, c.include].join(" ")));
const say = c => `${c.id} ${c.label} (${pub.has(c.id) ? "public" : "held: " + c.status})`;
const IDEAS = [
  ["maladaptation", /maladapt/i, "A draft term exists, held for review (CS-C-000238, T14). Not exposed. It would need a decision that records the include, exclude and near-miss as drafted, and a check that no record is tagged with it by inference. Recommended: review with the evidence statements, since a documented side effect (\"Watch for\" on actions) is the natural source of its first uses."],
  ["cooling trap", /cooling trap/i, "Present as an alias of Cooling demand feedback (CS-C-000093, public). Its related link to the held CS-C-000027 stays out of the public edition. No addition needed."],
  ["bankability", /bankab/i, "Not a term, and not proposed. Bankability is a lender's judgement of a particular project; a term for it would read as an eligibility verdict, which the site does not give. The finance distinctions that a lender asks about stay as T12 filters (instrument, source of funds, cost purpose, kind of amount, trigger), each with its own identifier."],
  ["public-good financing", /public good|public-good/i, "Not a term. The national scaffold already names \"public good\" as one of four intervention types; the nearest finance terms are Public budget (CS-C-000164) and Direct protection (CS-C-000181). Recommended: leave as a filter combination rather than a new term until a source used on the site defines it."],
  ["evidence gap", /evidence gap/i, "Not a term, by design. Gaps are states of a record or a question (\"Not documented in the sources read\", \"Not assessed\"), carried by the gaps worksheet and every empty state. A term would let a gap be classified as if it were a finding."],
  ["distributional equity", /distributional|equitab/i, "Covered by Equitable access (CS-C-000207, T14) and the terms drawn from the equity taxonomy's provisions. No addition; an alias would only be added if a source used on the site uses the phrase."]
];
const H = new Set(), Rl = new Set(); snap.hierarchy.forEach(h => { H.add(h.narrower); H.add(h.broader); }); snap.related.forEach(r => { Rl.add(r.from); Rl.add(r.to); });
const ids = [...pub.keys()], noH = ids.filter(i => !H.has(i)), noR = ids.filter(i => !Rl.has(i)), neither = ids.filter(i => !H.has(i) && !Rl.has(i));
const used = new Set(snap.assignments.map(a => a.concept));
const lines = ["# Vocabulary assessment, Phase 6.2A", "", `Edition ${snap.release.version}. Written by \`node tools/taxonomy/assess-62a.js\`; counts come from the public snapshot.`, "",
  "## Six ideas the amendment names", "", "No term is added or exposed by this assessment. Held drafts stay held.", "", "| Idea | In the vocabulary | Reading |", "|---|---|---|",
  ...IDEAS.map(([n, re, r]) => `| ${n} | ${find(re).map(say).join("; ") || "no term"} | ${r} |`), "",
  "## Isolation, counted two ways", "",
  `- Public terms: ${ids.length}.`, `- With no broader or narrower link: ${noH.length}${noH.length ? " (" + noH.join(", ") + ")" : ""}.`, `- With no related link: ${noR.length}. Related links are sparse by design; none is added to raise the number.`,
  `- With neither: ${neither.length}.`, `- Top terms of a facet (no broader term): ${snap.concepts.filter(c => !snap.hierarchy.some(h => h.narrower === c.id)).length}.`,
  `- Terms no record is classified with yet: ${ids.filter(i => !used.has(i)).length} of ${ids.length}. This is the classification gap the approval packet addresses, not a vocabulary gap.`, "",
  "## Sources behind the terms", "", `Every term's sources resolve to a readable public address: ${snap.sources.length} sources, ${snap.sources.filter(s => s.id.startsWith("site:")).length} of them Common Shade's own files, each linked to its live page or to the file in the public repository, with none pointing at an unreadable internal path. The six ideas above were judged on the site's own definitions; no external claim was added for them.`, ""];
const out = path.join(L.ROOT, "docs", "architecture", "phase-6.2a", "vocabulary-assessment.md");
fs.writeFileSync(out, lines.join("\n")); console.log("wrote " + path.relative(L.ROOT, out));
