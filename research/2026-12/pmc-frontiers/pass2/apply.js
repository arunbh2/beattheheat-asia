#!/usr/bin/env node
// Second pass: writes the findings into the site's canonical records once the content check has run, exactly as the
// first pass does (../apply.js):
//  1. data/evidence/inbox/2026-12-pmc-frontiers-2.json, a named review batch for the Evidence map (accepted only when the
//     study's staged source passed; otherwise pending with the reason)
//  2. data/site/learning.json: dated "advanced" steps on the open questions this pass moves (each names passed sources)
//  3. data/site/growth.json: the matching "question-advanced" change for each step (build-data.js --check requires it)
// Re-running is safe; merging the pull request is the sign-off (data/evidence/README.md). No expert has reviewed these.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", "..");
const G = require(path.join(ROOT, "tools", "source-gate.js"));
const { S, PMC } = require("./studies.js");
const DATE = "2026-12-01", PR = Number(process.env.PR || 398);
const grade = s => s.result === "modelled result" ? "model" : "peer";
const cands = S.map(s => { const ok = G.passed(s.source);
  return { id: s.source, decision: ok ? "accept" : "pending", title: s.title, url: PMC(s.pmcid), first_author: s.by, venue: s.journal, date: String(s.year),
    review: ok ? { cycle: s.cycles.join(","), grade: grade(s), where: s.place, sample_size: s.sample, effect_size: /CI|%|°C|RR|r = /.test(s.uncertainty) ? s.uncertainty : "",
      finding: s.finding, limit: s.limits, outcome: s.outcomes.join(", "), result_kind: s.result, transfer: s.transfer }
      : { note: `waiting for the content check of ${s.source} (verify-sources.yml, 2026-12-pmc-frontiers-2)` } }; });
fs.writeFileSync(path.join(ROOT, "data", "evidence", "inbox", "2026-12-pmc-frontiers-2.json"), JSON.stringify({ week: "2026-12-pmc-frontiers-2",
  note: "Studies from the second pass of the PMC and Frontiers targeted evidence scan (research/2026-12/pmc-frontiers/pass2/), each read in full and checked in data/inbox/2026-12-pmc-frontiers-2 (one reused by its earlier id); reviewed in a Claude Code session; merging the pull request is the sign-off. No expert has reviewed these entries.",
  candidates: cands }, null, 1) + "\n");
