#!/usr/bin/env node
// Stages the second set of documents the owner shared on 5 December 2026, and every endnote the main report prints:
//   - World Economic Forum with Allianz, January 2025: Insuring Against Extreme Heat: Navigating Risks in a Warming World
//     (74 endnotes with links, in refs-wef.json, read from the copy the owner shared; "Ibid" and an endnote without a link are left out)
//   - World Economic Forum story with the Asian Development Bank, 17 June 2026: Extreme heat is the next big economic risk for Asia and the Pacific
//   - McKinsey Global Institute, February 2026: Addressing India's climate adaptation gap (first in Mint), and the report it draws on
//   - McKinsey Global Institute, 2020: Will India get too hot to work? (its footnotes print no links and are not staged)
// Not staged, by choice: a 2021 US National Intelligence Estimate on climate and security and a 2022 Army University Press book
// on climate and the military. Both say little about heat itself and frame countries as security risks; see README.md.
// Each endnote's expected term is a run of words from its own title, so a pass says the source exists as cited.
// An endnote already staged in an earlier batch is cited by that id, never staged again.
// .github/workflows/verify-sources.yml with month 2026-12-heat-reports-2 checks everything.
//   node research/2026-12/heat-reports/stage-2.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-heat-reports-2", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("./terms.js");
const NOTE = "Staged from documents the owner shared on 5 December 2026 (a World Economic Forum report on insuring against extreme heat, a World Economic Forum story with the Asian Development Bank, and two McKinsey Global Institute pieces on India) and the endnotes of the first, to check each opens and holds these terms before the site uses it. Not published from the inbox.";

const REPORTS = [
  { id: "hr2-wef-ins", title: "Insuring Against Extreme Heat: Navigating Risks in a Warming World", publisher: "World Economic Forum, with Allianz", year: 2025, url: "https://reports.weforum.org/docs/WEF_Insuring_Against_Extreme_Heat_Navigating_Risks_in_a_Warming_World_2025.pdf", kind: "Report", expect: T.wef_insurance },
  { id: "hr2-wef-story", title: "Extreme heat is the next big economic risk for Asia and the Pacific. Resilience is key", publisher: "World Economic Forum (with the Asian Development Bank)", year: 2026, url: "https://www.weforum.org/stories/climate-action-and-waste-reduction/extreme-heat-economic-risk-asia-pacific", kind: "Article", expect: T.wef_story },
  { id: "hr2-mck-2026", title: "Addressing India's climate adaptation gap", publisher: "McKinsey Global Institute", year: 2026, url: "https://www.mckinsey.com/mgi/media-center/addressing-indias-climate-adaptation-gap", kind: "Article", expect: T.mck_2026 },
  { id: "hr2-mgi-adapt", title: "Advancing adaptation: Mapping costs from cooling to coastal defenses", publisher: "McKinsey Global Institute", year: 2025, url: "https://www.mckinsey.com/mgi/our-research/advancing-adaptation-mapping-costs-from-cooling-to-coastal-defenses", kind: "Report page", expect: ["Advancing adaptation"] },
  { id: "hr2-mck-2020", title: "Will India get too hot to work? (Climate risk and response, case study)", publisher: "McKinsey Global Institute", year: 2020, url: "https://www.mckinsey.com/~/media/mckinsey/business%20functions/sustainability/our%20insights/will%20india%20get%20too%20hot%20to%20work/will-india-get%20too-hot-to-work-vf.pdf", kind: "Report", expect: T.mck_2020 },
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
const fp = path.join(__dirname, "refs-wef.json"), refs = JSON.parse(fs.readFileSync(fp, "utf8"));
for (const r of refs) {
  const earlier = EARLIER.get(r.url) || (key(r.title).length >= 40 && EARLIER.get(key(r.title)));
  const twin = seen.get(r.url);   // the same source cited twice (an "Ibid" written out)
  r.reuse = earlier || twin || "";
  if (r.reuse) continue;
  const s = { type: "source", id: "hr-wef-" + r.n, title: r.title, publisher: `World Economic Forum, 2025, endnote ${r.n}`, year: r.year, kind: /doi\.org|pubmed|ncbi|sciencedirect|onlinelibrary|thelancet/.test(r.url) ? "Peer-reviewed article" : "Web page or document", url: r.url, expect: [r.term], citation: r.cite, note: NOTE };
  seen.set(r.url, s.id);
  R.push(s);
}
fs.writeFileSync(fp, JSON.stringify(refs, null, 1) + "\n");

fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const out = R.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined && v !== null)));
const ids = new Set(); out.forEach(s => { if (ids.has(s.id)) throw new Error("duplicate id " + s.id); ids.add(s.id); });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nDocuments the owner shared on 5 December 2026 (the World Economic Forum's January 2025 report Insuring Against Extreme Heat with its endnotes, a June 2026 World Economic Forum story with the Asian Development Bank, and two McKinsey Global Institute pieces on India), staged by \`research/2026-12/heat-reports/stage-2.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line reaches the site only when the terms it rests on were found.\n\nNot staged, by choice: a 2021 US National Intelligence Estimate on climate change and national security, and a 2022 Army University Press book on climate change and the military. Both were read; they say little about heat itself, and their framing of countries as security risks sits outside the site's humble, no-ranking voice.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${REPORTS.length} documents, ${out.length - REPORTS.length} endnotes; ${refs.filter(r => r.reuse).length} endnotes reuse an earlier id)`);
