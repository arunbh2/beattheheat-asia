#!/usr/bin/env node
// Stages batch 2026-12-institutional-heat for .github/workflows/verify-sources.yml (month: 2026-12-institutional-heat):
//   1. the three ADB documents read for this work (59391-001 technical assistance report, Sustainable Development Working
//      Paper 114, Beating the Heat), each with every term a line on the site rests on, and their project pages;
//   2. the separate earlier technical assistance 57051-001, read as its own record;
//   3. the institutional records found in the logged searches (search-log.json) for ADB, AFD, FCDO, BII and DFAT, each
//      with an identity term and the heat wording a classification would rest on. A term that is not found is a finding
//      too: a record whose heat wording is not found is never classed as heat work;
//   4. every printed reference of the working paper and of Beating the Heat (refs-wp.json, refs-bh.json), and the works
//      the technical assistance report cites (refs-ta.json), each with a run of words from its own title, so a pass says
//      the work exists as cited. A work already staged in an earlier batch is cited by that id (`reuse`), never staged again.
// Nothing here is published; a line reaches the site only once the terms it rests on were found.
//   node research/2026-12/institutional-heat/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), HERE = __dirname;
const BATCH = "2026-12-institutional-heat", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require(path.join(ROOT, "tools", "institutional-heat-text.js"));
const NOTE = "Staged for the institutional heat research (December 2026): three ADB documents, their references, and institutional records from logged searches, checked before the site uses them. Not published from the inbox.";

const RECORDS = T.STAGE.map(r => Object.assign({ type: "source" }, r, { note: NOTE }));

const key = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
const EARLIER = new Map();
for (const b of fs.readdirSync(path.join(ROOT, "data", "inbox"))) {
  if (b === BATCH) continue;
  const f = path.join(ROOT, "data", "inbox", b, "sources.json"); if (!fs.existsSync(f)) continue;
  let S; try { S = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { continue; } if (!Array.isArray(S)) continue;
  for (const s of S) if (s && s.id && s.title) { if (!EARLIER.has(key(s.title))) EARLIER.set(key(s.title), s.id); if (s.url && !EARLIER.has(s.url)) EARLIER.set(s.url, s.id); }
}
const earlierOf = (title, url) => {
  const k = key(title);
  let e = (url && EARLIER.get(url)) || (k.length >= 25 && EARLIER.get(k));
  if (!e && k.length >= 40) for (const [t, id] of EARLIER) if (t.length >= 40 && !t.startsWith("http") && (t.startsWith(k) || k.startsWith(t)) && !/summary for policymakers/.test(t + k)) { e = id; break; }
  return e || "";
};

const R = RECORDS.slice(), seen = new Map(), stats = {};
const linkOf = r => r.url || (r.doi ? "https://doi.org/" + r.doi : "");
function bib(file, prefix, parent) {
  const fp = path.join(HERE, file), refs = JSON.parse(fs.readFileSync(fp, "utf8"));
  const st = stats[prefix] = { entries: refs.length, staged: 0, reuse: 0, twin: 0, skipped: 0 };
  for (const r of refs) {
    if (r.kind === "statement" || r.kind === "unpublished analysis" || r.kind === "linked annex" || /project page/i.test(r.relationship || "")) { r.reuse = ""; r.staged = ""; st.skipped++; continue; }
    if (/^Regional: Strengthening Women/.test(r.title)) { r.reuse = "ihr-57051-page"; st.reuse++; continue; }
    const url = linkOf(r), earlier = earlierOf(r.title, url), twin = url ? seen.get(url) : "";
    r.reuse = earlier || twin || "";
    if (r.reuse) { r.staged = ""; earlier ? st.reuse++ : st.twin++; continue; }
    const id = prefix + r.n, term = r.term || r.title.split(/\s+/).slice(0, 6).join(" ").replace(/[.:,;]+$/, "");
    const kind = r.doi || /doi\.org|Journal|Lancet|Nature|Science|Environmental Research|PLOS|Frontiers/.test(r.cite) ? "Peer-reviewed article" : url ? "Web page or document" : "Report or book";
    const s = { type: "source", id, title: r.title, publisher: `${r.author}; ${parent}, references`, year: typeof r.year === "number" ? r.year : undefined, kind, expect: [term], citation: r.cite, parent, note: NOTE };
    if (url) s.url = url; else if (typeof r.year === "number") s.cite = { title: r.title, year: r.year }; else { r.staged = ""; st.skipped++; continue; }
    if (url) seen.set(url, id);
    r.staged = id; st.staged++; R.push(s);
  }
  fs.writeFileSync(fp, JSON.stringify(refs, null, 1) + "\n");
}
bib("refs-ta.json", "ihr-ta-", T.DOCS.ta.short);
bib("refs-wp.json", "ihr-wp-", T.DOCS.wp.short);
bib("refs-bh.json", "ihr-bh-", T.DOCS.bh.short);

fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const out = R.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { url: s.url || p.url, resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined && v !== null && v !== "")));
const ids = new Set(); out.forEach(s => { if (ids.has(s.id)) throw new Error("duplicate id " + s.id); ids.add(s.id); });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nThree ADB documents (technical assistance report 59391-001, Sustainable Development Working Paper 114 and Beating the Heat), the earlier technical assistance 57051-001, institutional records from the logged searches in \`research/2026-12/institutional-heat/search-log.json\`, and the works the three documents cite, staged by \`research/2026-12/institutional-heat/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line reaches the site only when the terms it rests on were found.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${RECORDS.length} document and institution records)`);
for (const [k, v] of Object.entries(stats)) console.log(`  ${k}: ${v.entries} entries, ${v.staged} staged, ${v.reuse} reuse an earlier id, ${v.twin} share a link with another entry, ${v.skipped} not stageable`);
