// Phase 6.0, prompt 03: lookup tables from the site's own controlled fields to codebook concepts.
// Proposed under D-0027 and not yet reviewed: every tag they produce is a draft. Editing a table changes the
// classification on the next run of tools/taxonomy/classify.js; it never changes a source record.
//
// Only an exact value of a controlled field is looked up. A value can:
//   D(n, ...)      map directly to one or more concepts (one per facet; a tag is "direct")
//   C([n], why)    name likely concepts that need a person to choose (an ambiguous value; tags are "inferred" candidates)
//   N(why)         map to no concept on purpose (the value is a grouping, a geography or something outside this release)
//   O(why)         stay open: nobody has decided yet (listed as unresolved, with a next check)
//   F(why)         a missing-data flag (status not documented); never a tag and never a positive count
// Concept numbers are the last digits of CS-C-000nnn. Free text is never looked up here: words inside a description
// reach the classification only as unapproved candidates (classify.js, label and alias matches) for a person to read.
"use strict";
const id = n => "CS-C-" + String(n).padStart(6, "0");
const D = (...ns) => ({ kind: "direct", concepts: ns.filter(n => typeof n === "number").map(id), why: ns.find(n => typeof n === "string") || "" });
const C = (ns, why) => ({ kind: "candidate", concepts: ns.map(id), why });
const N = why => ({ kind: "none", why });
const O = why => ({ kind: "open", why });
const F = why => ({ kind: "flag", why });

