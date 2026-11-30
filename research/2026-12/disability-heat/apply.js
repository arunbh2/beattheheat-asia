#!/usr/bin/env node
// Writes the disability and heat scan into the site's canonical records, for passed sources only:
//  1. data/evidence/inbox/2026-12-disability-heat.json: a named review batch for the Evidence map (treaty and standard
//     texts are not studies and stay out of it)
//  2. data/site/learning.json: an advanced step on q-assisted-access, and two new open questions the scan raised
// Re-running is safe. learning.json is edited as text so its hand formatting stays.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const G = require(path.join(ROOT, "tools", "source-gate.js"));
const { S, PMC } = require("./studies.js");
const DATE = "2026-11-30";
const CYCLE = { body: "clinic", warning: "clinic", reach: "clinic", care: "clinic", power: "energywater", devices: "energypoverty", home: "sleep", income: "poverty", data: "invisible", plans: "reactive" };
const RK = { review: "author interpretation", measured: "measured result", association: "observational association", reported: "participant-reported experience" };
const studies = S.filter(s => CYCLE[s.path]);
const cands = studies.map(s => { const ok = G.passed(s.id);
  return { id: s.id, decision: ok ? "accept" : "pending", title: s.title, url: s.pmcid ? PMC(s.pmcid) : s.url, first_author: s.by, venue: s.journal, date: String(s.year),
    review: ok ? { cycle: CYCLE[s.path], grade: "peer", where: s.place, sample_size: s.sample, finding: s.finding, limit: s.limits, outcome: s.outcomes.join(", "), result_kind: RK[s.result], transfer: s.transfer }
      : { note: `waiting for the content check of ${s.id} (verify-sources.yml, 2026-12-disability-heat)` } }; });
fs.writeFileSync(path.join(ROOT, "data", "evidence", "inbox", "2026-12-disability-heat.json"), JSON.stringify({ week: "2026-12-disability-heat",
  note: "Studies from the disability and extreme heat targeted evidence scan (research/2026-12/disability-heat/), read in full where open and checked in data/inbox/2026-12-disability-heat; reviewed in a Claude Code session; merging the pull request is the sign-off. No disabled reviewer, organisation of persons with disabilities or expert has reviewed these entries yet.", candidates: cands }, null, 1) + "\n");

const lf = path.join(ROOT, "data", "site", "learning.json");
let T = fs.readFileSync(lf, "utf8"), added = 0;
const J = o => JSON.stringify(o).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, "{ ").replace(/\}$/, " }");
const STEP = ["q-assisted-access", ["dh-evac-review", "dh-deaf-israel"], "Reviews and interviews describe transport and inaccessible warnings as recurring barriers for disabled people in disasters, and Deaf people relying on family to pass warnings on; none tests accessible warnings with help to travel in heat (disability and heat scan)"];
if (STEP[1].every(G.passed) && !T.includes(JSON.stringify(STEP[2]))) {
  const a = T.indexOf(`{ "id": "${STEP[0]}",`), b = T.indexOf('\n  { "id": ', a + 1);
  const q = T.slice(a, b).replace(/("status": )"[a-z]+"/, '$1"advanced"').replace(/("history": \[.*)\]\,/, (m, h) => `${h}, ${J({ date: DATE, status: "advanced", note: STEP[2], records: STEP[1] })}],`);
  T = T.slice(0, a) + q + T.slice(b); added++;
}
const NEW = [
  { id: "q-power-dependent", loop: "energywater", q: "How many people in South and Southeast Asia rely on electricity for medical or assistive devices, and what keeps them safe when power fails in a heat wave?",
    have: "Studies in the United States link long outages with extreme weather and map electricity-dependent medical equipment; no count or register was found for any country in the region.",
    could: "Pilot a voluntary register with one utility and its health department, and record outages, warnings given and harm avoided over one hot season.", scale: "Illustrative: one city and its utility, one hot season" },
  { id: "q-disability-counted", loop: "invisible", q: "Do heat illness and death records in the region record disability, and what changes when they use the Washington Group questions?",
    have: "South Korean records show higher heat-illness risk for registered disabled people; rapid surveys during the pandemic rarely used standard disability questions; no record in the region was found that counts disability in heat.",
    could: "Add the Washington Group short questions to one district's heat-illness surveillance and compare who is counted before and after.", scale: "Illustrative: one or two districts, one season" }
];
for (const q of NEW) {
  if (T.includes(`"id": "${q.id}"`)) continue;
  const block = `,\n  { "id": "${q.id}", "loop": "${q.loop}", "status": "open",\n    "history": [${J({ date: DATE, status: "open", note: "Opened on the learning agenda (disability and heat scan)" })}],\n    "q": ${JSON.stringify(q.q)},\n    "have": ${JSON.stringify(q.have)},\n    "could": ${JSON.stringify(q.could)}, "scale": ${JSON.stringify(q.scale)} }`;
  const end = T.lastIndexOf("\n ]"); T = T.slice(0, end) + block + T.slice(end); added++;
}
JSON.parse(T); fs.writeFileSync(lf, T);
console.log(`evidence map batch: ${cands.filter(c => c.decision === "accept").length} accepted, ${cands.filter(c => c.decision === "pending").length} pending; learning agenda: ${added} changes`);
