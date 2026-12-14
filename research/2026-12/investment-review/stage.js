#!/usr/bin/env node
// Stages batch 2026-12-investment-review for .github/workflows/verify-sources.yml (month: 2026-12-investment-review): the
// four playbooks the review "What will this money change?" (/plan/investment/review/) reads. Terms are in terms.js beside
// this file, each read in the supplied edition first. A method line names a source only once found() confirms its terms;
// otherwise the method page shows it as Common Shade's design choice. Nothing is published from the inbox, and no PDF,
// checklist, figure or logo is copied anywhere.
//   node research/2026-12/investment-review/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), BATCH = "2026-12-investment-review", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("./terms.js");
const NOTE = "Staged for the funding case review of the heat investment assessment (Phase 5.3, December 2026). Not published from the inbox.";
const flat = t => [...new Set(Object.values(t.terms).flat())];
const out = [];
for (const k of Object.keys(T)) {
  const s = T[k], ex = flat(s);
  out.push({ type: "source", id: s.id, title: s.title, publisher: s.publisher, year: s.year, url: s.url, kind: s.kind, edition: s.edition, rights: s.rights, expect: ex, probe: [], note: NOTE });
  // the publication page or mirror is looked for with the title only: it confirms where the document is published
  if (s.alt) out.push({ type: "source", id: s.alt.id, title: s.title + " (" + s.alt.note + ")", publisher: s.publisher, year: s.year, url: s.alt.url, kind: s.kind, edition: s.edition, rights: s.rights,
    expect: /\.pdf$/.test(s.alt.url) ? ex : [k === "aric" ? "Physical climate risk assessment and management" : k === "imm" ? "Prime Coalition" : "Climate Investment Playbook"], probe: [], note: NOTE });
}
const ids = new Set(); out.forEach(r => { if (ids.has(r.id)) throw new Error("duplicate " + r.id); ids.add(r.id); });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), "# " + BATCH + "\n\nThe four playbooks read by the funding case review of the heat investment assessment (`/plan/investment/review/`), staged by `research/2026-12/investment-review/stage.js` from `terms.js` and checked by `verify-sources.yml` (`month: " + BATCH + "`). Not published from here; a method line names a playbook only when every term it rests on was found.\n");
console.log(BATCH + ": " + out.length + " sources staged");
