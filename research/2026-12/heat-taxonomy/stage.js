// Common Shade Phase 6.0 (prompt 01, step 2): stages the framework documents the heat vocabulary rests on that no
// earlier batch had checked, in data/inbox/2026-12-heat-taxonomy/ (month: 2026-12-heat-taxonomy for verify-sources.yml).
// Terms are words seen in the document (read locally from the saved PDF text, or on the page) or, where the page could
// not be read from this session, wording reported for it: verify-sources.yml decides. A concept reference that rests on
// a term the check did not find stays quarantined (review-queue.csv). A source checked in an earlier batch keeps its id
// and is restaged at the same address only to check new terms (tools/source-gate.js merges them).
// Rerun: node research/2026-12/heat-taxonomy/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "..", "..", "data", "inbox", "2026-12-heat-taxonomy");
const S = (id, title, publisher, year, kind, family, url, expect, note) => ({ type: "source", id, title, publisher, year, kind, family, url, expect, note: note || "Staged for the Common Shade heat vocabulary (Phase 6.0): a definition or usage the vocabulary records." });
const SOURCES = [
  // hazard and risk
  S("tx-undrr-mh0501", "Hazard Information Profile MH0501: Heatwave", "UNDRR and ISC", 2025, "Hazard definition (web page)", "hazard",
    "https://www.undrr.org/understanding-disaster-risk/terminology/hips/mh0501",
    ["subtle onset and cessation", "a duration of at least two to three days", "discernible impact on human activities", "urban heat island"]),
  S("tx-pw-mh0501", "Hazard Information Profile MH0501: Heatwave (PreventionWeb copy)", "UNDRR via PreventionWeb", 2025, "Hazard definition (web page)", "hazard",
    "https://www.preventionweb.net/understanding-disaster-risk/terminology/hips/mh0501",
    ["subtle onset and cessation", "a duration of at least two to three days", "discernible impact on human activities", "urban heat island"]),
  S("tx-ipcc-ar6-wg2-gloss", "Annex II: Glossary, Climate Change 2022: Impacts, Adaptation and Vulnerability", "IPCC Working Group II", 2022, "Glossary (PDF)", "hazard",
    "https://www.ipcc.ch/report/ar6/wg2/downloads/report/IPCC_AR6_WGII_Annex-II.pdf",
    ["The presence of people", "The propensity or predisposition to be adversely affected", "The potential for adverse consequences", "Maladaptation", "Residual risk", "Urban heat island", "Early warning system"]),
  S("tx-wmo-1310", "Guidelines on the Definition and Characterization of Extreme Weather and Climate Events (WMO-No. 1310)", "World Meteorological Organization", 2023, "Guidelines (PDF)", "hazard",
    "https://digitallibrary.un.org/record/4012890/files/Guidelines.pdf",
    ["WMO-No. 1310", "heatwave", "extreme event"]),
  // measurement, health and labour
  S("tx-iso-7243", "ISO 7243:2017 Ergonomics of the thermal environment: assessment of heat stress using the WBGT index", "International Organization for Standardization", 2017, "Standard (public abstract)", "measure",
    "https://www.iso.org/standard/67188.html", ["ISO 7243:2017", "WBGT", "heat stress"]),
  S("ew-ilo-2024", "Heat at work: Implications for safety and health", "International Labour Organization", 2024, "Report (PDF)", "measure",
    "https://www.ilo.org/sites/default/files/2024-07/ILO_OSH_Heatstress-R16.pdf", ["heat stress", "heat strain", "wet bulb globe temperature", "informal economy"],
    "Staged earlier in 2026-12-esg-workplace at the same address; restaged to check the vocabulary's terms."),
  S("tx-ghhin-hap-assess", "An Assessment of Heat Action Plans: Global standards, good practices and partnerships", "ClimaHealth (on the GHHIN library)", 2025, "Report (PDF)", "measure",
    "https://heathealth.info/wp-content/uploads/Assessment-of-Heat-Action-Plans-3.pdf",
    ["Global standards, good practices and partnerships", "Decision Support Package", "metrics-based evaluation", "vulnerability assessments"],
    "A lead the kit names. Its plan scores are not used: Common Shade does not rank plans."),
  // humanitarian operations
  S("tx-ah-what-is-aa", "What Is Anticipatory Action?", "Anticipation Hub", 2026, "Explainer (web page)", "humanitarian",
    "https://www.anticipation-hub.org/about/what-is-anticipatory-action",
    ["acting ahead of a predicted hazardous event", "is based on forecasts or predictive analyses", "threshold levels that are used to release the funds", "core components are pre-agreed by stakeholders", "should not be seen as a substitute"]),
  // finance
  S("tx-mdb-adapt-method", "Joint Methodology for Tracking Climate Change Adaptation Finance (extract of the 2021 Joint Report on MDBs' Climate Finance)", "Multilateral development banks (ADB copy)", 2023, "Methodology (PDF)", "finance",
    "https://www.adb.org/sites/default/files/institutional-document/913431/mdbs-joint-tracking-climate-change-adaptation-finance.pdf",
    ["context of vulnerability to climate change", "explicit statement of intent", "clear and direct link", "incremental approach", "proportional approach"]),
  S("tx-cbi-resilience-2024", "Climate Bonds Resilience Taxonomy Methodology", "Climate Bonds Initiative", 2024, "Methodology (PDF)", "finance",
    "https://www.climatebonds.net/files/documents/publications/Climate-Bonds_Resilience-Methodology_2024.pdf",
    ["interim screening criteria", "Adapting measure", "enabling measure", "maladaptation", "maintain their essential function"]),
  // interoperability
  S("tx-w3c-skos", "SKOS Simple Knowledge Organization System Reference", "W3C", 2009, "Specification (web page)", "interop",
    "https://www.w3.org/TR/skos-reference/", ["skos:exactMatch", "skos:closeMatch", "skos:broadMatch", "skos:related", "skos:prefLabel", "transitive", "symmetric"]),
  S("tx-w3c-jsonld11", "JSON-LD 1.1", "W3C", 2020, "Specification (web page)", "interop",
    "https://www.w3.org/TR/json-ld11/", ["JSON-LD is a lightweight syntax to serialize Linked Data in JSON", "@context"]),
  S("tx-w3c-provo", "PROV-O: The PROV Ontology", "W3C", 2013, "Specification (web page)", "interop",
    "https://www.w3.org/TR/prov-o/", ["A derivation is a transformation of one entity into another", "with some fixed aspects", "prov:wasDerivedFrom"]),
  S("tx-dcmi-terms", "DCMI Metadata Terms", "Dublin Core Metadata Initiative", 2020, "Specification (web page)", "interop",
    "https://www.dublincore.org/specifications/dublin-core/dcmi-terms/", ["DCMI Metadata Terms", "A related resource from which the described resource is derived"]),
  S("tx-json-schema-2020-12", "JSON Schema: A Media Type for Describing JSON Documents (draft 2020-12)", "JSON Schema", 2022, "Specification (web page)", "interop",
    "https://json-schema.org/draft/2020-12/json-schema-core", ["A Media Type for Describing JSON Documents", "$defs", "$schema"]),
  // local-language usage (original script, checked in the original document)
  S("ch-mh-plan", "Maharashtra State Heat Action Plan 2024 (Marathi)", "Government of Maharashtra", 2024, "Government plan (PDF, Marathi)", "language",
    "https://cdnbbsr.s3waas.gov.in/s36143cc48107351648de16d8367dc5db4/uploads/2025/03/20250313742462885.pdf", ["उष्णतेची लाट", "तीव्र उष्णतेची लाट", "4.5°C ते 6.4°C"],
    "Staged earlier in 2026-11-city-heat at the same address; restaged to check the Marathi terms the vocabulary records."),
  S("tx-imd-dos-hindi", "Heat wave: Dos and Don'ts (Hindi)", "India Meteorological Department (Agromet)", 2024, "Advisory (PDF, Hindi)", "language",
    "https://imdagrimet.gov.in/Files/Dos_Donts/Dos_Donts_Hindi/Dos_Donts_HeatWave_Hindi.pdf", ["लू"],
    "A probe for the Hindi word IMD prints for a heat wave; Hindi PDFs set in older fonts may not extract, in which case nothing is recorded."),
  S("tx-bd-ds-bn-heat", "দেশের বিভিন্ন স্থানে মৃদু তাপপ্রবাহ অব্যাহত থাকতে পারে", "The Daily Star (Bangla), reporting the Bangladesh Meteorological Department", 2026, "News report (Bangla)", "language",
    "https://bangla.thedailystar.net/news/bangladesh/news-3930031", ["মৃদু তাপপ্রবাহ", "আবহাওয়া অধিদপ্তর"],
    "A contextual reference for the Bangla word in use; it reports the meteorological department's wording and is not the department's own text.")
];
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(SOURCES, null, 2) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), "# 2026-12-heat-taxonomy\n\nFramework documents behind the Common Shade heat vocabulary (Phase 6.0), staged by `research/2026-12/heat-taxonomy/stage.js` and checked with `verify-sources.yml` (`month: 2026-12-heat-taxonomy`). A term not found here leaves the concept reference that rests on it in the review queue.\n");
console.log("staged", SOURCES.length, "sources in", path.relative(process.cwd(), OUT));
