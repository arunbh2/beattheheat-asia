#!/usr/bin/env node
// The Signals record for Nepal's 2026 national action plan on extreme heat and drought, from the GHHIN South Asia Hub report
// (w3a-ghhin-np) and, where it opened, the authority's own page (rq-np-plan-2026). Refuses terms the check did not find.
// Run node tools/signals-sync.js after.   node research/2026-12/review-queue/signals.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const { SOURCES } = require("./claims.js"), T = id => SOURCES.find(s => s.id === id).terms;
const F = path.join(ROOT, "data", "site", "signals.json"), S = JSON.parse(fs.readFileSync(F, "utf8"));
const rep = "w3a-ghhin-np", plan = "rq-np-plan-2026", own = G.found(plan, T(plan));
if (!G.found(rep, T(rep))) { console.error("Nothing written: terms not all found on " + rep); process.exit(1); }
const src = (id, key, type) => { const s = G.get(id); return { id: key, type, label: `${s.publisher}, ${s.title}`, url: s.url }; };
const [NAME, SECTORS, FIN, FIRST, AA] = T(rep);
const R = { group: "year", review: { reviewed: "2026-12-22", due: "2027-03-22" }, id: "sig-nepal-heat-drought-plan-2026", kind: "commitment", date: "2026",
  title: "Nepal adopts a national action plan on extreme heat and drought",
  summary: "Nepal's disaster management authority issued a 2026 national action plan for preparing for, acting ahead of and responding to extreme heat and drought. A GHHIN South Asia Hub report describes it as wider than the first federal heat plan of 2024, with actions for health, education, infrastructure and agriculture, and says it gives limited guidance on dedicated financing.",
  who: "National Disaster Risk Reduction and Management Authority, Nepal", places: ["nepal"], levers: ["hap"], where: "Nepal",
  next: "Money set aside for the plan's heat actions, and provinces and municipalities carrying them out before the 2027 hot season.",
  relevance: { basis: "explicit" }, read: "/plan/national/",
  sources: [src(rep, "src", "secondary"), ...(own ? [src(plan, "plan", "original")] : [])],
  deliverables: [{ id: "d-plan", what: "A national action plan for extreme heat and drought, 2026", type: "plan",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2026", note: "Issued by the authority in 2026; the exact date was not found in the sources checked",
      evidence: [{ source: "src", establishes: "The report names the plan, its sectors and what it leaves open.", terms: [NAME, SECTORS, FIN, FIRST] }, ...(own ? [{ source: "plan", establishes: "The authority lists the plan among its publications.", terms: T(plan) }] : [])] }],
    unknown: ["A budget for the plan's heat actions: not found in the sources checked", "Action taken under it in a province or municipality: not found in the sources checked"], next: "A budget line, or a municipality reporting what it did." },
  { id: "d-anticipatory", what: "A national framework for anticipatory action covering nine hazards, extreme heat and heatwaves among them", type: "plan",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2026", note: "Published in 2026", evidence: [{ source: "src", establishes: "The report names the framework and its hazards.", terms: [AA] }] }],
    unknown: ["Whether a heat trigger has been set or used: not found in the sources checked"], next: "A heat trigger agreed, with who acts and who pays." }] };
const i = S.signals.findIndex(x => x.id === R.id); if (i >= 0) S.signals[i] = R; else S.signals.push(R);
fs.writeFileSync(F, JSON.stringify(S, null, 1) + "\n");
console.log(`${i >= 0 ? "updated" : "added"} ${R.id}${own ? " with the authority's own page" : ", from the report only"}`);
