#!/usr/bin/env node
// Stages the report the owner shared on 5 December 2026, and every entry of its bibliography, for checking:
//   ESCAP, Asia-Pacific Disaster Report 2025: Rising Heat, Rising Risk: Policy Pathways for Regional Resilience
//   (173 bibliography entries, read from the copy the owner shared into refs-escap.json by parse.js; the chapters'
//   endnotes cite these entries by author and year, so the bibliography is the reference list).
// The report's expected terms are every term a line on /rising-heat-rising-risk/ rests on (ESC_TERMS() in
// tools/heat-reports-text.js), so a line shows only once the check found its own words in the report.
// An entry printed with a link is staged with that link; one printed without is staged with `cite` (title and year),
// and tools/resolve-citations.js links it on GitHub only where Europe PMC or Crossref holds the same title and year.
// Each entry's expected term is a run of words from its own title, so a pass says the source exists as cited.
// An entry already staged in an earlier batch is cited by that id (`reuse`), never staged again.
// .github/workflows/verify-sources.yml with month 2026-12-escap-heat checks everything.
//   node research/2026-12/escap-heat/parse.js && node research/2026-12/escap-heat/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-escap-heat", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require(path.join(ROOT, "tools", "heat-reports-text.js"));
const NOTE = "Staged from a report the owner shared on 5 December 2026 (ESCAP's Asia-Pacific Disaster Report 2025, Rising Heat, Rising Risk) and every entry of its bibliography, to check each opens and holds these terms before the site uses it. Not published from the inbox.";

const REPORTS = [
  { id: "esc-report", title: "Rising Heat, Rising Risk: Policy Pathways for Regional Resilience (Asia-Pacific Disaster Report 2025)", publisher: "United Nations Economic and Social Commission for Asia and the Pacific (ESCAP)", year: 2025, url: "https://www.unescap.org/sites/default/d8files/kp/images/ESCAP-2025-FS-Rising-heat-rising-risk.pdf", kind: "Report", expect: T.ESC_TERMS() },
  { id: "esc-page", title: "Rising heat, rising risk: policy pathways for regional resilience (publication page)", publisher: "United Nations Economic and Social Commission for Asia and the Pacific (ESCAP)", year: 2025, url: T.ESC.page, kind: "Publication page", expect: ["Rising heat, rising risk"] },
].map(r => Object.assign({ type: "source" }, r, { note: NOTE }));

const key = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
const EARLIER = new Map();
for (const b of fs.readdirSync(path.join(ROOT, "data", "inbox"))) {
  if (b === BATCH) continue;
  const f = path.join(ROOT, "data", "inbox", b, "sources.json"); if (!fs.existsSync(f)) continue;
  let S; try { S = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { continue; } if (!Array.isArray(S)) continue;
  for (const s of S) if (s && s.id && s.title) { if (!EARLIER.has(key(s.title))) EARLIER.set(key(s.title), s.id); if (s.url && !EARLIER.has(s.url)) EARLIER.set(s.url, s.id); }
}

const R = REPORTS.slice(), seen = new Map();
const fp = path.join(__dirname, "refs-escap.json"), refs = JSON.parse(fs.readFileSync(fp, "utf8"));
for (const r of refs) {
  const k = key(r.title);
  // a short, general title ("Homepage", "Heat and health") is matched by its link only
  let earlier = (r.url && EARLIER.get(r.url)) || (k.length >= 25 && EARLIER.get(k));
  if (!earlier && k.length >= 40) for (const [t, id] of EARLIER) if (t.length >= 40 && !t.startsWith("http") && (t.startsWith(k) || k.startsWith(t)) && !/summary for policymakers/.test(t + k)) { earlier = id; break; }
  const twin = r.url ? seen.get(r.url) : "";
  r.reuse = earlier || twin || "";
  if (r.reuse) continue;
  const id = "hr-esc-" + r.n;
  const kind = /doi\.org|journal|vol\.|Nature|Science|Lancet|Frontiers|PLOS/.test(r.cite) && !/Available at https?:\/\/(?!doi)/.test(r.cite) ? "Peer-reviewed article" : r.url ? "Web page or document" : "Report or book";
  const s = { type: "source", id, title: r.title, publisher: `${r.author}; ESCAP, Asia-Pacific Disaster Report 2025, bibliography`, year: r.year, kind, expect: [r.term], citation: r.cite, note: NOTE };
  if (r.url) s.url = r.url; else s.cite = { title: r.title, year: r.year };
  if (r.url) seen.set(r.url, id);
  R.push(s);
}
fs.writeFileSync(fp, JSON.stringify(refs, null, 1) + "\n");

fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const out = R.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { url: s.url || p.url, resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined && v !== null)));
const ids = new Set(); out.forEach(s => { if (ids.has(s.id)) throw new Error("duplicate id " + s.id); ids.add(s.id); });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nESCAP's Asia-Pacific Disaster Report 2025, Rising Heat, Rising Risk: Policy Pathways for Regional Resilience, which the owner shared on 5 December 2026, and every entry of its bibliography, staged by \`research/2026-12/escap-heat/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Entries printed without a link are linked by \`tools/resolve-citations.js\` only where Europe PMC or Crossref holds the same title and year. Not published from here; a line reaches the site only when the terms it rests on were found.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${REPORTS.length} report records, ${out.length - REPORTS.length} bibliography entries; ${refs.filter(r => r.reuse).length} entries reuse an earlier id)`);
