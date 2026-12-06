#!/usr/bin/env node
// Common Shade: adds Akola, Nanded and Jalgaon (Maharashtra's dry interior: Vidarbha, Marathwada, Khandesh) as covered
// cities (briefs/three-cities-el-nino-news-prompt.md, approved by the owner on 6 December 2026). Writes their rows in
// data/core/LIVE_CITIES.json and data/core/CITY_PROFILES.json through ser() from tools/build-data.js, so each file keeps
// its format. Every sentence names the staged source (batch 2026-11-city-heat, research/2026-11/city-heat/stage.js) and
// the terms it rests on; a sentence is written only when tools/source-gate.js found every term. A thin record is
// published thin (the owner's decision): what was not found is said, never filled. Safe to run again.
//   node research/2026-12/maharashtra-cities/patch.js [--dry-run]
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const G = require("../../../tools/source-gate.js");
const DRY = process.argv.includes("--dry-run");
const src = fs.readFileSync(path.join(ROOT, "tools", "build-data.js"), "utf8");
const ser = new Function(src.slice(src.indexOf("function ser"), src.indexOf("\n}\n", src.indexOf("function ser")) + 3) + "; return ser;")();
const core = f => path.join(ROOT, "data", "core", f + ".json"), read = f => JSON.parse(fs.readFileSync(core(f), "utf8"));

const held = [];
const ref = id => { const s = G.get(id); if (!s) throw new Error("not staged: " + id); return { label: `${s.publisher}, ${s.year}: ${s.title}`, url: s.url }; };
// a line: [text, [[source id, [terms]], ...]]; kept only when every term was found
const keep = (line, who) => { const miss = line[1].filter(([id, t]) => !G.found(id, t)); if (miss.length) { held.push(`${who}: ${miss.map(([id, t]) => `${id} (${t.join("; ")})`).join(", ")}`); return null; } return line; };
const T = {
  sdma: ["ch-mh-sdma", ["Maharashtra State Heat Action Plan 2024", "Vidarbha, Marathwada, and Khandesh", "15 districts"]],
  planAkola: ["ch-mh-plan", ["2024", "अकोला"]], planNanded: ["ch-mh-plan", ["2024", "नांदेड"]],
  orange: ["ch-akl-orange", ["Akola", "46.9", "Orange alert"]], s144: ["ch-akl-144", ["Section 144", "47.2"]],
  cases: ["ch-akl-cases", ["350", "Akola", "outdoor workers"]], sop: ["ch-akl-sop", ["Standard Operating Procedures", "15 high heat-risk districts"]],
  nrdc: ["ch-ned-nrdc", ["Nanded", "Jalgaon", "2016"]], toi: ["ch-ned-2016", ["Nanded", "heat action plan"]],
  lakes: ["ch-ned-lakes", ["35 lakes", "Nanded"]], villages: ["ch-ned-villages", ["114 Villages", "Nanded"]],
  cap: ["ch-jlg-cap", ["Jalgaon", "Heat Action Plan", "general board"]], cap40: ["ch-jlg-cap", ["40°C"]], capSet: ["ch-jlg-cap", ["informal settlements"]],
  j46: ["ch-jlg-46", ["46 degrees", "banana"]], jill: ["ch-jlg-illness", ["Jalgaon", "heat-related illnesses"]],
};
const IMD = { label: "India Meteorological Department", url: "https://mausam.imd.gov.in/" };
const CITIES = [
  { live: { id: "akola", name: "Akola", country: "India", state: "Maharashtra", lat: 20.7, lon: 77.0, warn: IMD },
    tagline: ["A town in Vidarbha's dry interior, where summer heat above 45 °C brings orange alerts and heat stroke cases.", [T.orange, T.cases]],
    heat: "Mostly dry heat.",
    hap: { status: "none", lines: [
      ["No city heat action plan for Akola was found in the sources read.", []],
      ["Akola is among the districts named in the Maharashtra State Heat Action Plan 2024, which covers 15 districts across Vidarbha, Marathwada and Khandesh.", [T.sdma, T.planAkola]],
      ["In April 2026 the state government issued standard operating procedures for its 15 high heat-risk districts.", [T.sop]],
      ["In May 2024, as temperatures rose, the district administration imposed orders under Section 144, citing the risk of heat stroke.", [T.s144]]] },
    loops: [{ id: "clinic", line: ["In May 2026 more than 350 cases of heatstroke and heat-related illness were reported across Akola and Amravati, with outdoor workers among the worst affected.", [T.cases]] }],
    orgs: [], risk: ["workers"] },
  { live: { id: "nanded", name: "Nanded", country: "India", state: "Maharashtra", lat: 19.15, lon: 77.31, warn: IMD },
    tagline: ["A Marathwada city where summer heat arrives as lakes and dams run low.", [T.lakes]],
    heat: "Mostly dry heat.",
    hap: { status: "none", lines: [
      ["No current city heat action plan for Nanded was found in the sources read.", []],
      ["In March 2016 a heat action plan was launched for Nagpur and neighbouring cities and districts, Nanded among them; whether it is still in use was not found.", [T.nrdc, T.toi]],
      ["Nanded is among the districts named in the Maharashtra State Heat Action Plan 2024.", [T.sdma, T.planNanded]]] },
    loops: [{ id: "pumping", line: ["In May 2024 around 35 lakes in Nanded district had dried up completely and 114 villages faced water scarcity, after low rainfall the year before.", [T.lakes, T.villages]] }],
    orgs: [], risk: [] },
  { live: { id: "jalgaon", name: "Jalgaon", country: "India", state: "Maharashtra", lat: 21.0, lon: 75.56, warn: IMD },
    tagline: ["A Khandesh city whose new climate action plan proposes passing a heat action plan.", [T.cap]],
    heat: "Mostly dry heat.",
    hap: { status: "building", lines: [
      ["The Jalgaon Climate Action Plan, published in August 2026 by the Jalgaon City Municipal Corporation with Mahila Housing Trust, recommends that the city formulate an urban heat action plan and pass it through the municipal general board.", [T.cap]],
      ["It records a rise in the number of days above 40 °C.", [T.cap40]],
      ["In 2016 Jalgaon was among the places named for heat action plans modelled on Nagpur's.", [T.nrdc]]] },
    loops: [
      { id: "clinic", line: ["In May 2026, with temperatures at 46 °C, local reports described heat-related illnesses and deaths as rising in Jalgaon.", [T.jill, T.j46]] },
      { id: "farmdebt", line: ["The same heat damaged banana crops around the city, local reports said.", [T.j46]] }],
    orgs: ["mht"], risk: ["settlements"] },
];