const LOOKUPS = {
  // Where a measure works (solutions `settings`, businesses `settings`, ACTION_SETTINGS)
  setting: {
    work: D(32), workplaces: D(32), homes: D(30), schools: D(40), clinics: D(41), farms: D(37),
    outdoors: C([35, 37], "outdoors may be streets and public space or fields"),
    neighbourhoods: C([35, 42, 34], "ACTION_SETTINGS names streets, markets, stops and public spaces together; the codebook cites it for two concepts"),
    summer: N("a season of use, not a place and not a phase of action: Pre-season preparedness (CS-C-000134) describes when protective action happens, which this value does not say (D-0058 rejected cohorts K-023 and K-290)")
  },
  // Where a measure is documented (solutions `places`, the COOL_PLACES ids)
  place: {
    homes: D(30), work: D(32), schools: D(40), markets: D(34), waiting: D(42),
    flood: N("heat and waterlogging: a second hazard outside this release; kept on the record"),
    dry: C([222], "COOL_PLACES 'Greening where water is short' describes water scarcity, which may or may not be a dry climate"),
    system: N("COOL_PLACES 'Making it last' is about upkeep across every setting, not one setting")
  },
  // Systems a record touches (SYSTEMS ids, `systems` and `sys` fields)
  system: {
    energy: D(85), water: D(86), health: D(87), education: D(88), food: D(89), work: D(90), gov: D(91),
    nature: N("no T07 concept for nature and ecosystems in this release"),
    cities: N("no T07 concept for cities as a system; T16 urban setting describes a place"),
    society: N("no T07 concept for society as a system in this release")
  },
  // Solutions library families (solutions `family`)
  family: {
    "Building envelope: facades, windows and external shading": D(111), building_envelope_roofs: D(111), ventilation_and_thermal_storage: D(111), materials: D(111),
    "Urban scale and public space": C([110, 112, 111], "a family that holds trees, shade and street design together"),
    "Nature-based and rural cooling": D(109),
    "evaporative and vernacular": C([111], "vernacular buildings and evaporative devices sit together"),
    "Cold chains and resilient energy systems": C([233], "cold rooms sit beside power systems in this family"),
    "Shared cooling infrastructure, solar supply, storage and service delivery": C([117, 233], "district cooling, solar supply and cold storage sit together"),
    "Policy, procurement and access finance": N("a mixed family of policies and finance; the records' own names decide"),
    "Fans and fan-assisted cooling": D(116), "personal cooling": D(115), evaporative_air_cooling: D(115), humidity_managed_cooling: D(115),
    vapour_compression_cooling: D(117), "cooled places": D(124),
    refrigerant_lifecycle_and_transition: N("refrigerant handling has no intervention concept in this release"),
    cooling_delivery_and_maintenance: N("delivery and upkeep of cooling: a role (T11 Maintainer) and timing, not an intervention type"),
    monitoring_and_action_protocols: C([121], "monitoring may or may not reach people as a warning"),
    Money: C([126], "the Money family holds budgets as well as protection"), Work: D(118),
    "Plans and warnings": C([121, 131], "plans and warnings sit together"),
    Communities: N("a grouping by who acts, not an intervention type"), Health: N("a grouping by system"), Schools: N("a grouping by setting")
  },
  // Living Knowledge practices
  lk_setting: {
    home: D(30), work: D(32),
    public: C([35], "a public setting may be a street or open space, or an indoor public facility such as a hall, clinic or station (D-0060 section 02: cohorts K-237 and K-238 not approved)"),
    neighbourhood: C([35], "a neighbourhood may be streets or homes"),
    care: O("care as a setting: in homes, in facilities, or both; needs a decision"),
    livestock: N("animal shelter; no exposure-setting concept for animals")
  },
  lk_heat_type: {
    humid: D(4), dry: D(5), "coastal-humid": D(4, 223, "humid heat on a coast: both are named by the value"), "hot-nights": D(3),
    compound: C([6], "compound heat may be heat with drought or with humidity")
  },
  climate: {
    "hot-humid": D(221), "hot-dry": D(222), tropical: C([221], "tropical climates include dry seasons"),
    composite: N("a composite climate has no single concept")
  },
  // How a Living Knowledge claim was established (claims `status`). Outcome kinds are never tagged here: a claim's
  // direction (it worked, it did not, unclear) lives in its own words, so a negative finding is never recast as positive.
  lk_claim_status: {
    measured: D(187), observed: D(187), modelled: D(188),
    reported: C([190, 191, 192], "what people report may come from local knowledge, interviews or a survey"),
    policy: N("what a plan says: a kind of claim, not an evidence method"), guidance: N("what guidance says: a kind of claim"),
    interpretation: N("an author's interpretation: a kind of claim")
  },
  // Evidence map: the kind of result (review.result_kind)
  result_kind: {
    "measured result": C([187], "a measured result may come from field measurement, a laboratory or chamber trial, or routine records; the study decides which (D-0060 section 02: cohort K-063 not approved)"), "modelled result": D(188),
    "observational association": C([192, 189, 187], "an association may come from a survey, records or measurement"),
    "participant-reported experience": C([191, 192], "interviews or a survey"),
    "author interpretation": N("an interpretation, not a method")
  },
  // Funding instruments (programmes `instruments`, opportunities `instrument`)
  instrument: {
    grant: D(155), equity: D(158),
    debt: C([156], "debt not stated as concessional"),
    "equity-free": N("funding without equity: the record's own term"), "technical-assistance": N("technical help, not money"),
    contract: N("procurement, not a grant"), none: N("the record says no instrument"),
    mixed: O("several instruments; read the record")
  },
  // Heat network list groups (ORGANISATIONS `role`): undated, as listed, never a time-bound role on its own
  org_role: {
    funders: D(145, "listed among funders; undated"), research: D(150, "listed among research bodies; undated"),
    ground: C([147], "listed as working on the ground"),
    global: N("a list group by geography"), asia: N("a list group by geography"), cooling: N("a list group by topic"),
    finance: N("a list group; no instrument stated"), lending: N("a list group; no instrument stated")
  },
  // Insurance product versions (heat-insurance.js)
  ins_status: {
    active: D(214), pilot: D(213), ended: D(218), paused: D(217), proposed: D(209),
    unclear: F("status not documented"), unknown: F("status not documented")
  },
  ins_role: {
    insurer: D(152), reinsurer: D(152), pool: D(152), funder: D(145), implementer: D(147),
    "research funder and evaluator": C([145, 150], "two roles named together"),
    government: N("a kind of body, not a role"), technical: N("technical partner"), distributor: N("distribution channel"),
    aggregator: N("distribution channel"), broker: N("intermediary"), "programme and premium co-funder": C([145], "co-funds the premium"),
    "cooperative insurer or distributor": C([152], "insurer or distributor"), supporter: N("unspecified support"),
    "provider and payment channel": N("payment channel"), "temperature data": N("data provider"), provider: N("unspecified provider")
  },
  ins_category: {
    "direct-heat": D(159, "a heat insurance product"), adjacent: C([159], "insurance whose cover may touch heat"),
    concept: N("a product concept, not an offered product"), infrastructure: N("risk-finance infrastructure, not a product")
  },
  // Signals: the furthest step a record's evidence reaches (stage, derived by signals-sync.js)
  sig_stage: {
    announced: D(210), adopted: D(212), delivered: D(214),
    funded: N("money committed or disbursed is a kind of amount (T12), not an implementation status")
  },
  sig_population: { workers: C([48], "workers named; heat exposure is not stated by the field") },
  // Social protection schemes (type)
  sp_type: {
    insurance: D(159), cash: N("cash transfer: a kind of social protection programme (the collection's type)"),
    food: N("food transfer"), "public-works": N("public works"), credit: N("credit"), health: N("health cover"),
    pension: N("pension"), "welfare-fund": N("welfare fund"), relief: N("relief"), livelihood: N("livelihood support")
  },
  // Heat economy flows
  flow_method: {
    administrative: D(189), observed: D(187),
    modelled: C([188, 196], "physical or economic modelling"), estimate: C([196], "an estimate, method not named by the field"),
    reported: N("reported by a source; method not named"), guidance: N("guidance, not an evidence method")
  },
  flow_channel: {
    health: D(87), energy: D(85), food: D(89), work: D(90), household: D(90), public: D(91), water: D(86),
    protection: N("the cost of protection itself: a channel, not a system"),
    firms: N("no T07 concept for firms"), finance: N("no T07 concept for the finance system"), markets: N("no T07 concept for markets"),
    infrastructure: N("infrastructure spans several systems"), macro: N("the whole economy")
  },
  // Businesses (segment)
  biz_segment: {
    "efficient-ac": D(117), "district-cooling": D(117), "efficient-fans": D(116), "cool-roofs": D(113), "heat-insurance": D(159),
    "heat-data-warnings": D(121), "evaporative-cooling": D(115), "personal-cooling": D(115), "passive-buildings": D(111),
    "heat-resilient-agriculture": D(231), "cold-chains": C([233], "cold chains reach beyond the farm gate"),
    "shade-greening": C([110, 112], "shade or greening"), "workplace-heat-services": C([118], "services for workplaces"),
    "heat-water-services": C([125], "water services in heat"), "refrigerant-services": N("refrigerant handling"),
    "heat-sensing": N("sensing equipment; no concept for a product type"), "heat-ready-healthcare": N("health facility supplies"),
    "cooling-power-flexibility": N("power flexibility for cooling")
  },
  // Heat action plan archive (document_type)
  hap_doctype: {
    HAP: D(131), NATIONAL_PLAN: C([131], "a national plan may be a heat action plan or a broader plan"),
    EMBEDDED_HEAT_HEALTH_PLAN: C([131], "a heat chapter inside a wider health plan"),
    GUIDANCE: N("guidance on preparing plans, not a plan")
  },
  // Heat Tool Finder (resource_type, heat_metrics)
  tool_type: { warning_service: D(122),
    guidance: N("a kind of tool: no concept for tool types in this release"), modelling_tool: N("a kind of tool"), data_portal: N("a kind of tool"),
    planning_tool: N("a kind of tool"), dataset: N("a kind of tool"), assessment: N("a kind of tool"), directory: N("a kind of tool"),
    calculator: N("a kind of tool"), learning_exercise: N("a learning resource, kept apart from observations"), mobile_app: N("a kind of tool"),
    screening_tool: N("a kind of tool") },
  tool_metric: {
    wbgt: D(23), air_temperature: D(14), utci: D(24), heat_index: D(25), mean_radiant_temperature: D(19),
    thermal_comfort: N("an outcome name, not a measure"), composite_risk: N("a provider's composite"), provider_defined: N("a provider's own measure"),
    multiple_not_interchangeable: N("several measures"), not_applicable: N("no heat measure"), energy_resource_use: N("not a heat measure")
  },
  // City heat ecosystem activities (status)
  eco_status: {
    announced: D(210), proposed: D(209), planned: C([209, 211], "planned may be a concept or a design"),
    underway: C([213, 214], "underway may be a pilot or an operating service"), completed: C([214], "a completed activity may be a finished study or plan, not a running service"),
    evaluated: N("an evaluation is evidence, not a status"), not_stated: F("status not documented")
  },
  // Levers: their horizon (`when`)
  lever_when: { years: D(133), decade: D(133), season: C([134, 137], "a season's action may be preparation or response") }
};

