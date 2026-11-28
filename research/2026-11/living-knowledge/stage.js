#!/usr/bin/env node
// Common Shade, Living Knowledge: stages every source for the source check, one inbox per batch
// (data/inbox/<batch>/sources.json; the first edition's batch is 2026-11-living-knowledge, later waves name their own).
// Keeps the archived copies the checker saved (keyed by url), so a restage never undoes its work; verify-inbox.js keys its
// results by url too.   node research/2026-11/living-knowledge/stage.js   then run verify-sources.yml with month <batch>
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const S = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "living-knowledge", "sources.json"), "utf8")).records;
const by = {}; S.forEach(s => { (by[s.batch] = by[s.batch] || []).push(s); });
for (const [batch, list] of Object.entries(by)) {
 if (!/^\d{4}-\d{2}-[a-z0-9-]+$/.test(batch)) { console.error(`bad batch name ${batch}`); process.exit(1); }
 const INBOX = path.join(ROOT, "data", "inbox", batch), file = path.join(INBOX, "sources.json");
 const prev = fs.existsSync(file) ? Object.fromEntries(JSON.parse(fs.readFileSync(file, "utf8")).filter(r => r.archive).map(r => [r.url, r.archive])) : {};
 const out = list.map(s => { const url = s.check_url || s.url;
  return Object.assign({ id: `src-lk-${s.id}`, type: "source", title: s.title, publisher: s.publisher, year: 2026, url, kind: s.kind, where: "Living Knowledge", expect: s.expect,
   note: "Staged for Living Knowledge: a claim is published only when every term it rests on is found here. Not published from the inbox." }, prev[url] ? { archive: prev[url] } : {}); });
 fs.mkdirSync(INBOX, { recursive: true });
 fs.writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
 if (!fs.existsSync(path.join(INBOX, "README.md"))) fs.writeFileSync(path.join(INBOX, "README.md"), `# Living Knowledge sources (${batch})\n\nStaged by \`research/2026-11/living-knowledge/stage.js\` for \`verify-sources.yml\` (month \`${batch}\`). The checker writes \`link-check.json\` and \`_excerpts.json\` here; \`tools/living-knowledge.js\` reads them. Nothing here is published directly.\n`);
 console.log(`staged ${out.length} sources in data/inbox/${batch}/sources.json`);
}