const LIVE = read("LIVE_CITIES"), PROF = read("CITY_PROFILES");
for (const c of CITIES) {
  const id = c.live.id;
  const tag = keep(c.tagline, id + " tagline");
  const lines = c.hap.lines.map(l => keep(l, id + " plan")).filter(Boolean);
  const srcIds = [...new Set(lines.flatMap(l => l[1].map(r => r[0])))];
  const loops = c.loops.map(l => { const k = keep(l.line, id + " " + l.id); return k && { id: l.id, why: k[0], src: ref(k[1][0][0]) }; }).filter(Boolean);
  const prof = { id, tagline: tag ? tag[0] : `A city in Maharashtra's dry interior.`, heat: c.heat,
    hap: { status: c.hap.status, text: lines.map(l => l[0]).join(" "), sources: srcIds.map(ref) },
    loops, orgs: c.orgs, examples: [], risk: c.risk };
  if (!LIVE.some(x => x.id === id)) LIVE.push(c.live);
  const i = PROF.findIndex(x => x.id === id); if (i < 0) PROF.push(prof); else PROF[i] = prof;
}
if (held.length) console.log("held back (terms not found):\n  " + held.join("\n  "));
if (DRY) { console.log(JSON.stringify(PROF.slice(-3), null, 1)); process.exit(0); }
fs.writeFileSync(core("LIVE_CITIES"), ser(LIVE) + "\n"); fs.writeFileSync(core("CITY_PROFILES"), ser(PROF) + "\n");
console.log(`wrote ${CITIES.length} cities into LIVE_CITIES and CITY_PROFILES`);
