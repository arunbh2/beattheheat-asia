#!/usr/bin/env node
// Common Shade: applies the research ecosystem leads whose page passed the source check (every term found).
//   node research/2026-12/research-ecosystem/apply.js
// fix  -> new link and words for the record (recorded in depth-applied.json, so the heat network shows the check date)
//         and its facet correction in facets-edits.json
// add  -> a new record in ORGANISATIONS.json, its side in ORG_SIDE.json, its facets and its check date
// Anything that did not pass is listed in held.json with the terms that were missing, and changes nothing.
// Then it runs research/2026-11/heat-network/apply.js to rewrite ORG_FACETS.json. Safe to run again.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const HERE = __dirname, ROOT = path.join(HERE, "..", "..", ".."), CORE = path.join(ROOT, "data", "core"), HN = path.join(ROOT, "research", "2026-11", "heat-network");
const INBOX = path.join(ROOT, "data", "inbox", "2026-12-research-ecosystem");
const J = f => JSON.parse(fs.readFileSync(f, "utf8"));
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
const LC = J(path.join(INBOX, "link-check.json")), check = LC._terms || {};
const day = (() => { try { return cp.execFileSync("git", ["log", "-1", "--format=%cs", "--", path.join(INBOX, "link-check.json")], { cwd: ROOT }).toString().trim(); } catch (e) { return ""; } })() || new Date().toISOString().slice(0, 10);
const ORGS = J(path.join(CORE, "ORGANISATIONS.json")), SIDE = J(path.join(CORE, "ORG_SIDE.json"));
const edits = J(path.join(HN, "facets-edits.json")), deeper = J(path.join(HN, "depth-applied.json"));
const held = [], done = [];
for (const l of require("./leads.js")) {
  const id = l.fix || l.add, found = check[l.url] || {}, missing = l.expect.filter(t => found[t] !== true);
  if (missing.length) { held.push({ id, url: l.url, missing }); continue; }
  let o = ORGS.find(x => x.id === id);
  if (l.add && !o) { o = { id, role: l.role, name: l.name, url: l.url, does: l.does, levers: l.levers }; ORGS.push(o); SIDE[id] = l.side; }
  if (!o) { held.push({ id, url: l.url, missing: ["not an organisation id"] }); continue; }
  if (l.fix && !l.keepUrl && o.url !== l.url) {
    deeper[id] = { was: o.url, url: l.url, checked: day, found: l.expect, wasDoes: o.does, does: l.does || o.does };
    o.url = l.url; if (l.does) o.does = l.does;
  } else if (l.add) deeper[id] = Object.assign({ was: "", url: l.url, checked: day, found: l.expect, wasDoes: "", does: l.does }, l.link ? { link: l.link } : {});
  if (l.facets) { const f = Object.assign({}, l.facets); edits[id] = f; }
  done.push(id);
}
fs.writeFileSync(path.join(CORE, "ORGANISATIONS.json"), ser(ORGS) + "\n");
fs.writeFileSync(path.join(CORE, "ORG_SIDE.json"), ser(SIDE) + "\n");
fs.writeFileSync(path.join(HN, "facets-edits.json"), JSON.stringify(edits, null, 1) + "\n");
fs.writeFileSync(path.join(HN, "depth-applied.json"), JSON.stringify(deeper, null, 1) + "\n");
fs.writeFileSync(path.join(HERE, "held.json"), JSON.stringify(held, null, 1) + "\n");
console.log(`applied ${done.length}: ${done.join(", ")}\nheld ${held.length}${held.length ? ": " + held.map(h => `${h.id} (${h.missing.join("; ")})`).join(", ") : ""}`);
const LINKDAY = cp.execFileSync("git", ["log", "-1", "--format=%cs", "--", path.join(HN, "url-check.json")], { cwd: ROOT }).toString().trim();
cp.execFileSync("node", [path.join(HN, "apply.js"), LINKDAY], { stdio: "inherit", cwd: ROOT });
