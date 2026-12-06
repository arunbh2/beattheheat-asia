#!/usr/bin/env node
// Adds the Signals records the cooling and food lenses read (decisions in signals-coverage.json) and names the new map
// levers on the records they bear on. Every piece of evidence names a staged source and terms that verify-sources.yml
// found; a record whose terms were not all found is refused. Run node tools/signals-sync.js afterwards.
//   node research/2026-12/map-cooling-food/signals.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const F = path.join(ROOT, "data", "site", "signals.json"), S = JSON.parse(fs.readFileSync(F, "utf8"));
const REVIEW = { reviewed: "2026-12-06", due: "2027-03-06" };
const src = id => { const s = G.get(id); return { id: "src", type: "original", label: `${s.publisher}, ${s.title}`, url: s.url }; };
const ev = (id, establishes, terms) => ({ source: "src", establishes, terms, _sid: id });
const R = [];
const add = (sid, r) => R.push(Object.assign({ group: "year" }, r, { sources: [src(sid)], review: REVIEW, _sid: sid }));

add("cool-2025-derc-tpddl-dsm", { id: "sig-delhi-ac-rebate-2025", kind: "commitment", date: "2025-06", title: "Delhi's rebate for efficient air conditioners and fans",
  summary: "Delhi's electricity regulator approved a scheme for Tata Power-DDL customers to replace air conditioners below 5 stars and buy efficient BLDC fans, estimating savings of 815 kWh a year for each air conditioner and 141 kWh a year for each fan.",
  who: "Delhi Electricity Regulatory Commission", places: ["india"], levers: ["efficientac", "affordablecool"], topics: ["cooling"],
  next: "Implementation observed: how many households replaced units, and which households.", where: "Delhi, India",
  relevance: { basis: "interpreted", note: "Efficient units draw less at the hot-weather peak and cost less to run; the order's own heat wording was not checked." }, read: "/understand/cooling-trap/#standards",
  deliverables: [{ id: "d-scheme", what: "A replacement and rebate scheme for 5-star air conditioners and BLDC fans", type: "service",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2025-06", note: "Approved by the regulator's order",
      evidence: [ev("cool-2025-derc-tpddl-dsm", "The order sets out the scheme and the savings it estimates for each appliance.", ["815 kWh/year for every BEE 5 Star rated Air Conditioner", "141 kWh/year for every BLDC Fan"])] }],
    unknown: ["How many units were replaced, and for which households: not found in the sources checked"], next: "Uptake reported." }] });
add("cool-2026-eesl-corporate-presentation", { id: "sig-eesl-efficient-appliances-2026", kind: "commitment", date: "2026-08", title: "EESL's efficient fans and air conditioners",
  summary: "EESL reports 23.59 lakh energy-efficient fans distributed under its UJALA programme, beside 3,146 air conditioners sold under its super-efficient air conditioner programme.",
  who: "Energy Efficiency Services Limited", places: ["india"], levers: ["efficientac", "affordablecool"], topics: ["cooling"],
  next: "Evaluated: whether the units reached households that could not otherwise afford efficient cooling.", where: "India",
  relevance: { basis: "interpreted", note: "Efficient fans and air conditioners cut cooling bills and peak demand in hot weather; the programme's own heat wording was not checked." }, read: "/understand/cooling-trap/#markets",
  deliverables: [{ id: "d-appliances", what: "Efficient fans and air conditioners sold through EESL programmes", type: "service",
    milestones: [{ id: "m-partial", step: "delivered-partial", date: "2026-08", note: "Fans distributed and air conditioners sold, as EESL reports",
      evidence: [ev("cool-2026-eesl-corporate-presentation", "EESL's presentation reports the fans distributed and the air conditioners sold.", ["23.59 lakh Energy efficient fans distributed", "3,146 nos. ACs sold"])] }],
    unknown: ["Who bought them, and whether they replaced less efficient units: not found in the sources checked"], next: "An evaluation of who was reached." }] });
add("pub-2025-vn-ncap", { id: "sig-vn-cooling-plan-2025", kind: "commitment", date: "2025-08", title: "Viet Nam's National Cooling Action Plan",
  summary: "Viet Nam's National Cooling Action Plan, summarised with the Energy Transition Partnership, records that the cooling sector consumed energy representing 25.2% of the country's total generated and purchased power.",
  who: "Government of Viet Nam", places: ["viet-nam"], levers: ["efficientac", "cleancool"], topics: ["cooling"],
  next: "Adopted: the plan's formal approval, and its measures for efficient units and passive cooling.", where: "Viet Nam",
  relevance: { basis: "explicit" }, read: "/understand/cooling-trap/#standards",
  deliverables: [{ id: "d-plan", what: "A national cooling action plan", type: "plan",
    milestones: [{ id: "m-announced", step: "announced", date: "2025-08", note: "Its summary published",
      evidence: [ev("pub-2025-vn-ncap", "The published summary of the plan records cooling's share of Viet Nam's power.", ["representing 25.2% of Vietnam"])] }],
    unknown: ["Formal adoption and its date: not found in the sources checked"], next: "Formal adoption." }] });
