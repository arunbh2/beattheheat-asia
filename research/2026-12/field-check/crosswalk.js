// Phase 5.4: the crosswalk from each claim to where it lands. Reads the claims registry and the words module
// (tools/field-check-text.js), finds every place a claim id is named, and writes CROSSWALK.md with the gate state of
// each claim (shown once the source check found its terms, held otherwise). Counted, never typed. Run after each
// source check: node research/2026-12/field-check/crosswalk.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const CL = require("./claims.js");
const SRC = require("./sources.js");
const T = require(path.join(ROOT, "tools/field-check-text.js"));
const G = require(path.join(ROOT, "tools/source-gate.js"));

// walk the words module, keeping the path to each `claims` list
const uses = {};
function walk(o, at) {
  if (Array.isArray(o)) return o.forEach((x, i) => walk(x, at + "[" + i + "]"));
  if (!o || typeof o !== "object") return;
  for (const [k, v] of Object.entries(o)) {
    if ((k === "claims" || k === "src") && Array.isArray(v)) v.filter(x => typeof x === "string").forEach(id => (uses[id] = uses[id] || []).push(at));
    else walk(v, at ? at + "." + k : k);
  }
}
walk(T, "");
// where each part of the words module is shown
const WHERE = [[/^PATHWAYS|^GENERAL/, "/plan/field-check/ (pathways, the first view and the sheet)"], [/^MAP/, "city and India atlas state pages (map panel)"], [/^AGRA/, "/plan/field-check/#agra"],
  [/^SAME/, "/wet-bulb-wall/#same-afternoon"], [/^MEASURES/, "/wet-bulb-wall/#measures"], [/^HAP/, "/resources/heat-action-plans/india/#read-an-action"]];
const where = p => (WHERE.find(([re]) => re.test(p)) || [, "other"])[1];
const docOf = c => SRC.DOCS.find(d => d.id === c.parent) || SRC.EXTRA.find(d => d.id === c.parent) || {};
const restricted = c => c.exports === false || docOf(c).exports === false;

const rows = CL.CLAIMS.map(c => {
  const u = uses[c.id] || [], shown = G.found(c.parent, c.terms);
  return { id: c.id, doc: c.doc, state: shown ? "shown" : "held", restricted: restricted(c), places: [...new Set(u.map(where))], paths: u, dest: c.dest || [] };
});
const unused = rows.filter(r => !r.paths.length);
const by = k => rows.reduce((o, r) => (o[r[k]] = (o[r[k]] || 0) + 1, o), {});
const out = ["# Crosswalk: claims to where they land", "",
  "Written by `crosswalk.js` from `claims.js` and `tools/field-check-text.js`. A claim is **shown** once the source check found every term it rests on (`found()` in `tools/source-gate.js`); otherwise **held**, and the line it supports is left out or replaced by Common Shade's named rule. **Restricted** claims rest on a document that may not travel in CC BY exports or AI feeds: they show on pages with credit and are kept out of llms-full.txt and the Markdown twins.", "",
  `Claims: ${rows.length}. ${Object.entries(by("state")).map(([k, v]) => `${k}: ${v}`).join("; ")}. Restricted: ${rows.filter(r => r.restricted).length}. Not used by any line (kept for the record and the destinations named in the registry): ${unused.length}.`, "",
  "| Claim | Doc | State | Restricted | Where it lands | Registry destination |", "|---|---|---|---|---|---|",
  ...rows.map(r => `| \`${r.id}\` | ${r.doc || ""} | ${r.state} | ${r.restricted ? "yes" : "no"} | ${r.places.join("; ") || "not used by a line"} | ${r.dest.join(", ")} |`), ""];
fs.writeFileSync(path.join(__dirname, "CROSSWALK.md"), out.join("\n"));
console.log(`crosswalk: ${rows.length} claims, ${Object.entries(by("state")).map(([k, v]) => `${v} ${k}`).join(", ")}, ${unused.length} not used by a line`);
