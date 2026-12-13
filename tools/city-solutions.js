// Common Shade: the bridge from a city's documented issues to the solutions library and the planning workbook
// (Phase 3, December 2026). One deterministic projection, built from data only, shared by the city pages
// (tools/build-static.js), the library (tools/build-solutions.js) and the planner (script.js reads the JSON file):
//
//   city profile loop (CITY_PROFILES[].loops, with its own reason and source)
//     -> curated options for that cycle (LOOP_SOLUTIONS[loop].items, editorial order and reason)
//     -> only records the library publishes (tools/solution-records.js, the same gate as the cards)
//     -> each record's own levers, kept only where the planner has that action (LEVERS)
//
// Nothing is inferred from climate, place, organisations or text. A city's options are the union of its cycles'
// options, first seen first, each record once with every path that reached it. No score, no ranking.
// The integrity report names any gap; a reference that does not resolve stops the build.
"use strict";
const crypto = require("crypto"), fs = require("fs"), path = require("path"), vm = require("vm");
const SR = require("./solution-records.js");
const ROOT = path.join(__dirname, "..");
const FILE = path.join(ROOT, "solutions", "city-options.json");
const REPORT = path.join(ROOT, "research", "2026-12", "city-plan", "integrity.json");

// a full first sentence, never a cut at an arbitrary length
const sentence = t => { const s = String(t || "").replace(/\s+/g, " ").trim(); const m = s.match(/^.+?[.;](?=\s|$)/); return (m ? m[0] : s).replace(/;$/, "."); };

function data() {
  const c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8") + ";this.X={LOOPS,LEVERS,LOOP_SOLUTIONS,LIVE_CITIES}", c);
  const X = c.X; X.CITY_PROFILES = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", "CITY_PROFILES.json"), "utf8"));
  return X;
}

// D: { CITY_PROFILES, LOOPS, LEVERS, LOOP_SOLUTIONS, LIVE_CITIES }; pub: [{ id, name, type, label, rec }]
function build(D, pub) {
  const loopById = Object.fromEntries(D.LOOPS.map(l => [l.id, l])), leverIds = new Set(D.LEVERS.map(v => v.id));
  const liveById = Object.fromEntries(D.LIVE_CITIES.map(c => [c.id, c]));
  const pubById = Object.fromEntries(pub.map(p => [p.id, p]));
  const errors = [], gaps = [];
  // every record the library publishes, with only the planner's actions
  const solutions = {};
  pub.forEach(p => {
    const lv = (p.rec.levers || []).filter(id => leverIds.has(id));
    const bad = (p.rec.levers || []).filter(id => !leverIds.has(id));
    if (bad.length) gaps.push({ kind: "lever-not-in-planner", file: "research/2026-10/*_solutions.json", id: p.id, levers: bad });
    const firstSrc = (() => { const e = (p.rec.evidence || []).find(x => x && x.source && SR.live(x.source.url)); return e ? { label: e.source.label || e.source.url, url: e.source.url } : null; })();
    solutions[p.id] = { name: p.name, type: p.type, kind: p.label, levers: lv, what: sentence(SR.T(p.rec.mechanism)), limit: sentence(SR.T(p.rec.stops_it)), src: firstSrc };
  });
  // the curated options for each cycle, as the library publishes them
  const loopOpts = {};
  Object.entries(D.LOOP_SOLUTIONS).forEach(([lid, x]) => {
    if (!loopById[lid]) errors.push({ kind: "loop-solutions-unknown-cycle", file: "data/core/LOOP_SOLUTIONS.json", id: lid });
    loopOpts[lid] = [];
    (x.items || []).forEach(i => {
      if (!pubById[i.id]) { errors.push({ kind: "option-not-published", file: "data/core/LOOP_SOLUTIONS.json", id: `${lid}/${i.id}` }); return; }
      if (loopOpts[lid].some(o => o.id === i.id)) { gaps.push({ kind: "option-listed-twice-in-cycle", file: "data/core/LOOP_SOLUTIONS.json", id: `${lid}/${i.id}` }); return; }
      loopOpts[lid].push({ id: i.id, why: i.why || "" });
    });
  });
  const cities = {}, reach = new Set(); let collapsed = 0;
  D.CITY_PROFILES.forEach(cp => {
    const c = liveById[cp.id];
    if (!c) { errors.push({ kind: "profile-without-city", file: "data/core/CITY_PROFILES.json", id: cp.id }); return; }
    const loops = [], seen = [];
    (cp.loops || []).forEach(x => {
      const l = loopById[x.id];
      if (!l) { errors.push({ kind: "city-cycle-unknown", file: "data/core/CITY_PROFILES.json", id: `${cp.id}/${x.id}` }); return; }
      const opts = (loopOpts[x.id] || []).map(o => o.id);
      if (!D.LOOP_SOLUTIONS[x.id]) gaps.push({ kind: "cycle-without-options", file: "data/core/LOOP_SOLUTIONS.json", id: `${cp.id}/${x.id}` });
      opts.forEach(id => { if (seen.includes(id)) collapsed++; else seen.push(id); reach.add(id); });
      loops.push({ id: x.id, name: l.name, why: x.why || "", src: x.src && x.src.url ? { label: x.src.label || x.src.url, url: x.src.url } : null, options: opts });
    });
    if (!seen.length) gaps.push({ kind: "city-without-options", file: "data/core/CITY_PROFILES.json", id: cp.id });
    cities[cp.id] = { name: c.name, country: c.country, state: c.state || "", loops, options: seen };
  });
  const reasons = {};
  Object.entries(loopOpts).forEach(([lid, os]) => os.forEach(o => { (reasons[o.id] = reasons[o.id] || {})[lid] = o.why; }));
  const loops = Object.fromEntries(Object.keys(loopOpts).filter(id => loopById[id]).map(id => [id, { name: loopById[id].name, options: loopOpts[id].map(o => o.id) }]));
  const body = { cities, loops, reasons, solutions };
  const version = crypto.createHash("sha1").update(JSON.stringify(body)).digest("hex").slice(0, 12);
  const noAction = Object.keys(solutions).filter(id => !solutions[id].levers.length);
  const report = {
    cities: Object.keys(cities).length,
    cities_with_options: Object.values(cities).filter(c => c.options.length).length,
    linked_cycles: new Set(Object.values(cities).flatMap(c => c.loops.map(l => l.id))).size,
    published_options: Object.keys(solutions).length,
    reachable_from_cities: reach.size,
    duplicate_paths_collapsed: collapsed,
    single_lever: Object.values(solutions).filter(s => s.levers.length === 1).length,
    several_levers: Object.values(solutions).filter(s => s.levers.length > 1).length,
    no_valid_action: noAction,
    errors, gaps
  };
  return { manifest: Object.assign({ format: "common-shade-city-options", version }, body), report };
}