add("agri-2026-fao-cambodia-asis", { id: "sig-fao-cambodia-drought-advisories-2026", kind: "commitment", date: "2026", title: "Planting advisories for Cambodia's farmers ahead of El Niño",
  summary: "FAO's satellite monitoring identified Cambodia as at high risk of severe drought in the 2026 El Niño, and its planting advisories reached over 4 000 farmers.",
  who: "FAO", places: ["cambodia"], levers: ["anticipatory", "heatseed"], topics: ["food"],
  next: "Evaluated: whether farmers who received advisories lost less of the season.", where: "Cambodia",
  relevance: { basis: "interpreted", note: "The advisories respond to El Niño drought risk, which comes with heat; heat is not named in the checked terms." }, read: "/understand/food-and-agriculture/#farm",
  deliverables: [{ id: "d-advisories", what: "Planting advisories from satellite drought monitoring", type: "service",
    milestones: [{ id: "m-partial", step: "delivered-partial", date: "2026", note: "Advisories reached farmers, as FAO reports",
      evidence: [ev("agri-2026-fao-cambodia-asis", "FAO reports the drought-risk finding and how many farmers the advisories reached.", ["identified Cambodia as being at high risk of severe drought", "over 4 000 farmers benefiting from these advisories"])] }],
    unknown: ["What farmers did with the advice, and the season's outcome: not found in the sources checked"], next: "An evaluation of the season." }] });
const finding = (sid, r) => add(sid, Object.assign({ kind: "finding", relevance: { basis: "explicit" } }, r));
finding("cool-2025-clasp-india-iseer-2026", { id: "sig-clasp-india-ac-standards-2025", date: "2025", title: "India's tighter air conditioner standards and the peak",
  summary: "By 2030, India's new air conditioner efficiency standards could reduce peak electricity load by 8–10 GW, CLASP estimates.", who: "CLASP", places: ["india"], levers: ["efficientac"], topics: ["cooling"],
  next: "A finding, not a commitment: watch the standard's effective date and how the market shifts.", where: "India", read: "/understand/cooling-trap/#standards",
  _terms: ["peak electricity load by 8–10 GW"] });
finding("cool-2026-iecc-berkeley-india-ac", { id: "sig-iecc-india-ac-peak-2026", date: "2026", title: "Air conditioners and India's coming peak",
  summary: "Without policy intervention, demand driven by air conditioners could reach 120 GW by 2030, and power shortages are expected as early as 2028, UC Berkeley's India Energy and Climate Center warns.",
  who: "India Energy and Climate Center, UC Berkeley", places: ["india"], levers: ["efficientac"], topics: ["cooling"],
  next: "A finding, not a commitment: watch whether efficiency standards are tightened on the timetable it models.", where: "India", read: "/understand/cooling-trap/#street",
  _terms: ["AC-driven peak demand could reach 120 GW by 2030", "power shortages are expected as early as 2028"] });
finding("cool-2025-unep-global-cooling-watch", { id: "sig-unep-global-cooling-watch-2025", date: "2025", title: "A passive-first path for the world's cooling",
  summary: "Worldwide, installed cooling capacity could more than triple to 68 TW by 2050; a passive-first pathway would cut projected emissions by 64 per cent and bring US$17 trillion in electricity savings, UNEP's Global Cooling Watch estimates.",
  who: "UNEP and the Cool Coalition", places: ["global"], levers: ["coolbydesign", "cleancool"], topics: ["cooling"],
  next: "A finding, not a commitment: watch for national cooling plans that adopt a passive-first order.", where: "Worldwide", read: "/understand/cooling-trap/#tiers",
  _terms: ["68 TW by 2050", "cutting projected emissions by 64 per cent", "US$17 trillion in electricity savings"] });
finding("agri-2025-rbi-vegetable-inflation", { id: "sig-rbi-vegetable-prices-2025", date: "2025", title: "Temperature moves India's vegetable prices more than rain",
  summary: "A one-unit increase in temperature deviation adds 2.60 to the momentum of India's vegetable prices, against 0.07 for rainfall, an RBI Bulletin study estimates.",
  who: "Reserve Bank of India", places: ["india"], levers: ["socialprotection", "farmgatecold"], topics: ["food"],
  next: "A finding, not a commitment: watch how food and monetary policy read heat.", where: "India", read: "/understand/food-and-agriculture/#prices",
  _terms: ["add 0.07 and 2.60, respectively, to the CPI-Vegetables momentum"] });
