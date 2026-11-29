#!/usr/bin/env node
// Common Shade, heat economy Phase 2, wave A (work and earnings; firms and value chains): stages the wave's new sources for
// checking on GitHub. Writes data/inbox/2026-12-heat-economy-wave-a/sources.json: one record per source, with every term
// the checker must find (the terms data/heat-economy/flows-wave-a.json cites). PMC articles are checked through Europe
// PMC's full text, as earlier batches did, since publisher pages block automated reading. Keeps the archived copies the
// checker saved (keyed by url), so a restage never undoes its work.
//   node research/2026-12/heat-economy-v1/wave-a/stage.js   then run verify-sources.yml with 2026-12-heat-economy-wave-a
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", ".."), B = "2026-12-heat-economy-wave-a";
const DIR = path.join(ROOT, "data", "inbox", B), OUT = path.join(DIR, "sources.json");
const EPMC = id => `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`;
const SOURCES = [
  { id: "hx-a-heat-debt", title: "Who Pays the Heat Debt? Ethics, Labour, and Governance in a Warming World", publisher: "Developing World Bioethics (open access, as listed by Europe PMC)", year: 2026, pmcid: "PMC13570764", kind: "review", where: "Global, with South Asia",
    expect: ["continuing work to avoid wage loss", "approximately 72% of this exposure", "only 7% of global labour compensation", "fail to provide income support when work must be halted due to heat", "very few brands have detailed policies or financing for heat adaptation in their supplier codes of conduct", "rarely earmark resources for workplace cooling infrastructure or social protection", "South Asia is expected to lose more than 5% of working hours in some countries", "470 billion labour hours were lost globally in agriculture in 2021"] },
  { id: "hx-a-heat-policies", title: "Occupational heat protection policies", publisher: "Bulletin of the World Health Organization (CC BY IGO, as listed by Europe PMC)", year: 2026, pmcid: "PMC13527680", kind: "policy", where: "Global",
    expect: ["who cannot stop work without losing income", "relying only on obligations placed on formal employers will leave many exposed informal workers outside protection"] },
  { id: "hx-a-nepal-migrants", title: "Heat Stress and Non-Traditional Chronic Kidney Disease (CKDnt) Among Nepali Migrant Workers: A Climate-Sensitive Global Health Perspective", publisher: "Open access journal article (CC BY, as listed by Europe PMC)", year: 2026, pmcid: "PMC13249586", kind: "review", where: "Nepal and destination countries",
    expect: ["Limited access to water and toilets led to deliberate fluid restriction", "to maintain productivity and avoid wage loss", "resulting in immediate loss of household income", "nearly one quarter of its gross domestic product", "limited political and regulatory incentive to enforce stringent occupational protections", "Return to Nepal is accompanied by high and recurrent costs of renal replacement therapy", "Monthly hemodialysis costs in Nepal are estimated at NPR 15,000", "average rural household income", "There is a lack of data on direct and indirect costs", "Workers collapsing from heat illness often faced termination without medical care or compensation"] },
  { id: "hx-a-bd-rmg-livelihoods", title: "The impact of climate change on the lives and livelihoods of readymade garment (RMG) workers: an exploratory study in selected readymade garment factories in Bangladesh", publisher: "Open access journal article (CC BY 4.0, as listed by Europe PMC)", year: 2023, pmcid: "PMC10662533", kind: "study", where: "Bangladesh",
    expect: ["none of these factories offered any risk allowance for sickness due to increased heat", "More than three-quarters of the respondents (78%) became sick because of increased heat while working", "But if we take leave they cut down our salary", "(about 59%)", "no extra fan/ air conditioning facility"] },
  { id: "hx-a-productivity-review", title: "Impacts of climate change on labor productivity: a narrative review", publisher: "Open access journal article (CC BY, as listed by Europe PMC)", year: 2025, pmcid: "PMC12688029", kind: "review", where: "Global, with India, Cambodia and Indonesia",
    expect: ["India and Cambodia reaching approximately 11% of annual hours compromised", "8.22% reduction in labor productivity"] },
  { id: "hx-a-sg-mom-rest", title: "FAQs on Heat stress measures for outdoor work", publisher: "Ministry of Manpower, Singapore", year: 2026, url: "https://www.mom.gov.sg/heat-stress-measures-for-outdoor-work/faqs-on-heat-stress-measures-for-outdoor-work", kind: "guidance", where: "Singapore",
    expect: ["considered paid working hours", "a minimum rest break of 10 minutes is required every hour"] }
];
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).filter(r => r.archive).map(r => [r.url, r.archive])) : {};
const flows = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "heat-economy", "flows-wave-a.json"), "utf8")).flows;
const bad = [];
flows.filter(f => f.ref.source && f.ref.source.startsWith("hx-a-")).forEach(f => { const s = SOURCES.find(x => x.id === f.ref.source);
  if (!s) bad.push(`${f.id}: source ${f.ref.source} not staged`); else f.ref.terms.forEach(t => { if (!s.expect.includes(t)) bad.push(`${f.id}: term "${t}" not in ${s.id}'s expect`); }); });
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
const out = SOURCES.map(s => { const url = s.url || EPMC(s.pmcid);
  return Object.assign({ id: s.id, type: "source", title: s.title, publisher: s.publisher, year: s.year, url, kind: s.kind, where: s.where, expect: s.expect },
    s.pmcid ? { pmcid: s.pmcid, copies: [`https://pmc.ncbi.nlm.nih.gov/articles/${s.pmcid}/`] } : {}, prev[url] ? { archive: prev[url] } : {},
    { note: "Staged from heat economy wave A to check the source holds these terms before any record rests on it. Not published from the inbox." }); });
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(DIR, "README.md"), `# Heat economy, wave A (work and earnings; firms and value chains): sources to check

Staged by research/2026-12/heat-economy-v1/wave-a/stage.js. Run .github/workflows/verify-sources.yml with
\`${B}\`; it fills link-check.json and _excerpts.json. Nothing here is published; a record in
data/heat-economy/flows-wave-a.json shows only when every term it cites was found on its source.
`);
console.log(`staged ${out.length} sources in data/inbox/${B}/sources.json`);
module.exports = SOURCES;
