// Phase 6.0, prompt 01: pilots the codebook on seven stories using real repository records.
// Each tag names a record (file + id, checked to exist here) and codebook keys (checked to exist and not be quarantined).
// These are trial tags for reviewing the codebook, not assignments: none is written to the site, and none says a measure
// was carried out in a place. Writes pilot.md beside this file.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../../..");
const G = require(path.join(ROOT, "tools/source-gate.js"));
const { C } = require("./codebook.js");
const ids = require("./ids.json").keys;
const queued = new Set(fs.readFileSync(path.join(__dirname, "review-queue.csv"), "utf8").split("\n").filter(l => l.includes("quarantined-concept")).map(l => l.split(",")[2]));
const fail = [];
const has = (file, id) => { const t = fs.readFileSync(path.join(ROOT, file), "utf8"); return t.includes('"' + id + '"'); };
const R = (file, id, tags, note) => ({ file, id, tags, note });
const S = (id, tags, note) => ({ file: "source:" + id, id, tags, note });

const STORIES = [
  { title: "1. Akola: women trading outdoors who cannot leave their stalls", ask: "Measures that work without grid electricity, outcomes studied, who could maintain them, questions on income, care and access.", rows: [
    R("data/core/LIVE_CITIES.json", "akola", ["t16-urban"], "A place entity. Context tags come only from what the place record states (it states no climate class); no measure is inferred as carried out here."),
    R("solutions/index.json", "passive_public_shade_structures", ["t09-shade", "t08-solar", "t03-market", "t02-duration"], "A solution type; its card states where it was documented, never Akola."),
    R("solutions/index.json", "passive_street_trees", ["t09-trees", "t08-solar", "t10-long", "t10-maintenance"], ""),
    R("solutions/index.json", "sx_public_drinking_water_points", ["t09-water", "t08-recovery"], ""),
    S("ccs-wiego-pb34", ["t04-vendors", "t03-market", "t05-tenure"], "The checked term names shade, water and rest spaces absent from vending zone planning."),
    R("data/site/equity-taxonomy.json", "p-informal", ["t04-informal"], "Equity labels map one to one."),
    R("data/site/equity-taxonomy.json", "p-carers", ["t04-carers", "t05-care"], ""),
    R("data/site/equity-taxonomy.json", "v-earnings", ["t08-income", "t14-income"], "The income question in the export."),
    R("data/site/equity-taxonomy.json", "v-access", ["t14-equitable", "t05-mobility"], "The access question in the export."),
  ], gaps: ["No facet carries a measure's energy need (works without grid electricity). T16 unreliable electricity describes a place, not a measure. Proposed for prompt 02 as a typed attribute of solution entities, not a concept.", "Who maintains a shade structure is a role (T11 Maintainer) on a protection record; the solution card holds no role, so the export can only ask the question."] },
  { title: "2. A funder: a payment reaching workers, apart from an announcement", ask: "Evidence that money reached people, kept apart from a policy or product announcement.", rows: [
    R("research/2026-12/heat-insurance/wave-a/records.json", "prod-vimosewa-heat-v2", ["t12-parametric", "t12-index-trigger", "t11-riskcarrier", "t04-informal", "t04-gender"], "A product version entity."),
    S("fin-2026-ilo-sewa-resilience", ["t12-premium", "t12-payout"], "The checked terms give a premium and a loss ratio: amounts of two kinds, never added together. A loss ratio is not household receipt."),
    S("uhr-go-bd032-fr", ["t12-receipt", "t10-anticipatory"], "The final report documents cash received by households (BDT 5,000; 94 per cent of households): household receipt, from the operation's own report."),
    R("data/core/GLOSSARY.json", "parametric", ["t12-parametric"], ""),
  ], gaps: ["The site's insurance records hold payouts by scheme; household receipt is documented for the Bangladesh operation only. The kind-of-amount subfacet keeps them apart, so a query for receipt returns one record and says so."] },
  { title: "3. A researcher: definitions, mappings, historical IDs, reproducible extracts", ask: "Definitions with sources, credible external mappings, stable IDs and an extract that can be rebuilt.", rows: [
    S("tx-ipcc-ar6-wg2-gloss", ["t05-root", "t01-uhi", "t08-transfer-risk", "t09-warning"], "Candidate mappings (direction local to external): vulnerability closeMatch, urban heat island closeMatch, residual risk relatedMatch, early warning system broadMatch. Typed in prompt 02 against mapping-schema.json."),
    S("tx-ah-what-is-aa", ["t10-anticipatory", "t10-readiness", "t12-pooled"], "Anticipatory action: closeMatch; the checked page says it is no substitute for other measures."),
    S("tx-mdb-adapt-method", ["t12-contribution", "t12-direct"], "The three-step method (context, intent, link) grounds the contribution axis; no MDB figure is copied."),
    S("src-hv-s8", ["t09-warning", "t01-heatwave"], "WMO-No. 1142 heat-health warning guidance."),
  ], gaps: ["UNDRR's heatwave hazard profile, ISO 7243, the Climate Bonds resilience criteria and the W3C SKOS, JSON-LD and PROV pages did not pass the source check (blocked or not found). Mappings to them wait for a restaged copy; the vocabulary does not cite them meanwhile.", "IDs in ids.json are assigned once and never reused; a retired concept will keep its ID with replacedBy (prompt 02)."] },
  { title: "4. Bangladesh: a heat warning operation", ask: "Trace forecast, trigger, early action and money for one operation.", rows: [
    S("uhr-go-bd032-eap", ["t12-forecast-trigger", "t10-readiness"], "EAP2023BD05: an early action protocol with a two-day trigger. The protocol is not an activation."),
    S("uhr-go-bd032-act", ["t10-anticipatory", "t15-operational"], "MDRBD032: the activation, an event entity in prompt 02, dated, with its own status."),
    S("uhr-go-bd032-fr", ["t12-receipt", "t11-implementer"], ""),
    S("src-fo-ifrc-dref", ["t12-pooled", "t11-funder"], ""),
  ], gaps: ["The Bangla warning categories were read in news only (the checked page found মৃদু তাপপ্রবাহ, mild heatwave; the agency name was not found). No Bangla alias enters the codebook until the meteorological department's own page is checked."] },
  { title: "5. An agricultural heat case", ask: "From crop loss to debt, storage and farm workers.", rows: [
    R("data/core/LOOPS.json", "farmdebt", ["t07-debt-loop", "t06-crop", "t06-debt"], ""),
    R("data/core/LEVERS.json", "heatseed", ["t09-seed"], "The pilot found no T09 concept for farm measures; four were added (agricultural heat measure, heat-tolerant variety, farm-gate cold storage, livestock)."),
    R("data/core/LEVERS.json", "farmgatecold", ["t09-coldchain", "t07-food"], ""),
    R("solutions/index.json", "passive_mobile_farmworker_shade", ["t09-shade", "t03-farm", "t04-farmers"], ""),
    S("src-ct-bc-women", ["t04-gender", "t05-care", "t13-survey"], "A survey of women cotton farmers; unpaid care work named."),
  ], gaps: ["Crop insurance records (T12) and crop loss (T06) meet only through the farm-debt loop; prompt 03 can tag the insurance products with T03 farm where the product says so."] },
  { title: "6. Indoor night exposure", ask: "Hot rooms at night in informal housing.", rows: [
    S("ccs-iied-indoor", ["t01-indoor", "t01-hotnight", "t02-indoor", "t13-field", "t05-housing"], "The checked terms report indoor temperatures up to 9 degrees above outside and rooms that do not cool at night."),
    R("data/core/LEVERS.json", "coolnights", ["t10-overnight", "t08-recovery"], ""),
    R("data/core/LOOPS.json", "sleep", ["t06-sleep"], ""),
    R("data/site/equity-taxonomy.json", "p-tenants", ["t04-tenants", "t05-tenure"], ""),
  ], gaps: ["Indoor operative temperature (the candidate) has no checked definition; the broader concept Indoor temperature is used, with the stricter form as an alias to confirm."] },
  { title: "7. A school", ask: "Hot classrooms, learning and who pays to keep a fix working.", rows: [
    R("data/core/LOOPS.json", "school", ["t06-learning", "t07-education"], ""),
    R("data/core/LEVERS.json", "keepinschool", ["t03-school", "t14-learning"], ""),
    R("solutions/index.json", "passive_cool_roof_coating", ["t09-coolroof", "t08-solar", "t10-maintenance", "t12-opex"], "Recoating is a running cost; the card's own maintenance line decides it in prompt 03."),
    R("data/site/equity-taxonomy.json", "p-children", ["t04-children"], ""),
  ], gaps: ["No record holds classroom temperatures; outcome T14 learning conditions stays an intended outcome unless a study measured it."] },
];

