#!/usr/bin/env node
// Common Shade: applies the AIDMI dossier claims that gate.js confirmed (batch 2026-12-aidmi). Safe to run again.
//   schools guide: a card under Schools and childcare on /actions/ settings (c-aidmi-schools)
//   learning agenda: a question on heat-intentional and heat-incidental measures in plans (c-aidmi-hap-incidental)
//   cotton page: one documented sentence on the crop pathway (c-aidmi-cotton-heatwaves); the page reads this batch
//   heat insurance: research/2026-12/heat-insurance/wave-c/records.json is gated by the insurance build itself
"use strict";
const fs = require("fs"), path = require("path");
const HERE = __dirname, ROOT = path.join(HERE, "..", "..", "..");
const OK = new Set(JSON.parse(fs.readFileSync(path.join(HERE, "confirmed.json"), "utf8")).map(c => c.id));
const done = [], skipped = [];
const step = (id, name, fn) => { if (OK.has(id)) { fn(); done.push(name); } else skipped.push(`${name} (${id} not confirmed)`); };
function ser(v, ind = "") { // same layout as tools/build-data.js
  const next = ind + "  ";
  if (Array.isArray(v)) { if (!v.length) return "[]"; if (v.every(x => x === null || typeof x !== "object")) { const one = JSON.stringify(v); if (one.length < 110) return one; }
    return "[\n" + v.map(x => next + ser(x, next)).join(",\n") + "\n" + ind + "]"; }
  if (v && typeof v === "object") { const ks = Object.keys(v); if (!ks.length) return "{}"; return "{\n" + ks.map(k => next + JSON.stringify(k) + ": " + ser(v[k], next)).join(",\n") + "\n" + ind + "}"; }
  return JSON.stringify(v);
}
step("c-aidmi-schools", "schools guide card", () => {
  const f = path.join(ROOT, "data", "core", "ACTION_SETTINGS.json"), A = JSON.parse(fs.readFileSync(f, "utf8")), s = A.find(x => x.id === "schools");
  if (s.cards.some(c => c.id === "schoolguide")) return;
  s.cards.splice(3, 0, { id: "schoolguide", status: "guidance", horizon: "before", title: "Heat guidance in the languages families read",
    what: "Put national heat guidance for schools into the local languages of teachers, parents and pupils, and share it before the hot season.",
    protects: "Pupils, teachers and the parents who decide whether children travel in the heat.", suits: "Education departments, school boards and the organisations that work with them.",
    who: ["schools", "nat", "community"], running: "Translation once, then a check each season that the guidance still matches the national version.",
    evidence: { text: "India's heatwave guidelines for schools have been redesigned and translated into Gujarati, Hindi, Marathi and Punjabi, with English, by an Ahmedabad-based institute.",
      source: { label: "All India Disaster Mitigation Institute (AIDMI): heatwave guidelines for schools", url: "https://aidmi.org/heatwave-preparedness/" } },
    stops: "Guidance that reaches head teachers but not parents, or that arrives after the heat.", worksIf: ["It is in the languages people read at home", "Schools receive it before the hot season"], lever: "keepinschool" });
  fs.writeFileSync(f, ser(A) + "\n");
});
step("c-aidmi-hap-incidental", "learning question", () => {
  const f = path.join(ROOT, "data", "site", "learning.json"); let s = fs.readFileSync(f, "utf8"); if (s.includes('"q-hap-intentional"')) return;
  const at = s.lastIndexOf("\n ]");
  s = s.slice(0, at) + `,\n  { "id": "q-hap-intentional", "loop": "reactive", "status": "open",
    "history": [{ "date": "2026-12-05", "status": "open", "note": "Opened on the learning agenda" }],
    "q": "Which measures in heat action plans were designed for heat, and do they reach the people most exposed more than measures folded in from other programmes?",
    "have": "A 2026 analysis by NRDC India argues that most plans lean on heat-incidental measures, such as tree planting, water kiosks and shade built for other reasons, rather than measures designed around who bears the heat. No study comparing who each kind reaches was found.",
    "could": "Sort each measure in a few cities' plans by whether it was designed for heat, then compare who it reached in one hot season.", "scale": "Illustrative: three cities, one hot season" }` + s.slice(at);
  fs.writeFileSync(f, s);
});
step("c-aidmi-cotton-heatwaves", "cotton crop pathway", () => {
  const f = path.join(ROOT, "tools", "cotton-heat-text.js"); let s = fs.readFileSync(f, "utf8"); if (s.includes("c-aidmi-cotton-heatwaves")) return;
  const old = 'and rain at harvest damages fibre.", claims: ["c-bista", "c-icar-window", "c-icar-rain"] }';
  if (!s.includes(old)) throw new Error("cotton-heat-text.js: the crop pathway passage has changed; place the sentence by hand");
  s = s.replace(old, 'and rain at harvest damages fibre. In a survey of cotton farmers in Gujarat and Maharashtra, nearly 90% reported heatwaves every year or every one to three years, and heatwaves were often linked to crop losses.", claims: ["c-bista", "c-icar-window", "c-icar-rain", "c-aidmi-cotton-heatwaves"] }');
  fs.writeFileSync(f, s);
});
console.log(`applied: ${done.join("; ") || "none"}${skipped.length ? `\nskipped: ${skipped.join("; ")}` : ""}`);
