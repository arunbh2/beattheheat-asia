#!/usr/bin/env node
// Stages three reports the owner shared on 5 December 2026, and every reference they print, for checking:
//   - The Lancet, 2021: Hot weather and heat extremes: health risks (Heat and Health Series, paper 1), 138 references
//   - World Bank, 2022: Climate Investment Opportunities in India's Cooling Sector, 125 references
//   - World Bank, 2026: GFDRR Annual Report 2025: Bringing Resilience to Scale (no reference list)
// The references were read from the copies the owner shared (refs-lancet.json and refs-cooling.json, one record per
// printed reference, with the reference as printed). A reference printed with a link is staged with that link; one
// printed without is staged with `cite` (title and year), and tools/resolve-citations.js links it on GitHub only where
// Europe PMC or Crossref holds the same title and year. Each reference's expected term is a run of words from its own
// title, so a pass says the source exists as cited; it says nothing about what the source found.
// A reference already staged in an earlier batch is cited by that id (`reuse` in refs-*.json is set here), never staged again.
// .github/workflows/verify-sources.yml with month 2026-12-heat-reports checks everything.
//   node research/2026-12/heat-reports/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-heat-reports", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("./terms.js");
const NOTE = "Staged from three reports the owner shared on 5 December 2026 (a Lancet Series paper on heat and health, and two World Bank reports) and the references they print, to check each opens and holds these terms before the site uses it. Not published from the inbox.";

const REPORTS = [
  { id: "hr-lancet", title: "Hot weather and heat extremes: health risks (abstract record)", publisher: "The Lancet", year: 2021, url: "https://doi.org/10.1016/S0140-6736(21)01208-3", kind: "Peer-reviewed review", expect: T.lancet_abstract },
  { id: "hr-lancet-full", title: "Hot weather and heat extremes: health risks (full text)", publisher: "The Lancet", year: 2021, url: "https://www.thelancet.com/journals/lancet/article/PIIS0140-6736(21)01208-3/fulltext", kind: "Peer-reviewed review", expect: T.lancet_full },
  { id: "hr-cooling", title: "Climate Investment Opportunities in India's Cooling Sector", publisher: "World Bank", year: 2022, url: "https://documents1.worldbank.org/curated/en/099920011222212474/pdf/P15743300f4cc10380b9f6051f8e7ed1147.pdf", kind: "Report", expect: T.cooling },
  { id: "hr-cooling-okr", title: "Climate Investment Opportunities in India's Cooling Sector (Open Knowledge Repository copy)", publisher: "World Bank", year: 2022, url: "https://openknowledge.worldbank.org/bitstreams/404a7569-d53b-5a29-9b3f-3c56bf067312/download", kind: "Report", expect: T.cooling },
  { id: "hr-cooling-pr", title: "A Greener Cooling Pathway Can Create a $1.6 Trillion Investment Opportunity in India: World Bank Report (press release)", publisher: "World Bank", year: 2022, url: "https://www.worldbank.org/en/news/press-release/2022/11/30/a-greener-cooling-pathway-can-create-a-1-6-trillion-investment-opportunity-in-india-says-world-bank-report", kind: "Press release", expect: T.cooling_pr },
  { id: "hr-gfdrr", title: "GFDRR Annual Report 2025: Bringing Resilience to Scale", publisher: "World Bank (Global Facility for Disaster Reduction and Recovery)", year: 2026, url: "https://documents1.worldbank.org/curated/en/099926202112641624/pdf/IDU-65ff2bac-3dd7-46c6-9b15-9c295206a4db.pdf", kind: "Annual report", expect: T.gfdrr },
  { id: "hr-gfdrr-page", title: "GFDRR Annual Report 2025 (publication page)", publisher: "Global Facility for Disaster Reduction and Recovery", year: 2026, url: "https://www.gfdrr.org/en/publication/annual-report-2025", kind: "Publication page", expect: ["Annual Report 2025"] },
].map(r => Object.assign({ type: "source" }, r, { note: NOTE }));

// every source already staged in an earlier batch, by normalised title and by link, so a reference is staged once
const key = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
const EARLIER = new Map();
for (const b of fs.readdirSync(path.join(ROOT, "data", "inbox"))) {
  if (b === BATCH) continue;
  const f = path.join(ROOT, "data", "inbox", b, "sources.json"); if (!fs.existsSync(f)) continue;
  let S; try { S = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { continue; } if (!Array.isArray(S)) continue;
  for (const s of S) if (s && s.id && s.title) { if (!EARLIER.has(key(s.title))) EARLIER.set(key(s.title), s.id); if (s.url && !EARLIER.has(s.url)) EARLIER.set(s.url, s.id); }
}

const R = REPORTS.slice(), seen = new Map();
for (const [file, prefix, label] of [["refs-lancet.json", "hr-lan-", "The Lancet, 2021, reference"], ["refs-cooling.json", "hr-cool-", "World Bank, 2022, reference"]]) {
  const fp = path.join(__dirname, file), refs = JSON.parse(fs.readFileSync(fp, "utf8"));
  for (const r of refs) {
    const k = key(r.title);
    // the same title, or one printed with or without its subtitle (at least 40 characters in common from the start)
    let earlier = EARLIER.get(k) || (r.url && EARLIER.get(r.url));
    if (!earlier && k.length >= 40) for (const [t, id] of EARLIER) if (t.length >= 40 && !t.startsWith("http") && (t.startsWith(k) || k.startsWith(t)) && !/summary for policymakers/.test(t + k)) { earlier = id; break; }   // a summary is not the full report
    const twin = seen.get(key(r.title) + "|" + r.year);   // the same work cited by both reports
    r.reuse = earlier || twin || "";
    if (r.reuse) continue;
    const s = { type: "source", id: prefix + r.n, title: r.title, publisher: `${label} ${r.n}`, year: r.year, kind: r.kind === "article" ? "Peer-reviewed article" : r.kind === "web" ? "Web page or document" : "Report or book", expect: [r.term], citation: r.cite, note: NOTE };
    if (r.url) s.url = r.url; else s.cite = { title: r.title, year: r.year };
    seen.set(key(r.title) + "|" + r.year, s.id);
    R.push(s);
  }
  fs.writeFileSync(fp, JSON.stringify(refs, null, 1) + "\n");
}

// sources already checked keep their link and results: a rerun of this script never throws away a resolved link
fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const out = R.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { url: s.url || p.url, resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)));
const ids = new Set(); out.forEach(s => { if (ids.has(s.id)) throw new Error("duplicate id " + s.id); ids.add(s.id); });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nThree reports the owner shared on 5 December 2026 (The Lancet's 2021 review of heat and health risks, the World Bank's 2022 report on climate investment in India's cooling sector, and the GFDRR Annual Report 2025) and every reference the first two print, staged by \`research/2026-12/heat-reports/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). References printed without a link are linked by \`tools/resolve-citations.js\` only where Europe PMC or Crossref holds the same title and year. Not published from here; a line reaches the site only when the terms it rests on were found.\n`);
const reused = R.length - REPORTS.length;
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${REPORTS.length} report records, ${reused} references; references already staged elsewhere are reused by id)`);
