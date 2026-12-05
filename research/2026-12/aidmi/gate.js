#!/usr/bin/env node
// Confirms each claim in claims.json whose every term verify-sources.yml found on its page (batch 2026-12-aidmi).
// Writes confirmed.json (ids, the shape the cotton page reads) and dropped-after-check.json.
"use strict";
const fs = require("fs"), path = require("path");
const HERE = __dirname, INBOX = path.join(HERE, "..", "..", "..", "data", "inbox", "2026-12-aidmi");
const C = JSON.parse(fs.readFileSync(path.join(HERE, "claims.json"), "utf8")), S = Object.fromEntries(C.sources.map(s => [s.key, s]));
const T = JSON.parse(fs.readFileSync(path.join(INBOX, "link-check.json"), "utf8"))._terms || {};
const confirmed = [], dropped = [];
for (const c of C.claims) {
  const miss = c.rests_on.filter(([k, t]) => !(S[k] && (T[S[k].url] || {})[t] === true)).map(([k, t]) => `${k}: "${t}"`);
  if (miss.length) dropped.push({ id: c.id, missing: miss }); else confirmed.push({ id: c.id, sources: [...new Set(c.rests_on.map(([k]) => k))] });
}
fs.writeFileSync(path.join(HERE, "confirmed.json"), JSON.stringify(confirmed, null, 1) + "\n");
fs.writeFileSync(path.join(HERE, "dropped-after-check.json"), JSON.stringify(dropped, null, 1) + "\n");
console.log(`${confirmed.length} of ${C.claims.length} claims confirmed`); dropped.forEach(d => console.log(`  dropped ${d.id}: ${d.missing.join("; ")}`));
