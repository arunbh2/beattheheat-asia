// Phase 5.4A claims registry: every statement Common Shade takes from the five documents, with where it sits, what
// kind of statement it is and where it may go. A claim reaches a page only when the source check found every one of
// its `terms` in the document at its address (tools/source-gate.js found()); until then it is held.
//
// Fields (the brief's list): id (stable, never renumbered), doc and parent (the staged source), author (the chapter's
// authors where a document has chapters), at ({ pdf, printed } page), url/doi (from sources.js), type, geography,
// boundary (version of the units mapped), period, units, denominator, subgroup, method, uncertainty, reuse (from the
// document's licence), review (date read), dest (where it may be used), limit (what it does not show), terms.
// type: observed | self-reported | modelled | assumed | proposed | locally entered, plus "interpretation" for an
// author's argument (labelled as theirs wherever it is used).
// `supports` names other claims a claim leans on; ledger.js refuses a missing id and any loop.
"use strict";
const SRC = require("./sources.js");
const OFF = { A: 8, B: 2, C: 2, D: 1, E: 4 };      // printed page = PDF page - OFF (ledger.js checks this against the text)
const REVIEW = "2026-12-14";
const C = (id, doc, pdf, o) => Object.assign({ id, doc, parent: SRC.byDoc(doc).id, at: { pdf, printed: pdf == null ? null : String(pdf - OFF[doc]) },
  review: REVIEW, reuse: SRC.byDoc(doc).reuse, exports: SRC.byDoc(doc).exports, supports: [] }, o);
const IND = "India", NA = "not applicable";

