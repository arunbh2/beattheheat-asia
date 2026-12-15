#!/usr/bin/env node
// Common Shade: puts the Maharashtra partners' heat and water work on the Akola, Jalgaon and Nanded city pages (the
// owner's request and authorisation of 15 December 2026, recorded in README.md).
//   - adds Krushi Vikas and Sanskriti Samvardhan Mandal to data/core/ORGANISATIONS.json, each described only in words
//     its own page holds (batch 2026-12-maharashtra-partners), and only once that page passed the source check
//   - lists the partners in each city's `orgs` (data/core/CITY_PROFILES.json)
//   - adds `work` to each city: what the partners are doing there, as the owner described it, with that basis stated
//     (no published account of the joint work was found), and any published trace that passed the check
// Writes through ser() from tools/build-data.js, so each file keeps its format. Safe to run again.
//   node research/2026-12/maharashtra-partners/patch.js [--dry-run]
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const G = require("../../../tools/source-gate.js");
const DRY = process.argv.includes("--dry-run");
const src = fs.readFileSync(path.join(ROOT, "tools", "build-data.js"), "utf8");
const ser = new Function(src.slice(src.indexOf("function ser"), src.indexOf("\n}\n", src.indexOf("function ser")) + 3) + "; return ser;")();
const core = f => path.join(ROOT, "data", "core", f + ".json"), read = f => JSON.parse(fs.readFileSync(core(f), "utf8"));
const held = [], ok = (id, terms, who) => { if (G.found(id, terms)) return true; held.push(`${who}: ${id} (${terms.join("; ")})`); return false; };

// organisations added to the heat network: words from their own pages only
const NEW = [
  { gate: ["mp-krushivikas", ["Secure water. Resilient farms. Dignified livelihoods.", "Nature-based Solutions", "Malkapur"]],
    rec: { id: "krushivikas", role: "ground", name: "Krushi Vikas (Krushi Vikas va Gramin Prashikshan Sanstha)", url: "https://www.krushivikas.org/",
      does: "A Maharashtra organisation with its head office in Malkapur, Buldhana district. Its own site describes its work as secure water, resilient farms and dignified livelihoods, including renewable energy and nature-based solutions. With AIDMI and Practical Action it works on extreme heat and water stress in Akola and Jalgaon.",
      levers: ["greencity", "keepgreen", "soilwater"] } },
  { gate: ["mp-ssm", ["Sanskriti Samvardhan Mandal", "Nanded", "1959", "to promote education at grass root level"]],
    rec: { id: "ssm", role: "ground", name: "Sanskriti Samvardhan Mandal (SSM)", url: "https://ssmandal.net/about-us/",
      does: "A Nanded district organisation, founded in 1959 to promote education at the grassroots. With AIDMI and Practical Action it works on extreme heat and water stress in Nanded.",
      levers: ["greencity", "keepgreen"] } }
];

// the joint work, as the owner described it on 15 December 2026 (README.md); the same words for each city but the partners
const WORK = (city, partners) => `${partners} are working on extreme heat and water stress in ${city} through community-led, nature-based solutions. The work brings together municipal institutions, local organisations and communities to identify and develop responses suited to the place, such as shaded public spaces, greening and rainwater harvesting, alongside the questions that decide whether a measure lasts: water availability, maintenance, local ownership and the resources needed to keep it working.`;
const NOTE = "A new project, described to Common Shade by the partners in December 2026, so no published account of it is in the sources read yet.";
const P3 = third => `AIDMI (All India Disaster Mitigation Institute), Practical Action and ${third}`;
const KV = "Krushi Vikas (Krushi Vikas va Gramin Prashikshan Sanstha)", SSM = "Sanskriti Samvardhan Mandal (SSM)";
const CITY = {
  akola: { name: "Akola", partners: P3(KV), orgs: ["aidmi", "practicalaction", "krushivikas"],
    trace: [{ id: "mp-aidmi-akola-roof", terms: ["Cool Roof Coating at Shelter Home, Akola, Maharashtra", "heat-reflective cool roof coating", "improve indoor thermal comfort for shelter residents"],
      text: "AIDMI has published a call for quotations to coat the roof of a shelter home in Akola with a heat-reflective cool roof coating, to improve indoor comfort for its residents.",
      label: "AIDMI, 2026: Call for Quotations: Cool Roof Coating at Shelter Home, Akola, Maharashtra" }] },
  jalgaon: { name: "Jalgaon", partners: P3(KV), orgs: ["aidmi", "practicalaction", "krushivikas"], trace: [] },
  nanded: { name: "Nanded", partners: P3(SSM), orgs: ["aidmi", "practicalaction", "ssm"], trace: [] }
};