let memo = null;
function get() {
  if (memo) return memo;
  memo = build(data(), SR.published());
  if (memo.report.errors.length) throw new Error("city-solutions: references that do not resolve:\n" + memo.report.errors.map(e => `  ${e.kind}: ${e.id} (${e.file})`).join("\n"));
  return memo;
}
function write() {
  const { manifest, report } = get();
  fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.mkdirSync(path.dirname(REPORT), { recursive: true });
  const j = JSON.stringify(manifest) + "\n", r = JSON.stringify(report, null, 1) + "\n";
  if (!fs.existsSync(FILE) || fs.readFileSync(FILE, "utf8") !== j) fs.writeFileSync(FILE, j);
  if (!fs.existsSync(REPORT) || fs.readFileSync(REPORT, "utf8") !== r) fs.writeFileSync(REPORT, r);
  console.log(`city options: ${report.cities} cities (${report.cities_with_options} with options), ${report.linked_cycles} cycles, ${report.reachable_from_cities} of ${report.published_options} published options reachable, ${report.duplicate_paths_collapsed} repeated paths collapsed, ${report.single_lever} single-action and ${report.several_levers} several-action options, ${report.no_valid_action.length} with no action, ${report.gaps.length} gaps`);
  return manifest;
}
// the address of a city view in the library, built from validated ids only
const libraryUrl = (city, loop, id) => { const q = new URLSearchParams(); if (city) q.set("city", city); if (loop) q.set("loop", loop); return `/solutions/${q.toString() ? "?" + q : ""}${id ? "#" + id : ""}`; };
const reviewUrl = (city, loop, ids, library) => { const q = new URLSearchParams(); if (city) q.set("city", city); if (loop) q.set("loop", loop); if (ids && ids.length) q.set("ids", ids.join(",")); if (library && library.length) q.set("library", library.join(",")); return `/plan/#review-solutions${q.toString() ? "?" + q.toString().replace(/%2C/g, ",") : ""}`; };
module.exports = { build, get, write, data, libraryUrl, reviewUrl, sentence, FILE };
if (require.main === module) { write(); console.log(JSON.stringify(get().report, null, 1)); }