const used = new Set();
let md = "# Pilot: the codebook on seven stories\n\nGenerated by `pilot.js`. Each row is a real record (its file and id are checked to exist) tagged by hand with codebook concepts. These are trial tags to test the codebook, not assignments: nothing here reaches the site, and no tag says a measure was carried out in a place.\n";
for (const s of STORIES) {
  md += `\n## ${s.title}\n\n${s.ask}\n\n| Record | Concepts | Note |\n| --- | --- | --- |\n`;
  for (const r of s.rows) {
    if (r.file.startsWith("source:")) { if (!G.get(r.id)) fail.push("not a staged source " + r.id); else if (!G.passed(r.id)) fail.push("source did not pass " + r.id); }
    else if (!has(r.file, r.id)) fail.push(`record not found: ${r.file} ${r.id}`);
    for (const k of r.tags) { if (!ids[k]) fail.push(`unknown concept ${k}`); if (queued.has(k)) fail.push(`quarantined concept used ${k}`); used.add(k); }
    md += `| \`${r.file.startsWith("source:") ? r.file : r.file + "#" + r.id}\` | ${r.tags.map(k => C.find(c => c.key === k).label + " (" + ids[k] + ")").join("; ")} | ${r.note} |\n`;
  }
  md += "\nGaps found:\n\n" + s.gaps.map(g => "- " + g).join("\n") + "\n";
}
const facets = new Set([...used].map(k => C.find(c => c.key === k).facet));
md += `\n## Reach of the pilot\n\nConcepts used: ${used.size} of ${C.length}. Facets touched: ${facets.size} of 16 (${[...facets].sort().join(", ")}).\n`;
md += `\n## Language test (Hindi, Marathi, Bangla)\n\nTerms were tested against the original documents through the source check, not against translations. No translation was reviewed by a speaker.\n
| Term | Language | Original document | Found | Reading |
| --- | --- | --- | --- | --- |
| उष्णतेची लाट | Marathi | Maharashtra state heat action plan (\`ch-mh-plan\`) | ${G.found("ch-mh-plan", ["उष्णतेची लाट"]) ? "yes" : "no"} | Heatwave. Added as an alias of Heatwave with this source. |
| तीव्र उष्णतेची लाट | Marathi | same | ${G.found("ch-mh-plan", ["तीव्र उष्णतेची लाट"]) ? "yes" : "no"} | Severe heatwave: a warning category of that plan, kept as an attribute of a warning event, not a concept. |
| 4.5°C ते 6.4°C | Marathi | same | ${G.found("ch-mh-plan", ["4.5°C ते 6.4°C"]) ? "yes" : "no"} | A departure-from-normal band in that plan's criteria. A jurisdictional threshold: not copied into any definition. |
| लू | Hindi | IMD Do's and Don'ts on heat wave, Hindi (\`tx-imd-dos-hindi\`) | ${G.found("tx-imd-dos-hindi", ["लू"]) ? "yes" : "no"} | The page uses it in लू लगने (सनस्ट्रोक), heatstroke, while north Indian usage also names a hot dry wind. A homonym: kept out of the aliases of both Dry heat and Heat-related illness until a reviewer decides. |
| মৃদু তাপপ্রবাহ | Bangla | Daily Star Bangla news (\`tx-bd-ds-bn-heat\`, contextual) | ${G.found("tx-bd-ds-bn-heat", ["মৃদু তাপপ্রবাহ"]) ? "yes" : "no"} | Mild heatwave, a category of the Bangladesh Meteorological Department as reported in news. The department's own page was not checked; no alias added. |
| उष्माघात | Marathi | Maharashtra plan text | read in the checked page, not a staged term | Heatstroke. A candidate alias for Heat-related illness; stage it as a term before use. |
`;
md += "\nGaps by theme (language, geography, gender, informal work, disability):\n\n- Language: one Marathi alias confirmed; Hindi and Bangla held. Sinhala, Nepali, Thai, Bahasa and Filipino not tested in this phase.\n- Geography: stories sit in India and Bangladesh; Southeast Asian usage (PAGASA heat index, Singapore WBGT) is cited but not piloted.\n- Gender: carried by T04 and the equity provisions; no concept separates who decides in a household (T05 limited decision authority covers it).\n- Informal work: well covered (T04 informal, vendors, home-based; T05 insecure work).\n- Disability: T04 and T05 carry it, but no pilot record tags it; the disability page's studies are the first test in prompt 03.\n";
if (fail.length) { console.error("pilot.js stopped:\n  " + fail.join("\n  ")); process.exit(1); }
fs.writeFileSync(path.join(__dirname, "pilot.md"), md);
console.log(`pilot: ${STORIES.reduce((a, s) => a + s.rows.length, 0)} records, ${used.size} concepts, ${facets.size} facets`);
