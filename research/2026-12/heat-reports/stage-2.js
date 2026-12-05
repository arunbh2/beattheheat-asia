#!/usr/bin/env node
// Stages the second set of documents the owner shared on 5 December 2026, and every endnote the main report prints:
//   - World Economic Forum with Allianz, January 2025: Insuring Against Extreme Heat: Navigating Risks in a Warming World
//     (74 endnotes with links, in refs-wef.json, read from the copy the owner shared; "Ibid" and an endnote without a link are left out)
//   - World Economic Forum story with the Asian Development Bank, 17 June 2026: Extreme heat is the next big economic risk for Asia and the Pacific
//   - McKinsey Global Institute, February 2026: Addressing India's climate adaptation gap (first in Mint), and the report it draws on
//   - McKinsey Global Institute, 2020: Will India get too hot to work? (its footnotes print no links and are not staged)
//   - IMF Working Papers 2026/106 and 2024/202 (shared later the same day), and every reference they print with its title in
//     quotation marks (refs-imf.json; a few printed without quotation marks are not parsed)
//   - a 2021 US National Intelligence Estimate on climate and security and a 2022 Army University Press book on climate and the
//     military, staged for a short labelled note only (the owner asked for them to be reflected): they say little about heat
//     itself and frame countries as security risks, which the site does not adopt.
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
  { id: "hr2-imf-2026", title: "The Growth Effects of Natural Disasters: Evidence From A Novel Global Dataset Over 1970-2023 (IMF Working Paper 2026/106, full text)", publisher: "International Monetary Fund", year: 2026, url: "https://www.imf.org/-/media/files/publications/wp/2026/english/wpiea2026106-print-pdf.pdf", kind: "Working paper", expect: T.imf_2026 },
  { id: "hr2-imf-2026-page", title: "The Growth Effects of Natural Disasters: Evidence From A Novel Global Dataset Over 1970-2023 (publication page)", publisher: "International Monetary Fund", year: 2026, url: "https://www.imf.org/en/publications/wp/issues/2026/06/05/the-growth-effects-of-natural-disasters-evidence-from-a-novel-global-dataset-over-1970-2023-576571", kind: "Working paper", expect: T.imf_2026_abstract },
  { id: "hr2-imf-2026-doi", title: "The Growth Effects of Natural Disasters (IMF Working Paper 2026/106, DOI record)", publisher: "International Monetary Fund", year: 2026, url: "https://doi.org/10.5089/9798229049689.001", kind: "Working paper", expect: T.imf_2026_abstract },
  { id: "hr2-imf-2024", title: "Rising Temperature, Nuanced Effects: Evidence from Seasonal and Sectoral Data (IMF Working Paper 2024/202)", publisher: "International Monetary Fund", year: 2024, url: "https://imf.org/-/media/Files/Publications/WP/2024/English/wpiea2024202-print-pdf.ashx", kind: "Working paper", expect: T.imf_2024 },
  { id: "hr2-imf-2026-repec", title: "The Growth Effects of Natural Disasters: Evidence From A Novel Global Dataset Over 1970-2023 (IMF Working Paper 2026/106, RePEc record with abstract)", publisher: "RePEc (IDEAS), record of an International Monetary Fund working paper", year: 2026, url: "https://ideas.repec.org/p/imf/imfwpa/2026-106.html", kind: "Working paper", expect: [...T.imf_2026_abstract, "196 countries over the period 1970"] },
  { id: "hr2-imf-2024-repec", title: "Rising Temperature, Nuanced Effects: Evidence from Seasonal and Sectoral Data (IMF Working Paper 2024/202, RePEc record with abstract)", publisher: "RePEc (IDEAS), record of an International Monetary Fund working paper", year: 2024, url: "https://ideas.repec.org/p/imf/imfwpa/2024-202.html", kind: "Working paper", expect: ["hotter spring and summer temperatures reduce growth in real value-added of manufacturing", "most significantly, of agriculture", "larger and more persistent than the positive effect of a warmer winter"] },
  { id: "hr2-nie-2021", title: "Climate Change and International Responses Increasing Challenges to US National Security Through 2040 (National Intelligence Estimate)", publisher: "US National Intelligence Council", year: 2021, url: "https://www.dni.gov/files/ODNI/documents/assessments/NIE_Climate_Change_and_National_Security.pdf", kind: "Government assessment", expect: T.nie },
  { id: "hr2-army-2022", title: "Climate Change and National Security: Implications for the Military", publisher: "Army University Press", year: 2022, url: "https://www.govinfo.gov/content/pkg/GOVPUB-D110-PURL-gpo216189/pdf/GOVPUB-D110-PURL-gpo216189.pdf", kind: "Book", expect: T.army },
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

// the two IMF working papers' references (titles printed in quotation marks; printed without links, so
// tools/resolve-citations.js links each only where Europe PMC or Crossref holds the same title and year)
const fi = path.join(__dirname, "refs-imf.json"), imf = JSON.parse(fs.readFileSync(fi, "utf8"));
for (const r of imf) {
  const k = key(r.title);
  let earlier = EARLIER.get(k);
  if (!earlier && k.length >= 40) for (const [t, id] of EARLIER) if (t.length >= 40 && !t.startsWith("http") && (t.startsWith(k) || k.startsWith(t))) { earlier = id; break; }
  const twin = seen.get(k + "|" + r.year);
  r.reuse = earlier || twin || "";
  if (r.reuse) continue;
  const id = `hr-${r.paper}-${r.n}`, label = r.paper === "imf2026" ? "IMF Working Paper 2026/106" : "IMF Working Paper 2024/202";
  R.push({ type: "source", id, title: r.title, publisher: `${label}, reference`, year: r.year, kind: "Peer-reviewed article or working paper", cite: { title: r.title, year: r.year }, expect: [r.term], citation: r.cite, note: NOTE });
  seen.set(k + "|" + r.year, id);
}
fs.writeFileSync(fi, JSON.stringify(imf, null, 1) + "\n");

fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const out = R.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { url: s.url || p.url, resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined && v !== null)));
const ids = new Set(); out.forEach(s => { if (ids.has(s.id)) throw new Error("duplicate id " + s.id); ids.add(s.id); });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nDocuments the owner shared on 5 December 2026 (the World Economic Forum's January 2025 report Insuring Against Extreme Heat with its endnotes, a June 2026 World Economic Forum story with the Asian Development Bank, and two McKinsey Global Institute pieces on India), staged by \`research/2026-12/heat-reports/stage-2.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line reaches the site only when the terms it rests on were found.\n\nA 2021 US National Intelligence Estimate on climate change and national security and a 2022 Army University Press book on climate change and the military are staged for one short labelled note only: they say little about heat itself, and the site does not adopt their framing of countries as security risks.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${REPORTS.length} documents, ${out.length - REPORTS.length} endnotes; ${refs.filter(r => r.reuse).length} endnotes reuse an earlier id)`);
