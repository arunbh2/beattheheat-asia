// Common Shade: canonical works across the three reference lists (TA 59391-001, SDWP 114, Beating the Heat).
// One work per staged source: an entry that stage.js gave its own id is a work; an entry that reuses an earlier id
// (in this batch or an earlier one) is another occurrence of that work. Entries that cannot be staged (statements,
// unpublished analyses, annexes linked from the TA) stay as their own rows, marked so.
// Status comes from the source check (tools/source-gate.js), never typed:
//   passed       the page or file opened and every term staged for it was found
//   opened       it opened, but not every term was found (not evidence)
//   not reached  it was staged and did not open, or has not been checked yet
//   not staged   no link or citation the check could follow
// Body citation counts come from the two occurrence ledgers (the TA's are footnotes, counted in refs-ta.json).
// Writes works.json and prints the totals. Run: node research/2026-12/institutional-heat/works.js
"use strict";
const fs = require("fs"), path = require("path");
const G = require("../../../tools/source-gate.js");
const HERE = __dirname, rd = f => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
const LISTS = { ta: rd("refs-ta.json"), wp: rd("refs-wp.json"), bh: rd("refs-bh.json") };
const LEDGER = { wp: rd("ledger-wp.json").occurrences, bh: rd("ledger-bh.json").occurrences };
const BATCH = "2026-12-institutional-heat";

// follow a reuse chain to the id that was staged
const idOf = {};
for (const [doc, refs] of Object.entries(LISTS)) for (const r of refs) idOf[`ihr-${doc}-${r.n}`] = r.staged || r.reuse || "";
const canon = id => { const seen = new Set(); while (idOf[id] && idOf[id] !== id && !seen.has(id)) { seen.add(id); id = idOf[id]; } return id; };

const works = new Map();
for (const [doc, refs] of Object.entries(LISTS)) {
  const cites = {};
  for (const o of LEDGER[doc] || []) if (o.ref) cites[o.ref] = (cites[o.ref] || 0) + 1;
  for (const r of refs) {
    const id = r.staged || r.reuse ? canon(r.staged || r.reuse) : `unstaged:${doc}-${r.n}`;
    if (!works.has(id)) {
      const g = G.get(id);
      works.set(id, { work: id, title: r.title, year: r.year_label || r.year || "", in: {}, body_citations: {}, earlier_batch: g && g.batch !== BATCH ? g.batch : "", status: "" });
    }
    const w = works.get(id);
    (w.in[doc] = w.in[doc] || []).push(r.n);
    if (cites[r.n]) w.body_citations[doc] = (w.body_citations[doc] || 0) + cites[r.n];
  }
}
for (const w of works.values()) {
  const g = G.get(w.work);
  w.status = !g ? "not staged" : g.ok ? "passed" : g.opened ? "opened" : "not reached";
}
const list = [...works.values()].sort((a, b) => a.work.localeCompare(b.work));

// totals, counted from the rows
const count = f => list.filter(f).length;
const inDocs = w => Object.keys(w.in).length;
const T = {
  entries: Object.fromEntries(Object.entries(LISTS).map(([k, v]) => [k, v.length])),
  works: list.length,
  in_two_or_more_lists: count(w => inDocs(w) >= 2),
  in_all_three: count(w => inDocs(w) === 3),
  already_on_site_before_this_batch: count(w => w.earlier_batch),
  status: Object.fromEntries(["passed", "opened", "not reached", "not staged"].map(s => [s, count(w => w.status === s)])),
  printed_twice_in_one_list: count(w => Object.values(w.in).some(a => a.length > 1)),
};
fs.writeFileSync(path.join(HERE, "works.json"), JSON.stringify({ about: "Canonical works across the three reference lists: one row per work, the entries (n) that print it in each list, body citations from the occurrence ledgers, the batch it was first staged in when that was earlier, and its status after the source check. Written by works.js; never edit by hand.", totals: T, works: list }, null, 1) + "\n");
console.log(JSON.stringify(T, null, 1));
