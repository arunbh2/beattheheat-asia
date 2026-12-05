#!/usr/bin/env node
// Common Shade: stages the pages behind leads.js for the source check on GitHub.
//   node research/2026-12/research-ecosystem/stage.js
// then run .github/workflows/verify-sources.yml with month 2026-12-research-ecosystem, then apply.js.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.join(ROOT, "data", "inbox", "2026-12-research-ecosystem", "sources.json");
const ORGS = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, "data/core/ORGANISATIONS.json"), "utf8")).map(o => [o.id, o]));
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).map(r => [r.id, r])) : {};
const bad = [], list = [];
for (const l of require("./leads.js")) {
  const id = l.fix || l.add, o = ORGS.get(id);
  if (l.fix && !o) bad.push(`fix "${id}" is not an organisation id`);
  if (l.add && o && !(prev["re-" + id])) bad.push(`add "${id}" is already an organisation id`);
  if (!/^https:\/\//.test(l.url) || !(l.expect || []).length) bad.push(`${id}: needs an https link and at least one term`);
  list.push({ id: "re-" + id, type: "source", title: `${l.name || (o && o.name)}: the page that shows its heat work`, publisher: l.name || (o && o.name),
    url: l.url, expect: l.expect, archive: (prev["re-" + id] || {}).archive || undefined,
    note: "Staged from the research ecosystem leads to check the page opens and holds these terms before the heat network uses it. Not published from the inbox." });
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
console.log(`staged ${list.length} pages in data/inbox/2026-12-research-ecosystem/`);
