#!/usr/bin/env node
// Stages sources.js for verify-sources.yml (month 2026-12-aidmi); then read the excerpts, write claims.js and run gate.js.
"use strict";
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "..", "..", "data", "inbox", "2026-12-aidmi", "sources.json");
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).map(r => [r.id, r])) : {};
const list = require("./sources.js").map(s => ({ id: "src-aidmi-" + s.key, type: "source", title: s.title, publisher: s.publisher, year: s.year, url: s.url, expect: s.expect,
  archive: (prev["src-aidmi-" + s.key] || {}).archive || undefined, note: "Staged from the AIDMI dossier the owner shared; nothing is published from the inbox." }));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
console.log(`staged ${list.length} sources in data/inbox/2026-12-aidmi/`);