// Records that ARE a vocabulary value, looked up by their own id (beyond what the codebook's references already give).
// The codebook cites a site record as a source for a concept's wording. A citation is not always an identity: where the
// record names a neighbouring idea, the tag is refused here, with the reason (D-0060 section 02). The concept and its
// approved content are unchanged.
const REF_NOT = {
  "data/core/GLOSSARY.json": {
    heatstress: { "CS-C-000021": "the entry defines heat stress, the strain on the body; Heat stress index is a combined measure of that strain (cohort K-079 not approved)" },
    excessdeaths: { "CS-C-000072": "the entry defines excess mortality, deaths above an expected baseline from any cause; Heat-related death is mortality caused or brought forward by heat (cohort K-088 not approved)" },
    shadegap: { "CS-C-000112": "the entry discusses unequal access to shade; Shade structure is built cover (cohort K-102 not approved)" }
  }
};

const BY_ID = {
  levers: {
    hap: D(131), socialprotection: D(127), coolingcentres: D(124), anticipatory: D(136), heatcash: C([106, 127], "income protection may be a cash programme or insurance"),
    greencity: D(110), keepgreen: C([110, 140], "keeping trees alive is a maintenance cycle"), readyclinics: C([105], "keeping health services running"),
    heatbudget: D(164), riskpools: C([159, 161], "a shared risk pool"), farmcredit: C([159, 156], "crop insurance and credit"),
    maternalheat: C([46], "pregnancy and newborn care"), childwater: D(125, 44, "drinking water for young children"),
    affordablecool: D(205), countdeaths: C([72, 189], "counting deaths: the consequence and the records"),
    freecare: C([200], "free care for heat illness"), keepinschool: C([203], "children kept in school"),
    mindheat: C([73], "mental health in heat plans"), heatlending: N("lending practice; no concept"),
    coolbydesign: D(111), cleancool: C([115], "clean and efficient cooling equipment"),
    emissions: N("mitigation: outside this release"), blackcarbon: N("mitigation: outside this release"), firesmart: N("fire: outside this release"),
    soilwater: N("soil water: no concept in this release"), irrigate: N("irrigation: no concept in this release"),
    drypower: N("power generation design"), pumpbackup: C([105], "backup power keeps water running"),
    fairgreen: C([207], "equitable access to green space"), safeathome: N("violence prevention: no concept in this release")
  },
  at_risk: {
    mothers: C([46, 44], "pregnant women, babies and young children"), disability: D(47), women: D(56),
    excluded: C([53], "migrants, prisoners and other excluded groups"), coastal: N("a place-based group; T16 coastal setting describes the place"),
    remote: N("a place-based group")
  },
  cool_places: "place"   // the COOL_PLACES ids are the `place` vocabulary
};

// Cue words for free-text candidates in titles, beyond the codebook's labels and aliases (which are approved with their
// concepts and are not changed here). A cue only ever proposes a candidate; each names its homonym risk.
const CUES = {
  market: C([34], "a market may be a place where people trade or a trade itself (the air-conditioner market)"),
  markets: C([34], "a place where people trade, or a trade"),
  school: C([40], "a school as a place; a school of thought is not"), schools: C([40], "schools as places"),
  clinic: C([41], "a health facility"), clinics: C([41], "health facilities"), hospital: C([41], "a health facility"), hospitals: C([41], "health facilities"),
  farm: C([37], "a farm as a workplace; a farm loan names money, not a place"), farms: C([37], "farms as workplaces")
};

module.exports = { LOOKUPS, BY_ID, REF_NOT, CUES, id, D, C, N, O, F };