const ORGS = read("ORGANISATIONS"), PROF = read("CITY_PROFILES");
const have = new Set(ORGS.map(o => o.id));
for (const n of NEW) {
  if (!ok(n.gate[0], n.gate[1], n.rec.id)) continue;
  const i = ORGS.findIndex(o => o.id === n.rec.id);
  if (i >= 0) ORGS[i] = n.rec; else ORGS.push(n.rec);
  have.add(n.rec.id);
}
for (const [id, c] of Object.entries(CITY)) {
  const p = PROF.find(x => x.id === id); if (!p) throw new Error("no city profile: " + id);
  const orgs = c.orgs.filter(o => have.has(o));
  c.orgs.filter(o => !have.has(o)).forEach(o => held.push(`${id}: ${o} not in the heat network yet`));
  p.orgs = [...new Set([...(p.orgs || []), ...orgs])];
  const trace = c.trace.filter(t => ok(t.id, t.terms, id)).map(t => ({ text: t.text, src: { label: t.label, url: G.get(t.id).url } }));
  p.work = Object.assign({ text: WORK(c.name, c.partners), note: NOTE }, trace.length ? { trace } : {});
}
if (held.length) console.log("held until the source check confirms them:\n  " + held.join("\n  "));
// the heat network's side (both deliver work on the ground) and reviewed facets (place from the description's own words)
const FS = core("ORG_SIDE"), FE = path.join(__dirname, "..", "..", "2026-11", "heat-network", "facets-edits.json");
const SIDE = JSON.parse(fs.readFileSync(FS, "utf8")), EDIT = JSON.parse(fs.readFileSync(FE, "utf8"));
const FACET = { krushivikas: { countries: ["IN"], why: "its own site names its head office in Malkapur, Maharashtra" },
  ssm: { countries: ["IN"], why: "its own site describes it as a Nanded district organisation" } };
// Practical Action's places, as the owner set them out on 15 December 2026: global work (Asia, Africa, Latin America); in Asia,
// India, Nepal, Bangladesh, Sri Lanka, Vietnam, Indonesia, the Philippines and Singapore
EDIT.practicalaction = { countries: ["IN", "NP", "BD", "LK", "VN", "ID", "PH", "SG"], scale: "global",
  why: "works across Asia, Africa and Latin America; in Asia, in India, Nepal, Bangladesh, Sri Lanka, Vietnam, Indonesia, the Philippines and Singapore, as the owner set out (December 2026)" };
for (const id of Object.keys(FACET)) if (have.has(id) && ORGS.some(o => o.id === id)) { SIDE[id] = "supply"; EDIT[id] = FACET[id]; }
if (!DRY) { fs.writeFileSync(core("ORGANISATIONS"), ser(ORGS) + "\n"); fs.writeFileSync(core("CITY_PROFILES"), ser(PROF) + "\n"); fs.writeFileSync(FS, JSON.stringify(SIDE, null, 2) + "\n"); fs.writeFileSync(FE, JSON.stringify(EDIT, null, 1) + "\n"); }
console.log(`${DRY ? "would write" : "wrote"}: ${Object.keys(CITY).map(id => `${id} (${PROF.find(x => x.id === id).orgs.join(", ")})`).join("; ")}`);
