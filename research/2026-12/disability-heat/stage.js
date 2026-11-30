#!/usr/bin/env node
// Writes data/inbox/2026-12-disability-heat/sources.json from studies.js (new sources only; a study staged by an earlier
// batch is refused here and cited by its existing id). Then run verify-sources.yml with month: 2026-12-disability-heat.
"use strict";
const fs = require("fs"), path = require("path");
const { S } = require("./studies.js"), G = require("../../../tools/source-gate.js");
const out = S.map(s => { const g = G.get(s.id); if (g && g.batch !== "2026-12-disability-heat") throw new Error(`${s.id} is staged in ${g.batch}`);
  return { id: s.id, type: "source", title: s.title, publisher: s.journal, year: s.year, url: s.url, doi: s.doi || undefined, kind: /Treaty|standard/.test(s.article) ? "official" : "study", where: "Disability and heat scan", expect: s.expect }; });
const dir = path.join(__dirname, "..", "..", "..", "data", "inbox", "2026-12-disability-heat"); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "sources.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`staged ${out.length} sources`);
