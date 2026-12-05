#!/usr/bin/env node
// Common Shade: applies wave 2 of the research ecosystem work, only for claims in confirmed.json (gate.js).
//   node research/2026-12/research-ecosystem-2/apply.js
// map: a primary-reporting source on the smog consequence (c-ozone); a "Watch for" line on fans by climate (c-fan-*)
// learning agenda: a question on heat action plan outcomes beyond Ahmedabad (c-q-hap)
// Signals: the Climate and Health Funders Coalition commitment (c-chfc, c-chfc-awards)
// heat network: Prayas and IIT Kharagpur (c-hn-*), then research/2026-11/heat-network/apply.js
// Tool Finder records sit in research/2026-11/heat-tools/additions-research-ecosystem.json, gated by the same file.
// Safe to run again: each step looks for what it would add before adding it.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const HERE = __dirname, ROOT = path.join(HERE, "..", "..", ".."), CORE = path.join(ROOT, "data", "core"), HN = path.join(ROOT, "research", "2026-11", "heat-network");
const J = f => JSON.parse(fs.readFileSync(f, "utf8"));
const OK = new Set(J(path.join(HERE, "confirmed.json")).map(c => c.id));
const { sources } = require("./claims.js"), S = Object.fromEntries(sources.map(s => [s.key, s]));
function ser(v, ind = "") { // same layout as tools/build-data.js
  const next = ind + "  ";
  if (Array.isArray(v)) {
    if (!v.length) return "[]";
    if (v.every(x => x === null || typeof x !== "object")) { const one = JSON.stringify(v); if (one.length < 110) return one; }
    return "[\n" + v.map(x => next + ser(x, next)).join(",\n") + "\n" + ind + "]";
  }
  if (v && typeof v === "object") { const ks = Object.keys(v); if (!ks.length) return "{}"; return "{\n" + ks.map(k => next + JSON.stringify(k) + ": " + ser(v[k], next)).join(",\n") + "\n" + ind + "}"; }
  return JSON.stringify(v);
}
const done = [], skipped = [];
const step = (claims, name, fn) => { if (claims.every(c => OK.has(c))) { fn(); done.push(name); } else skipped.push(`${name} (${claims.filter(c => !OK.has(c)).join(", ")} not confirmed)`); };

// map: smog consequence and the affordable-cooling lever's watch
const CF = path.join(CORE, "CONSEQUENCES.json"), LF = path.join(CORE, "LEVERS.json");
const CONS = J(CF), LEV = J(LF);
step(["c-ozone"], "smog source", () => {
  const c = CONS.find(x => x.id === "smog");
  if (!c.sources.some(s => s.url === S["oz-dte"].url)) c.sources.push({ label: "Down To Earth, 2026: IIT Kharagpur study of heatwaves and ozone exposure in India in 2024 (npj Clean Air)", url: S["oz-dte"].url });
});
step(["c-fan-model", "c-fan-review"], "fan watch", () => {
  const v = LEV.find(x => x.id === "affordablecool");
  if (!v.watch.some(w => /disagree/.test(w.text))) v.watch.push({
    text: "Studies disagree on when fans stop helping. A 2021 model of 108 cities found fans alone would often have worsened heat stress in northern India and Pakistan, where heat is dry. A 2024 review argues that above 35 °C fans do too little to lower body temperature, especially for older adults. Neither is a trial in homes.",
    sources: [
      { label: "Jay et al., 2021: electric fan use for cooling during hot weather, a biophysical modelling study (The Lancet Planetary Health)", url: "https://europepmc.org/article/MED/34119011" },
      { label: "The University of Sydney, 2021: air conditioning unnecessary in majority of heatwave conditions globally", url: S["fan-usyd2021"].url },
      { label: "Meade et al., 2024: a critical review of electric fans as a personal cooling intervention (The Lancet Planetary Health)", url: "https://europepmc.org/article/MED/38580427" }] });
});
fs.writeFileSync(CF, ser(CONS) + "\n"); fs.writeFileSync(LF, ser(LEV) + "\n");

// learning agenda (hand-formatted file: insert by text, never re-serialise)
step(["c-q-hap"], "learning question", () => {
  const f = path.join(ROOT, "data", "site", "learning.json"); let s = fs.readFileSync(f, "utf8");
  if (s.includes('"q-hap-outcomes"')) return;
  const q = { id: "q-hap-outcomes", loop: "reactive", status: "open" }, at = s.lastIndexOf("\n ]");
  const line = `,\n  { "id": "q-hap-outcomes", "loop": "reactive", "status": "open",
    "history": [{ "date": "2026-12-05", "status": "open", "note": "Opened on the learning agenda" }],
    "q": "Have heat action plans beyond Ahmedabad changed how many people fall ill or die in hot weather?",
    "have": "An evaluation of Ahmedabad's first heat action plan found fewer all-cause deaths on hot days after it began. A 2025 study of eight Indian cities' plans found heat framed mainly as a short disaster event, a framing its authors see as a barrier to plans that answer local conditions; no comparable health evaluation was found for those cities.",
    "could": "Compare deaths and hospital visits on hot days before and after a plan in several cities, with similar cities that have no plan yet.", "scale": "Illustrative: three to five cities, five summers of records" }`;
  void q; s = s.slice(0, at) + line + s.slice(at); fs.writeFileSync(f, s);
});