const CLAIMS = [
  // A. CEEW, How Extreme Heat is Impacting India (2025)
  C("fc-a-hri", "A", 10, { type: "modelled", geography: IND, boundary: "734 districts (Survey of India boundaries as the report dates them)", period: "1982-2022 (hazard); Census 2011 and NFHS-5 (vulnerability)",
    units: "index class (five classes)", denominator: "districts", subgroup: NA, method: "hazard, exposure and vulnerability indicators, weights from stakeholder consultation (AHP), aggregated to districts",
    uncertainty: "not given per district", dest: ["map-tells"], limit: "a relative index for planning; it does not measure harm in any one district",
    terms: ["covers 734 districts across all Indian states", "based on 35 indicators"], also: ["fo-ceew-hri"] }),
  C("fc-a-imdaa", "A", 32, { type: "modelled", geography: IND, boundary: "12 km grid aggregated to districts", period: "1982-2022", units: "temperature, relative humidity",
    denominator: NA, subgroup: NA, method: "IMDAA reanalysis", uncertainty: "reanalysis, not station measurement", dest: ["map-tells", "map-cannot"],
    limit: "a 12 km cell averages streets, roofs and fields; a district figure averages again",
    terms: ["IMDAA provides data at a spatial resolution of 12 km"] }),
  C("fc-a-417", "A", 11, { type: "modelled", geography: IND, boundary: "734 districts", period: "as above", units: "districts", denominator: "734 districts",
    subgroup: "high and very high classes", method: "classification of the index", uncertainty: "class edges depend on the classification method", dest: ["map-tells"],
    limit: "a share of districts is not a share of people; the report gives both and they differ",
    terms: ["417 out of 734 Indian districts"], also: ["fo-ceew-hri"], supports: ["fc-a-hri"] }),
  C("fc-a-relative", "A", 11, { type: "interpretation", geography: IND, boundary: "734 districts", period: "as above", units: NA, denominator: NA, subgroup: "low and very low classes",
    method: "the authors' reading of their classes", uncertainty: NA, dest: ["map-cannot"], limit: "a low class is lower than other districts, not safe",
    terms: ["This does not indicate that these districts are free of heat risk"], supports: ["fc-a-hri"] }),
  C("fc-a-ground", "A", 15, { type: "proposed", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA, method: "the authors' stated next step",
    uncertainty: NA, dest: ["map-check"], limit: "names the step; does not describe how it is done",
    terms: ["will be validated through further ground-truthing"], also: ["fo-ceew-hri"], supports: ["fc-a-hri"] }),
  C("fc-a-haps", "A", 23, { type: "observed", geography: IND, boundary: "states and union territories", period: "plans available to the authors", units: "plans", denominator: "15 plans reviewed",
    subgroup: NA, method: "document review", uncertainty: "publicly available plans only", dest: ["hap-guide"], limit: "describes plans read, not what states did",
    terms: ["We reviewed 15 publicly available state and UT-level heat action plans", "only 2 had undertaken heat risk and vulnerability assessments"], also: ["fo-ceew-hri"] }),
  C("fc-a-sdmf", "A", 16, { type: "proposed", geography: IND, boundary: "states", period: NA, units: NA, denominator: NA, subgroup: NA, method: "the authors' recommendation",
    uncertainty: NA, dest: ["funding-question"], limit: "a recommendation, not a rule that applies",
    terms: ["Utilise the state disaster mitigation fund (SDMF) for heat risk reduction"], also: ["fo-ceew-hri"] }),

  // B. IECC, CHAITRA (September 2026)
  C("fc-b-ward", "B", 9, { type: "modelled", geography: "cities in India", boundary: "digitised ward boundaries", period: "April-July satellite composites", units: "per ward",
    denominator: "wards", subgroup: NA, method: "satellite land surface temperature, population and land cover aggregated to wards", uncertainty: "not given per ward",
    dest: ["map-tells"], limit: "a ward figure is an average of the ward", terms: ["not a ward priority ranking"] }),
  C("fc-b-agra-hotspot", "B", 17, { type: "modelled", geography: "Agra", boundary: "Agra Municipal Corporation wards", period: "as above", units: "ward layers", denominator: "wards", subgroup: NA,
    method: "comparison of the hotspot layer with the composite index", uncertainty: NA, dest: ["agra-example", "map-cannot"],
    limit: "a hot surface and many exposed people are different findings; a field visit asks which one a decision rests on",
    terms: ["ranks low on population exposure or vulnerability"], supports: ["fc-b-ward"] }),
  C("fc-b-roof", "B", 21, { type: "assumed", geography: "Agra", boundary: "25 high-priority wards", period: "as above", units: "hectares", denominator: "dark built surface",
    subgroup: NA, method: "half of dark built surface taken as rooftop", uncertainty: "an assumption the report names", dest: ["agra-example", "map-check"],
    limit: "the rooftop share is assumed; roofs, ownership and load are checked on site", terms: ["50% rooftop assumption"] }),
  C("fc-b-ward-avg", "B", 21, { type: "interpretation", geography: "Agra", boundary: "wards", period: NA, units: NA, denominator: NA, subgroup: NA, method: "the authors' caveat",
    uncertainty: NA, dest: ["map-cannot"], limit: "a ward average can hide the roofs that matter", terms: ["the ward level average"] }),
  C("fc-b-trees-land", "B", 24, { type: "interpretation", geography: "Agra", boundary: "wards", period: NA, units: NA, denominator: NA, subgroup: NA, method: "the authors' caveat",
    uncertainty: NA, dest: ["map-check", "pathway-housing"], limit: "priority is not space: land for planting is checked on the ground",
    terms: ["Ground-truthing is still needed to ensure there is land available for tree plantation"] }),
  C("fc-b-daytime", "B", 33, { type: "interpretation", geography: "cities in India", boundary: "wards", period: "peak heat hours", units: "people", denominator: NA, subgroup: "people at work by day",
    method: "the authors' note on residential population data", uncertainty: NA, dest: ["map-cannot", "pathway-market"],
    limit: "residential counts miss who is present at work in the afternoon", terms: ["will have WorldPop values that undercount the population present during peak heat hours"] }),
  C("fc-b-smooth", "B", 35, { type: "interpretation", geography: "cities in India", boundary: "wards", period: NA, units: NA, denominator: NA, subgroup: NA, method: "the authors' limitation",
    uncertainty: NA, dest: ["map-cannot"], limit: "variation inside a ward is not shown", terms: ["Ward-level aggregation smooths intra-ward variation"] }),
  C("fc-b-hap-shift", "B", 3, { type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA, method: "the authors' framing",
    uncertainty: NA, dest: ["hap-guide"], limit: "the authors' description of how plans have changed", terms: ["India’s principal framework for urban heat preparedness"] }),

  // C. IECC, EHI-N* (September 2026)
  C("fc-c-same", "C", 27, { type: "modelled", geography: NA, boundary: NA, period: NA, units: "zone (1 to 6)", denominator: NA, subgroup: "Indian reference adult as the model sets it",
    method: "heat balance model at three activity and sun settings", uncertainty: "not validated for Indian workers (see fc-c-valid)", dest: ["same-afternoon"],
    limit: "one weather condition, a model of a body, not a measurement of a person; no zone is a safe hour or a limit for anyone",
    terms: ["correspond to Zone 4 at MET 3, Zone 5 at MET 6, and Zone 6 at MET 6*", "for example 34°C and 60% RH", "light work in shade (MET 3)", "heavy work in full sun"], supports: ["fc-c-valid"] }),
  C("fc-c-share", "C", 4, { type: "modelled", geography: IND, boundary: "ERA5 grid cells", period: "April to June, 2020 to 2025", units: "share of land area", denominator: "India's land area",
    subgroup: "heavy outdoor work in sun (EHI-6*)", method: "the model run on reanalysis weather", uncertainty: "model and reanalysis; not validated against field measurement",
    dest: ["same-afternoon", "measure-compare"], limit: "a share of land, not of people; a comparison of measures, not a count of harm",
    terms: ["83% of the country reached conditions where heavy outdoor work could drive core temperature up uncompensably", "only 25% of India met the IMD", "16% classified as Extreme Danger by the NOAA Heat Index", "EHI-6 (Shaded)", "44%", "All metrics evaluated 06:00 to 20:00 IST", "83% of land pixels in"] }),
  C("fc-c-valid", "C", 4, { type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: "Indian workers", method: "the authors' own limit",
    uncertainty: NA, dest: ["same-afternoon", "measure-compare"], limit: "the index's predictions for Indian workers are untested",
    terms: ["have not yet been validated against laboratory or field measurements"] }),
  C("fc-c-shram", "C", 4, { type: "observed", geography: IND, boundary: "districts", period: "as the document describes it", units: NA, denominator: NA, subgroup: "outdoor workers",
    method: "the authors' description of their dashboard", uncertainty: "the dashboard's current state is checked on its own page (gc-shram)", dest: ["same-afternoon"],
    limit: "described in the document; Common Shade does not stand in for it", terms: ["EHI-N* is freely available through the SHRAM dashboard"] }),
  C("fc-c-shram-live", "C", 4, { parent: "gc-shram", at: { pdf: null, printed: null, page: "https://shram.info/" }, type: "observed", geography: IND, boundary: "districts (0.25° grid aggregated)", period: "as read on 14 December 2026",
    units: "zone", denominator: NA, subgroup: "outdoor workers", method: "the dashboard's own page", uncertainty: "the page calls itself a beta", dest: ["same-afternoon"],
    limit: "a live tool run by others; its state changes and is read again before it is linked",
    terms: ["System for Heat Risk Assessment for Manual labor", "Beta version"] }),
  C("fc-c-public", "C", 34, { type: "modelled", geography: NA, boundary: NA, period: NA, units: "°C and zone", denominator: NA, subgroup: "heavy work in sun", method: "the model compared with the NOAA Heat Index",
    uncertainty: "as fc-c-valid", dest: ["measure-compare"], limit: "one worked condition", terms: ["The NOAA Heat Index reports 38°C (Extreme Caution)"], supports: ["fc-c-valid"] }),
  C("fc-c-clothing", "C", 6, { type: "interpretation", geography: NA, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA, method: "the authors' reading of other indices",
    uncertainty: NA, dest: ["measure-compare"], limit: "the authors' critique of other indices", terms: ["Many assume sedentary to light activity, shaded conditions, and light clothing"] }),

  // D. Khanduri et al. (2026), Environmental Research: Health
  C("fc-d-aor", "D", 2, { type: "self-reported", geography: IND, boundary: "LASI districts", period: "LASI Wave 1 (2017-2018); heat days from satellite records", units: "adjusted odds ratio",
    denominator: "14,594 adults aged 45 and over", subgroup: "all", method: "generalised linear mixed models; stroke ever diagnosed, as reported by the respondent",
    uncertainty: "95% CI 1.02 to 1.38", dest: ["pathway-clinic"], limit: "an association with prevalence, not proof that heat caused a stroke; no district map, no personal risk",
    terms: ["associated with 18% higher odds for stroke (AOR, 1.18; 95% CI, 1.02"] }),
  C("fc-d-self", "D", 4, { type: "self-reported", geography: IND, boundary: NA, period: "time of survey", units: NA, denominator: NA, subgroup: NA, method: "survey question",
    uncertainty: NA, dest: ["pathway-clinic"], limit: "self-report of a past diagnosis", terms: ["self-reported stroke prevalence"] }),
  C("fc-d-confirm", "D", 12, { type: "interpretation", geography: NA, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA, method: "the authors' limitation, citing a review",
    uncertainty: NA, dest: ["pathway-clinic"], limit: "self-reported strokes may be over-reported", terms: ["were not confirmed clinically"] }),
  C("fc-d-ac", "D", 12, { type: "interpretation", geography: NA, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA, method: "the authors' limitation",
    uncertainty: NA, dest: ["pathway-clinic"], limit: "cooling at home was not measured", terms: ["leaving the possibility of residual confounding"] }),

  // E. Salata Institute, Critical Perspectives on Extreme Heat in India (April 2026); each chapter credited to its authors
  C("fc-e-whom", "E", 22, { author: "Robert Douglas Meade, Aditya Valiathan Pillai, Satchit Balsari", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA,
    method: "chapter argument", uncertainty: NA, dest: ["same-afternoon"], limit: "a framing question, not a threshold", terms: ["too hot for whom"] }),
  C("fc-e-hap-term", "E", 29, { author: "Aditya Valiathan Pillai", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA,
    method: "chapter argument citing an implementation analysis", uncertainty: NA, dest: ["hap-guide"], limit: "the author's summary of one analysis",
    terms: ["falling short in the implementation of long-term structural changes"] }),
  C("fc-e-hap-impl", "E", 29, { author: "Aditya Valiathan Pillai", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA,
    method: "chapter argument", uncertainty: NA, dest: ["hap-guide"], limit: "the author's reading, labelled as such", terms: ["heat plans are written to be comprehensive rather than implementable"] }),
  C("fc-e-hap-power", "E", 29, { author: "Aditya Valiathan Pillai", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA,
    method: "chapter question", uncertainty: NA, dest: ["hap-guide"], limit: "a question to ask of a plan", terms: ["what authority is the coordinating institution vested with"] }),
  C("fc-e-lst", "E", 25, { author: "Rajan Rawal, Radhika Khosla", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA,
    method: "chapter argument with references", uncertainty: NA, dest: ["map-cannot", "agra-example"], limit: "surface maps miss nights, air temperature and humidity",
    terms: ["predominantly depict daytime land surface temperatures"] }),
  C("fc-e-roof", "E", 24, { author: "Rajan Rawal, Radhika Khosla", type: "interpretation", geography: NA, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA,
    method: "chapter argument", uncertainty: NA, dest: ["pathway-housing", "pathway-school"], limit: "walls, floors and windows matter beside the roof",
    terms: ["constitute only a small portion of a building"] }),
  C("fc-e-payout", "E", 32, { author: "Caroline Buckee, Owen Gow", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: "daily wage workers",
    method: "chapter argument", uncertainty: NA, dest: ["pathway-market", "funding-question"], limit: "a design problem the authors name, not an evaluation of any scheme",
    terms: ["must decide whether to stop working on a given day before knowing whether the payout conditions will be met"] }),
  C("fc-e-station", "E", 32, { author: "Caroline Buckee, Owen Gow", type: "interpretation", geography: NA, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA,
    method: "chapter argument", uncertainty: NA, dest: ["map-cannot", "map-check"], limit: "a station reading is not the heat inside a home or workplace",
    terms: ["While the closest weather station may record 45°C"] }),
  C("fc-e-informal", "E", 35, { author: "Rajesh Nayak, Sharon Block", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: "informal workers",
    method: "chapter question", uncertainty: NA, dest: ["pathway-market"], limit: "an open question the authors pose", terms: ["What level and duration of heat should trigger protections in various informal workplaces"] }),
  C("fc-e-thresh", "E", 39, { author: "Nitya Mohan Khemka, Bhargav Krishna", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA,
    method: "chapter argument", uncertainty: NA, dest: ["pathway-clinic", "measure-compare"], limit: "the authors' reading of how heat waves are declared",
    terms: ["Current thresholds for declaring heat waves in India are environmental, not epidemiological"] }),
  C("fc-e-private", "E", 39, { author: "Nitya Mohan Khemka, Bhargav Krishna", type: "observed", geography: IND, boundary: NA, period: "as cited (NSSO 2019)", units: "share of inpatient care", denominator: "inpatient care",
    subgroup: "private sector", method: "cited survey", uncertainty: "secondary citation", dest: ["pathway-clinic"], limit: "records from private care are mostly outside national registries",
    terms: ["nearly two-thirds of all inpatient care"] }),
  C("fc-e-sdmf", "E", 42, { author: "Kartikeya Bhatotia, Mihir Bhatt, Jorge Gastelumendi", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: NA,
    method: "chapter argument", uncertainty: NA, dest: ["funding-question"], limit: "the authors' reading", terms: ["The mitigation window remains underused"], supports: ["fc-a-sdmf"] }),
  C("fc-e-forecast", "E", 18, { author: "Lucas Vargas Zeppetello", type: "interpretation", geography: IND, boundary: NA, period: NA, units: NA, denominator: NA, subgroup: "farmers",
    method: "chapter argument", uncertainty: NA, dest: ["pathway-agriculture"], limit: "about forecasts of single heat waves months ahead",
    terms: ["long-range forecasts of individual heat waves over India are unlikely to be reliable"] }),
  C("fc-e-trend", "E", 13, { author: "Peter Huybers", type: "interpretation", geography: IND, boundary: NA, period: "since 1980", units: NA, denominator: NA, subgroup: NA, method: "chapter argument",
    uncertainty: NA, dest: ["map-cannot"], limit: "a local trend is not background warming alone", terms: ["we cannot interpret local historical trends as direct measures of background warming alone"] }),
];
const byId = id => CLAIMS.find(c => c.id === id);
const termsBySource = () => { const o = {}; for (const c of CLAIMS) (o[c.parent] = o[c.parent] || []).push(...c.terms); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
module.exports = { CLAIMS, byId, termsBySource, OFF, REVIEW };