// what this pass moves, never answers: [question, sources, note, growth title, people, cycle]
const STEPS = [
  ["q-outage-heat", ["pf2-tokyo-outage", "pf2-blackout-heat"], "After a typhoon cut power in hot weather in Tokyo, heat-illness ambulance transports about doubled for up to six days; a US model found a blackout during a heat wave more than doubled estimated heat deaths. Neither study is from a hot, low-water spell in South or Southeast Asia", "Power cuts in hot weather", ["older"], "energywater"],
  ["q-power-dependent", ["pf2-nursinghome-power"], "In Florida, nursing home residents who lost power after a hurricane had higher odds of dying within a week and a month; how many people in the region rely on powered devices is still not counted", "People who depend on power", ["older", "disability"], "energywater"],
  ["q-joint-alerts", ["pf2-hot-polluted"], "A global model found days that are both hot and polluted becoming more frequent, with India carrying by far the largest burden among the most affected countries; it does not test whether one joint warning protects people better", "Hot and polluted days", [], "clinic"],
  ["q-green-rents", ["pf2-green-gent"], "A scoping review of 15 studies, none from Asia, found longtime residents of greening, gentrifying neighbourhoods felt less welcome and often used new green space less; rents and moves in Asian cities remain unstudied", "Greening and who stays", [], "greendisplace"],
  ["q-cooling-access", ["pf2-ac-deficit", "pf2-ca-ac-svi"], "Household surveys in India and Indonesia show air conditioning concentrated among richer, urban, better-housed and better-educated households, with a projected cooling deficit for tens of millions of families; a California study finds ownership and vulnerability do not line up simply. Direct measures of who cannot afford to run cooling are still missing", "Who can afford to keep cool", [], "energypoverty"],
  ["q-heat-moves", ["pf2-pk-heat-migration"], "Over 21 years in rural Pakistan, heat stress increased long-term migration of men through lost income, while floods, which drew relief, did not; where people land is still not followed", "Heat and moving away", ["farmers", "excluded"], "displacement"],
  ["q-cool-refuge-access", ["pf2-cooling-centre-lab", "pf2-cooling-centre-reach"], "Two hours in a cool room lowered older adults' core temperature, but most of the benefit faded on return to the heat; only about half of heat-vulnerable areas in New York State were within walking distance of a cooling centre. Neither study is about people without secure housing in Asia", "Reaching a cool place", ["older", "excluded"], "displacement"],
  ["q-assisted-access", ["pf2-rome-isolation"], "In Rome, areas where a community programme kept in touch with isolated people over 80 had fewer excess deaths in heat waves than comparable areas; the comparison is ecological, not a trial", "Keeping in touch with people living alone", ["older"], "clinic"],
  ["q-child-diarrhoea", ["pf2-ph-diarrhoea"], "In Metro Manila, deaths from severe diarrhoea were higher in the hottest weeks; the study did not measure water, sanitation or rehydration, so how much they offset the risk is still unknown", "Heat and severe diarrhoea", ["mothers"], "poverty"],
  ["q-night-recovery", ["src-lk-makassar-settlements"], "Sensors in 12 informal settlements in Makassar showed chronic heat stress inside homes that weather stations underestimated; sleep and next-day work were not measured", "Heat inside informal homes", ["settlements"], "sleep"],
  ["q-uncounted", ["pf2-ph-heatwave-defs"], "In four Philippine cities, most of the heat risk to life came from high temperatures themselves rather than the extra effect of a heat wave, so counting only heat-wave deaths misses much of it", "Counting heat deaths", [], "invisible"],
];
const lf = path.join(ROOT, "data", "site", "learning.json");
let T = fs.readFileSync(lf, "utf8"), added = 0;
const J = o => JSON.stringify(o).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, "{ ").replace(/\}$/, " }");
const block = qid => { const a = T.indexOf(`{ "id": "${qid}",`); if (a < 0) throw new Error(`no question ${qid}`); const b = T.indexOf('\n  { "id": ', a + 1); return [a, b < 0 ? T.length : b]; };
const done = [];
for (const [qid, srcs, note] of STEPS) {
  if (!srcs.every(G.passed)) { console.log(`  held: ${qid} (source not passed yet)`); continue; }
  done.push(qid);
  const [a, b] = block(qid); let q = T.slice(a, b);
  if (q.includes(JSON.stringify(note))) continue;
  q = q.replace(/("status": )"[a-z]+"/, `$1"advanced"`).replace(/("history": \[.*)\]\,/, (m, h) => `${h}, ${J({ date: DATE, status: "advanced", note, records: srcs })}],`);
  T = T.slice(0, a) + q + T.slice(b); added++;
}
JSON.parse(T); fs.writeFileSync(lf, T);
// growth: one question-advanced change per step, inserted before the closing of the list
const gf = path.join(ROOT, "data", "site", "growth.json"); let g = fs.readFileSync(gf, "utf8"); let gAdded = 0;
for (const [qid, , note, title, people, loop] of STEPS) {
  if (!done.includes(qid)) continue; const id = `g-${qid}-${DATE}`; if (g.includes(`"id": "${id}"`)) continue;
  const e = { id, kind: "question-advanced", root: "evidence", added: DATE, pr: PR, question: qid, title, why: note + ".", places: ["region"], people, topics: [], event: { what: "Question advanced", date: DATE },
    review: "Moved by studies found in their sources by the content check; the question stays open.", links: [{ to: `loop:${loop}`, why: "The question sits on this cycle.", basis: "record" }],
    pages: [[`/evidence-map/#ev-${loop}`, "Evidence map"]], action: ["Open questions", "/evidence-map/"] };
  const i = g.trimEnd().lastIndexOf("]"); const j = g.slice(0, i).trimEnd();
  g = j + ",\n    " + JSON.stringify(e) + "\n  " + g.slice(i); gAdded++;
}
JSON.parse(g); fs.writeFileSync(gf, g);
console.log(`evidence map batch: ${cands.filter(c => c.decision === "accept").length} accepted, ${cands.filter(c => c.decision === "pending").length} pending; learning agenda: ${added} steps; growth: ${gAdded} changes`);