// Signals: one commitment record (signals-sync.js derives stage and history afterwards)
step(["c-chfc", "c-chfc-awards"], "CHFC signal", () => {
  const f = path.join(ROOT, "data", "site", "signals.json"), D = J(f), id = "sig-climate-health-funders-coalition-2025";
  if (D.signals.some(r => r.id === id)) return;
  D.signals.push({ id, group: "year", kind: "commitment", date: "2025-11-13",
    title: "A climate and health funders coalition that names extreme heat",
    summary: "Announced on 13 November 2025: a coalition of philanthropies commits $300 million over three years to solutions on climate and health, naming extreme heat among its priorities. On 9 November 2026 it reported $225 million awarded in its first year. How much reaches heat work in South and Southeast Asia is not stated.",
    who: "The Climate and Health Funders Coalition (philanthropies including The Rockefeller Foundation and Wellcome)",
    places: ["global"], levers: ["hap", "countdeaths"], stage: "", history: [],
    next: "Grants for heat work in South and Southeast Asia named in the coalition's reporting.",
    sources: [
      { id: "chfc-launch", type: "original", label: "Wellcome, 2025: global philanthropies commit $300 million to accelerate solutions on climate and health", url: S["chfc-launch"].url },
      { id: "chfc-awards", type: "original", label: "Wellcome, 2026: Climate and Health Funders Coalition awards $225 million in first year", url: S["chfc-awards"].url }],
    where: "Global", relevance: { basis: "explicit" },
    deliverables: [{ id: "d-fund", what: "A $300 million climate and health fund over three years", type: "funding",
      milestones: [
        { id: "m-announced", step: "funding-announced", date: "2025-11-13", note: "$300 million announced over three years", amount: { disclosed: true, currency: "USD", value: "300 million" },
          evidence: [{ source: "chfc-launch", establishes: "The coalition's launch announcement gives the $300 million commitment and names extreme heat.", terms: ["300 million", "extreme heat"] }] },
        { id: "m-committed", step: "funding-committed", date: "2026-11-09", note: "$225 million reported as awarded in the first year", amount: { disclosed: true, currency: "USD", value: "225 million" },
          evidence: [{ source: "chfc-awards", establishes: "The coalition's first-year report gives $225 million awarded.", terms: ["225 million"] }] }],
      unknown: ["How much of the money is for heat: not stated", "How much is for South and Southeast Asia: not stated", "Money paid out and spent: not verified"],
      next: "Grants for heat work in South and Southeast Asia named in the coalition's reporting." }],
    review: { reviewed: "2026-12-05", due: "2027-03-05" } });
  fs.writeFileSync(f, JSON.stringify(D, null, 1) + "\n");
});

// heat network
const ORGS = J(path.join(CORE, "ORGANISATIONS.json")), SIDE = J(path.join(CORE, "ORG_SIDE.json"));
const edits = J(path.join(HN, "facets-edits.json")), deeper = J(path.join(HN, "depth-applied.json"));
const day = cp.execFileSync("git", ["log", "-1", "--format=%cs", "--", "data/inbox/2026-12-research-ecosystem-2/link-check.json"], { cwd: ROOT }).toString().trim();
const ADD = [
  { claim: "c-hn-prayas", id: "prayas", role: "research", side: "supply", name: "Prayas (Energy Group)", key: "hn-prayas", found: ["air-cooler", "Uttar Pradesh"],
    does: "Surveyed how households in Uttar Pradesh and Maharashtra cool their homes, and argues for efficiency in the fans and air coolers most homes rely on.",
    levers: ["affordablecool", "cleancool"], facets: { countries: ["IN"], type: "research", why: "the checked survey is from two Indian states" } },
  { claim: "c-hn-iitkgp", id: "iitkharagpur", role: "research", side: "supply", name: "Indian Institute of Technology Kharagpur", key: "oz-dte", found: ["IIT Kharagpur", "ozone"], link: "third",
    does: "Researchers linked ground-level ozone during India's 2024 heatwaves to deaths, in a study published in npj Clean Air, showing heat and air pollution working together.",
    levers: ["readyclinics"], facets: { countries: ["IN"], type: "research", why: "the checked report places the study in India" } }];
let changed = false;
for (const a of ADD) step([a.claim], "heat network: " + a.id, () => {
  if (ORGS.some(o => o.id === a.id)) return;
  ORGS.push({ id: a.id, role: a.role, name: a.name, url: S[a.key].url, does: a.does, levers: a.levers }); SIDE[a.id] = a.side;
  edits[a.id] = a.facets; deeper[a.id] = Object.assign({ was: "", url: S[a.key].url, checked: day, found: a.found, wasDoes: "", does: a.does }, a.link ? { link: a.link } : {}); changed = true;
});
if (changed) {
  fs.writeFileSync(path.join(CORE, "ORGANISATIONS.json"), ser(ORGS) + "\n");
  fs.writeFileSync(path.join(CORE, "ORG_SIDE.json"), ser(SIDE) + "\n");
  fs.writeFileSync(path.join(HN, "facets-edits.json"), JSON.stringify(edits, null, 1) + "\n");
  fs.writeFileSync(path.join(HN, "depth-applied.json"), JSON.stringify(deeper, null, 1) + "\n");
  const LINKDAY = cp.execFileSync("git", ["log", "-1", "--format=%cs", "--", path.join(HN, "url-check.json")], { cwd: ROOT }).toString().trim();
  cp.execFileSync("node", [path.join(HN, "apply.js"), LINKDAY], { stdio: "inherit", cwd: ROOT });
}
console.log(`applied: ${done.join("; ")}${skipped.length ? `\nskipped: ${skipped.join("; ")}` : ""}`);
