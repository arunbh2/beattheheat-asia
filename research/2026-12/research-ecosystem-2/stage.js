#!/usr/bin/env node
// Stages claims.js sources for verify-sources.yml (month 2026-12-research-ecosystem-2), then run gate.js.
"use strict";
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "..", "..", "data", "inbox", "2026-12-research-ecosystem-2", "sources.json");
const { sources } = require("./claims.js");
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).map(r => [r.id, r])) : {};
const list = sources.map(s => ({ id: "src-re2-" + s.key, type: "source", title: s.title, publisher: s.publisher, year: s.year, url: s.url, expect: s.expect,
  archive: (prev["src-re2-" + s.key] || {}).archive || undefined, note: "Staged for the research ecosystem wave 2; nothing is published from the inbox." }));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
console.log(`staged ${list.length} sources`);