finding("agri-2026-lok-sabha-q25-pmfby", { id: "sig-pmfby-pending-claims-2026", date: "2026-07", title: "Crop insurance claims still pending",
  summary: "Answering in Parliament in July 2026, India's agriculture ministry listed Rs. 223.24 crore of PMFBY claims pending in Maharashtra, for crop damage caused by heavy rainfall, drought and hailstorms.",
  who: "Ministry of Agriculture and Farmers Welfare, India", places: ["india"], levers: ["farmcredit"], topics: ["food"],
  next: "A finding, not a commitment: watch whether pending claims are paid, and how quickly.", where: "Maharashtra, India", read: "/understand/food-and-agriculture/#insurance",
  relevance: { basis: "interpreted", note: "The answer names rainfall, drought and hailstorms, not heat; claim delays shape whether insurance helps after a heat-hit season." },
  _terms: ["223.24", "due to crop damage caused by heavy rainfall, drought, and hailstorms"] });
finding("mcf-2025-ijae-wheat-distress", { id: "sig-wheat-distress-sales-2025", date: "2025", title: "Debt, storage and wheat sold below the support price",
  summary: "In India's national survey data, wheat farmers indebted to moneylenders and other informal lenders were 2.6 percentage points less likely to sell at or above the support price, and distress sales went with significantly lower household incomes; the study points to warehousing and short-term credit.",
  who: "Indian Journal of Agricultural Economics", places: ["india"], levers: ["farmgatecold", "farmcredit"], topics: ["food"],
  next: "A finding, not a commitment: watch for storage and credit schemes that reach small growers at harvest.", where: "India", read: "/understand/food-and-agriculture/#cold",
  relevance: { basis: "interpreted", note: "The study is about markets, not heat; heat-hit harvests and spoilage feed the same forced sales (the storage gap on the map)." },
  _terms: ["2.6 percentage points less likely to sell at or above the MSP", "significantly lower household income", "warehousing can reduce the compulsion to sell immediately"] });
add("cool-2025-bee-dcs-roadmap", { id: "sig-bee-district-cooling-roadmap-2025", kind: "guidance", date: "2025", title: "A district cooling roadmap for India",
  summary: "India's district cooling roadmap notes that room air conditioners have been estimated to account for 40-60% of peak electricity load during the hottest hours, and cites GIFT City's planned 180,000 TR as a proof of concept; planned capacity is not capacity in use.",
  who: "Bureau of Energy Efficiency and GIZ India", places: ["india"], levers: ["cleancool", "efficientac"], topics: ["cooling"],
  next: "Guidance, not a commitment: watch for cities that adopt district cooling in plans or rules.", where: "India", relevance: { basis: "explicit" }, read: "/understand/cooling-trap/#tiers",
  _terms: ["40-60% of peak electricity load during the hottest hours", "planned capacity of 180,000 TR"] });

const problems = [];
for (const r of R) {
  const terms = r._terms || (r.deliverables || []).flatMap(d => d.milestones.flatMap(m => m.evidence.flatMap(e => e.terms)));
  if (!G.found(r._sid, terms)) problems.push(`${r.id}: terms not all found on ${r._sid}`);
  delete r._terms; delete r._sid; (r.deliverables || []).forEach(d => d.milestones.forEach(m => m.evidence.forEach(e => delete e._sid)));
}
if (problems.length) { console.error("Nothing written:\n- " + problems.join("\n- ")); process.exit(1); }
let added = 0; for (const r of R) if (!S.signals.some(x => x.id === r.id)) { S.signals.push(r); added++; }
const LEV = { "sig-irri-heat-tolerant-hybrid-rice-2026": ["heatseed"], "sig-ace-asean-ac-green-procurement-2026": ["efficientac"], "sig-haryana-cold-chain-policy-2026": ["farmgatecold"], "sig-fao-wmo-extreme-heat-agriculture-2026": ["heatseed", "animalcool"] };
let named = 0; for (const [id, ls] of Object.entries(LEV)) { const r = S.signals.find(x => x.id === id); if (!r) continue; ls.forEach(l => { if (!r.levers.includes(l)) { r.levers.push(l); named++; } }); }
fs.writeFileSync(F, JSON.stringify(S, null, 1) + "\n");
console.log(`added ${added} records; named the new levers on ${named} record links`);
