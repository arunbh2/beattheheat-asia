#!/usr/bin/env node
// Phase 5.4A reference inventory: reads the five documents' reference lists (the same PDFs as ledger.js, matched by
// SHA-256), splits them into entries, merges the same work cited by more than one document (by DOI, then link, then
// title and year), and gives each work a disposition with its reason:
//   existing        already staged in an earlier batch (its check is read through tools/source-gate.js)
//   staged          staged in this batch; becomes "newly verified", "inaccessible" or "unresolved" once checked
//   newly verified  staged here and its title was found where its link points
//   inaccessible    staged here; its link did not open in the check
//   unresolved      printed without a link and no record with the same title and year was found
//   secondary only  a news story, press release, blog or opinion piece: it reports a finding made elsewhere
//   irrelevant      outside what a field check uses (REASONS below names each)
// "duplicate" is counted per occurrence: a work cited by two documents is one work with two occurrences.
// Writes references.json (every occurrence and every work) and REFERENCES.md (counts).
//   node research/2026-12/field-check/refs.js <folder-with-the-five-pdfs>
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { execFileSync } = require("child_process");
const S = require("./sources.js"), G = require("../../../tools/source-gate.js");
const dir = process.argv[2]; if (!dir) { console.error("usage: refs.js <folder>"); process.exit(2); }
const BIB = { A: [60, 65], B: [38, 41], C: [49, 55], D: [13, 15], E: [48, 55] };
const HEAD = /^(References|REFERENCES|9\. REFERENCES|Bibliography|Critical Perspectives on Extreme Heat in India|April 2026|INDIA ENERGY AND CLIMATE CENTER.*|\d+\s*\|\s*INDIA ENERGY.*|Environ\. Res\.: Health.*|How Extreme Heat is Impacting India.*|References\s+\d+|\d+)$/;
const files = fs.readdirSync(dir).filter(f => /\.pdf$/i.test(f)).map(f => path.join(dir, f));
const byHash = Object.fromEntries(files.map(f => [crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex"), f]));
const occ = [];
for (const d of S.DOCS) {
  const [a, b] = BIB[d.doc];
  const pages = execFileSync("pdftotext", ["-layout", "-q", "-enc", "UTF-8", "-f", String(a), "-l", String(b), byHash[d.sha256], "-"], { maxBuffer: 1 << 26 }).toString("utf8").split("\f");
  let lines = pages.join("\n").split("\n");
  if (d.doc === "D") { const i = lines.findIndex(l => l.trim() === "References"); lines = lines.slice(i + 1); }
  lines = lines.map(l => l.replace(/\s+$/, "")).filter(l => !HEAD.test(l.trim()));
  const ent = []; let cur = null;
  if (d.doc === "D") {                                   // hanging indent, no blank lines
    for (const l of lines) { if (!l.trim()) continue; if (/^\S/.test(l)) { cur = [l.trim()]; ent.push(cur); } else if (cur) cur.push(l.trim()); }
  } else {                                               // blank line between entries; a fragment after a page break joins the entry before
    for (const l of lines) { if (!l.trim()) { cur = null; continue; }
      if (!cur) { const t = l.trim(); if (ent.length && (/^[a-z(\d]/.test(t) || /^(org|doi|https?|www)\b/i.test(t))) { cur = ent[ent.length - 1]; } else { cur = []; ent.push(cur); } }
      cur.push(l.trim()); }
  }
  ent.forEach((p, i) => {
    const cite = p.reduce((s, l) => !s ? l : /[-/.]$/.test(s) && /^(org|\d|[a-z])/.test(l) && /(doi\.|https?:\/\/\S*)$/.test(s) ? s + l : /-$/.test(s) && /^[a-z]/.test(l) ? s.slice(0, -1) + l : s + " " + l, "").replace(/\s+/g, " ").trim();
    occ.push(Object.assign({ doc: d.doc, n: i + 1, cite }, fields(cite, d.doc)));
  });
}
function fields(c, doc) {
  const doiM = c.match(/(?:doi\.org\/|doi:\s*)(10\.\d{4,9}\/[^\s,;]+)/i);
  const doi = doiM ? doiM[1].replace(/[.)\]]+$/, "").toLowerCase() : "";
  const urlM = c.match(/https?:\/\/[^\s,]+/); const url = !doi && urlM ? urlM[0].replace(/[.)]+$/, "") : "";
  const yM = c.match(/\b(19[5-9]\d|20[0-3]\d)\b/); const year = yM ? +yM[1] : null;
  let title = "";
  const q = doc === "C" ? c.match(/‘(.{8,}?)’[,.]/) : c.match(/[“"]([^”"]{8,}?)[”"]/); if (q) title = q[1];
  else if (doc === "B" || doc === "C") { const m = c.match(/\(\d{4}[a-z]?\)\.\s*(.+?)\.\s/); if (m) title = m[1]; }
  else if (doc === "D") { const m = c.match(/\b(?:19|20)\d{2}[a-z]?\s+(.+)$/); if (m) title = m[1].split(/\s(?=[A-Z][a-z]*\.\s)/)[0]; }
  else if (doc === "A") { const m = c.match(/\b(?:19|20)\d{2}[a-z]?\.\s*(.+?)\.\s/) || c.match(/\bn\.d\.\s*(.+?)\.\s/); if (m) title = m[1]; }
  else { const seg = c.split(/(?<=[a-z)\]])\.\s+(?=[A-Z0-9])/); if (seg.length > 1) title = seg[1]; }   // E, a book or report: Author. Title. Publisher, year.
  title = title.replace(/[.,]$/, "").trim();
  const author = c.split(/[,.(]|\s\d{4}/)[0].trim();
  return { doi, url, year, title, author };
}
const tkey = (t, y) => (t || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").split(/\s+/).filter(Boolean).slice(0, 8).join(" ") + "|" + (y || "");
const ukey = u => (u || "").toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[#?].*$/, "").replace(/\/+$/, "");

// existing staged sources across every batch
const EX = { doi: new Map(), url: new Map(), title: new Map() };
for (const s of G.all()) {
  const u = s.url || (s.resolved && s.resolved.url) || "", dm = u.match(/(?:doi\.org\/|crossref\.org\/works\/)(10\.[^\s?#]+)/i);
  if (dm) EX.doi.set(decodeURIComponent(dm[1]).toLowerCase(), s); if (s.doi) EX.doi.set(String(s.doi).toLowerCase(), s);
  if (u) EX.url.set(ukey(u), s); if (s.title && s.year) EX.title.set(tkey(s.title, s.year), s);
}
const SECONDARY = /(reuters|washingtonpost|mongabay|theprint|hindustantimes|downtoearth|carbonbrief|scroll\.in|indianexpress|thehindu|bbc\.|nytimes|bloomberg|citizenmatters|pib\.gov\.in\/PressRelease|timesofindia|livemint|weforum\.org\/stories|theguardian|aljazeera|counterview|indiaspend|thewire|ndtv|economictimes|business-standard)/i;
// works a field check does not use, by key, with the reason (reviewed by hand; empty until a reason is written)
const REASONS = require("./irrelevant.json");
const works = new Map();
for (const o of occ) {
  const k = o.doi ? "doi:" + o.doi : o.url ? "url:" + ukey(o.url) : "t:" + tkey(o.title || o.cite, o.year);
  o.key = k; const w = works.get(k);
  if (w) { w.occurrences.push(o.doc + o.n); o.duplicate = true; continue; }
  works.set(k, { key: k, doi: o.doi, url: o.url, year: o.year, title: o.title, author: o.author, cite: o.cite, occurrences: [o.doc + o.n] });
}
// a work merged by title and year where one copy had a DOI and the other not
for (const w of [...works.values()]) if (!w.doi) { const t = tkey(w.title, w.year), twin = [...works.values()].find(x => x !== w && x.doi && w.title && tkey(x.title, x.year) === t);
  if (twin) { twin.occurrences.push(...w.occurrences); works.delete(w.key); for (const o of occ) if (o.key === w.key) { o.key = twin.key; o.duplicate = true; } } }
const STAGED = fs.existsSync(path.join(__dirname, "staged-refs.json")) ? require("./staged-refs.json") : {};
// once the batch has been checked, a work with no record there was left out by stage.js
const CHECKED = fs.existsSync(path.join(__dirname, "../../../data/inbox/2026-12-ground-check/link-check.json"));
let n = 0;
for (const w of works.values()) {
  w.id = "gc-r" + String(++n).padStart(3, "0");
  const ex = (w.doi && EX.doi.get(w.doi)) || (w.url && EX.url.get(ukey(w.url))) || (w.title && w.year && EX.title.get(tkey(w.title, w.year)));
  if (ex && !String(ex.id).startsWith("gc-")) { w.disposition = "existing"; w.existing = ex.id; w.check = ex.ok ? "passed" : ex.opened ? "opened, terms not all found" : "not opened"; w.reason = `already staged as ${ex.id} (${ex.batch})`; continue; }
  if (REASONS[w.key]) { w.disposition = "irrelevant"; w.reason = REASONS[w.key]; continue; }
  if (w.url && SECONDARY.test(w.url)) { w.disposition = "secondary only"; w.reason = "a news story, press release or opinion piece reporting work done elsewhere"; continue; }
  if (!w.title) { w.disposition = "unresolved"; w.reason = "no title could be read from the printed entry"; continue; }
  const st = G.get(w.id);
  if (!st && CHECKED) { w.disposition = "unresolved"; w.reason = "not staged: its title gives no run of two plain words to show the record is the one cited (stage.js)"; continue; }
  if (!st) { w.disposition = "staged"; w.reason = "to be checked in batch 2026-12-ground-check"; continue; }
  if (st.ok) { w.disposition = "newly verified"; w.reason = "its title was found where its link points"; }
  else if (!st.url) { w.disposition = "unresolved"; w.reason = "printed without a link; no record with the same title and year was found"; }
  else if (!st.opened) { w.disposition = "inaccessible"; w.reason = "its link did not open in the check"; }
  else { w.disposition = "unresolved"; w.reason = "the page opened but its title was not found there"; }
}
const W = [...works.values()], cnt = k => W.filter(w => w.disposition === k).length;
fs.writeFileSync(path.join(__dirname, "references.json"), JSON.stringify({ generated: "refs.js", occurrences: occ, works: W }, null, 1) + "\n");
const per = d => occ.filter(o => o.doc === d).length;
const md = [`# Phase 5.4A reference inventory`, ``, `Written by \`refs.js\`; never edited by hand. Entries are split from the printed lists automatically, so a count can be off by an entry where a list breaks unusually; \`references.json\` holds every entry as printed for checking.`, ``,
  `- Printed entries: ${occ.length} (${S.DOCS.map(d => `${d.doc} ${per(d.doc)}`).join(", ")})`,
  `- Distinct works after merging: ${W.length}; occurrences that repeat a work: ${occ.filter(o => o.duplicate).length} (duplicate)`,
  `- Works cited by more than one of the five documents: ${W.filter(w => new Set(w.occurrences.map(x => x[0])).size > 1).length}`, ``,
  `| Disposition | Works |`, `|---|---|`, ...["existing", "staged", "newly verified", "inaccessible", "unresolved", "secondary only", "irrelevant"].map(k => `| ${k} | ${cnt(k)} |`), ``,
  `Existing works by their earlier check: ` + ["passed", "opened, terms not all found", "not opened"].map(k => `${k} ${W.filter(w => w.check === k).length}`).join(", ") + ".", ``];
fs.writeFileSync(path.join(__dirname, "REFERENCES.md"), md.join("\n"));
console.log(md.slice(4, 8).join("\n")); console.log(["existing", "staged", "newly verified", "inaccessible", "unresolved", "secondary only", "irrelevant"].map(k => `${k} ${cnt(k)}`).join(", "));
