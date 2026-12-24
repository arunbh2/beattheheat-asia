#!/usr/bin/env node
// Writes the decisions of claims.js into the weekly evidence queues (data/evidence/inbox/2026-W46 to W52): a study is
// accepted only while every source it rests on passed the check; otherwise it stays pending. A study queued in several
// weeks is decided once, in the first; its later rows say so. Never replaces a decision a person already wrote.
//   node research/2026-12/review-queue/apply.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..", "..", "..");
const G = require("../../../tools/source-gate.js"), { SOURCES, STUDIES, NOT_USED } = require("./claims.js");
const S = new Map(SOURCES.map(s => [s.id, s])), ok = id => G.found(id, S.get(id).terms);
const first = new Map(), tally = { accept: 0, reject: 0, pending: 0, repeat: 0, kept: 0 }, held = [];
for (const wk of ["2026-W46", "2026-W47", "2026-W48", "2026-W52"]) {
  const F = path.join(ROOT, "data", "evidence", "inbox", `${wk}.json`), J = JSON.parse(fs.readFileSync(F, "utf8"));
  for (const c of J.candidates) {
    if (c.decision !== "pending" && !c.by_queue) { tally.kept++; continue; }
    c.by_queue = true;
    if (first.has(c.key)) { Object.assign(c, { decision: "reject", note: `Already in the queue for ${first.get(c.key)}; decided there.` }); tally.repeat++; continue; }
    first.set(c.key, wk);
    const st = STUDIES.find(s => s.key === c.key), no = NOT_USED[c.key];
    if (st && [st.id, ...(st.needs || [])].every(ok)) {
      const { id, key, needs, ...review } = st, src = S.get(id);
      Object.assign(c, { id, decision: "accept", title: src.title, url: src.url, venue: src.publisher, date: src.date, review }); delete c.note;
    } else if (no) { c.decision = no[0]; c.note = no[1]; }
    else { c.decision = "pending"; if (st) held.push(st.id); c.note = st ? "Read, and waiting for its source check." : "Not yet read."; }
    tally[c.decision]++;
  }
  fs.writeFileSync(F, JSON.stringify(J, null, 1) + "\n");
}
console.log(JSON.stringify(tally), held.length ? "held: " + held.join(", ") : "");
