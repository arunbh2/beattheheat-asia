#!/usr/bin/env node
// Adds the Signals records behind the sections first published on 5 and 6 December 2026 (corporate ESG, workplace heat
// law, the Fund lenses, Heat and security): laws, rules, advisories, budgets and findings dated 2025-26 that their
// checked sources record. Every record names a staged source and terms verify-sources.yml found there; a record whose
// terms were not all found is refused, and nothing is written. Also files the existing labour records under the
// "labour" topic (Labour and cities) and ESG records under "esg". Run node tools/signals-sync.js afterwards.
//   node research/2026-12/esg-workplace/signals.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const F = path.join(ROOT, "data", "site", "signals.json"), S = JSON.parse(fs.readFileSync(F, "utf8"));
const REVIEW = { reviewed: "2026-12-06", due: "2027-03-06" };
const src = (sid, type = "original", key = "src") => { const s = G.get(sid); return { id: key, type, label: `${s.publisher}, ${s.title}`, url: s.url, _sid: sid }; };
const ev = (key, establishes, terms) => ({ source: key, establishes, terms });
const R = [];
const add = r => R.push(Object.assign({ group: "year", review: REVIEW }, r));
const interp = note => ({ basis: "interpreted", note });

// ---------- workplace heat law ----------
add({ id: "sig-my-heat-stress-employer-liability-2026", kind: "guidance", date: "2026-09-24", title: "Employers in Malaysia advised on heat stress at work",
  summary: "A regional law firm's update sets out what Malaysia's Occupational Safety and Health Act 1994 means for employers managing heat stress at work. Advice to employers is guidance, not a change in the law.",
  who: "Rajah & Tann Asia", places: ["malaysia"], levers: ["heatrules"], topics: ["labour"],
  next: "Guidance, not a commitment: watch for heat stress enforcement, rulings or updated official guidelines in Malaysia.", where: "Malaysia",
  relevance: { basis: "explicit" }, read: "/act/workplace-heat-law/#malaysia",
  sources: [src("ew-my-rajah", "secondary")], _terms: { src: ["24 September 2026", "Occupational Safety and Health Act 1994", "heat stress"] } });
add({ id: "sig-india-labour-heatwave-advisory-2026", kind: "guidance", date: "2026-04-28", title: "India's labour ministry issues a nationwide heatwave advisory for workers",
  summary: "India's Ministry of Labour and Employment issued a nationwide heatwave advisory to protect workers and labourers, including provision for rest areas and cooling of work places.",
  who: "Ministry of Labour and Employment, India", places: ["india"], levers: ["heatrules"], topics: ["labour"],
  next: "Guidance, not a rule: watch for state rules under the labour codes that turn it into binding duties.", where: "India",
  relevance: { basis: "explicit" }, read: "/act/workplace-heat-law/#south-asia",
  sources: [src("pub-2026-in-labour-advisory")], _terms: { src: ["Issues Nationwide Heatwave Advisory to Protect Workers and Labourers", "provision for rest areas and cooling of work places"] } });
add({ id: "sig-odisha-midday-outdoor-work-2026", kind: "commitment", date: "2026-03", title: "Odisha bars outdoor labour in the hottest hours",
  summary: "During the March 2026 heatwave, Odisha's government barred outdoor labour work from 11 am to 3 pm, a news report records.",
  who: "Government of Odisha", places: ["india"], levers: ["heatrules"], topics: ["labour"], where: "Odisha, India",
  next: "Delivered: how the order was enforced, and whether workers lost pay for the hours.", relevance: { basis: "explicit" }, read: "/act/workplace-heat-law/#south-asia",
  sources: [src("ew-in-odisha", "secondary")],
  deliverables: [{ id: "d-order", what: "An order moving outdoor labour out of the hottest hours", type: "rule",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2026-03", note: "Order reported in the heatwave", evidence: [ev("src", "The report records the order and its hours.", ["11 am to 3 pm", "outdoor labour", "Odisha"])] }],
    unknown: ["Enforcement, and whether pay was protected: not found in the sources checked"], next: "Enforcement reported." }] });
add({ id: "sig-ilo-platform-economy-convention-2026", kind: "commitment", date: "2026-06", title: "A Convention on decent work in the platform economy",
  summary: "The International Labour Conference adopted a Convention on decent work in the platform economy (No. 193), with a part on occupational safety and health for digital platform workers.",
  who: "International Labour Organization", places: ["global"], levers: ["heatrules"], topics: ["labour"], where: "Global",
  next: "Ratifications, then national laws that cover platform workers' safety in heat.",
  relevance: interp("The Convention covers occupational safety and health for platform workers, who often work outdoors in heat; heat is not named in the checked terms."), read: "/act/workplace-heat-law/#beyond",
  sources: [src("ew-ilo-c193")],
  deliverables: [{ id: "d-convention", what: "An international labour standard for the platform economy", type: "rule",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2026-06", note: "Adopted by the International Labour Conference", evidence: [ev("src", "The adopted text covers occupational safety and health for digital platform workers.", ["platform economy", "occupational safety and health", "platform workers"])] }],
    unknown: ["Ratifications so far: not found in the sources checked"], next: "First ratifications." }] });
add({ id: "sig-india-heatwave-notified-disaster-2026", kind: "commitment", date: "2026-08-04", title: "India lists heatwaves among notified disasters",
  summary: "India's Sixteenth Finance Commission recommended including heatwaves and lightning among national disasters, and in August 2026 the Ministry of Home Affairs told Parliament it has included them in the list of notified natural calamities, with heat wave mitigation projects eligible under the disaster mitigation funds.",
  who: "Sixteenth Finance Commission and Ministry of Home Affairs, India", places: ["india"], levers: ["heatcash"], topics: ["labour"], where: "India",
  next: "Funded and delivered: state disaster funds spent on heat relief and mitigation.", relevance: { basis: "explicit" }, read: "/fund/public-finance/",
  sources: [src("pub-2026-in-16fc-vol1", "original", "fc"), src("pub-2026-in-lok-sabha-q2541", "original", "ls")],
  deliverables: [{ id: "d-listing", what: "Heatwaves listed among notified disasters for disaster response and mitigation funds", type: "rule",
    milestones: [
      { id: "m-announced", step: "announced", date: "2026", note: "Recommended by the Sixteenth Finance Commission", evidence: [ev("fc", "The Commission's report records the recommendation.", ["we have recommended the inclusion of heatwaves and lightning among the national disasters"])] },
      { id: "m-adopted", step: "adopted", date: "2026-08-04", note: "Ministry of Home Affairs answer in the Lok Sabha", evidence: [ev("ls", "The answer records the listing and the eligibility of mitigation projects.", ["Ministry of Home Affairs has included heatwaves and lightning in the list of notified natural calamities", "Heat Wave Mitigation Projects are eligible under the Disaster Mitigation Funds"])] }],
    unknown: ["Money released or spent on heat under the funds: not found in the sources checked"], next: "Funds released for heat." }] });

// ---------- corporate ESG and reporting ----------
add({ id: "sig-sebi-brsr-core-value-chain-2025", kind: "commitment", date: "2025-03", title: "India eases BRSR Core value-chain reporting",
  summary: "India's securities regulator allowed an assessment or assurance of BRSR Core and made ESG disclosures for the value chain apply to the 250 largest listed entities on a voluntary basis from FY 2025-26.",
  who: "Securities and Exchange Board of India", places: ["india"], levers: ["heatrules"], topics: ["esg"], where: "India",
  next: "Whether heat, injuries from heat or supplier conditions in heat appear in future BRSR Core indicators.",
  relevance: interp("Value-chain reporting is where heat in suppliers' workplaces could become visible; the circular does not name heat."), read: "/understand/corporate-esg/#rules",
  sources: [src("ew-sebi-2025")],
  deliverables: [{ id: "d-circular", what: "Changes to BRSR Core assurance and value-chain disclosures", type: "framework",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2025-03", note: "Circular issued", evidence: [ev("src", "The circular sets assessment or assurance and voluntary value-chain disclosures.", ["assurance or assessment", "top 250", "voluntary basis"])] }],
    unknown: ["How many companies report value-chain disclosures voluntarily: not found in the sources checked"], next: "Uptake reported." }] });
add({ id: "sig-singapore-climate-reporting-timelines-2025", kind: "commitment", date: "2025-08", title: "Singapore extends most climate reporting timelines",
  summary: "Singapore's company and exchange regulators extended most climate reporting timelines; all listed companies continue to report Scope 1 and 2 emissions, while Straits Times Index constituents continue with ISSB-based climate disclosures.",
  who: "Accounting and Corporate Regulatory Authority and SGX RegCo", places: ["singapore"], levers: ["heatrules"], topics: ["esg"], where: "Singapore",
  next: "Whether physical climate risk, heat included, is reported under the ISSB-based disclosures.",
  relevance: interp("ISSB-based disclosures include physical climate risks such as heat; the announcement does not name heat."), read: "/understand/corporate-esg/#rules",
  sources: [src("ew-acra-2025")],
  deliverables: [{ id: "d-timelines", what: "Revised timelines for climate reporting by listed companies", type: "framework",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2025-08", note: "Announced by the regulators", evidence: [ev("src", "The announcement sets the extended timelines and what continues.", ["Extended Timelines", "Scope 1 and 2", "STI", "ISSB"])] }],
    unknown: ["Disclosures of heat risk under the rules: not found in the sources checked"], next: "First reports under the revised timelines." }] });
add({ id: "sig-eu-omnibus-csddd-2026", kind: "commitment", date: "2026-02", title: "The EU narrows its corporate due diligence directive",
  summary: "The EU's Omnibus I package narrowed the due diligence directive to EU companies with over 5,000 employees and over EUR 1.5 billion in global net turnover, removed an EU-wide civil liability regime, capped penalties at 3% of turnover and moved application to 2029, a law firm's summary records.",
  who: "European Union", places: ["global"], levers: ["heatrules"], topics: ["esg"], where: "European Union, with effects on Asian suppliers",
  next: "Effective in 2029: watch how companies in scope cover heat in suppliers' workplaces in Asia.",
  relevance: interp("Due diligence on adverse impacts can reach heat in suppliers' workplaces; the summary does not name heat."), read: "/understand/corporate-esg/#rules",
  sources: [src("ew-eu-omnibus", "secondary")],
  deliverables: [{ id: "d-directive", what: "An amended corporate sustainability due diligence directive", type: "rule",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2026-02", note: "Omnibus I concluded", evidence: [ev("src", "The summary records the amended scope, liability, penalties and timing.", ["Omnibus I", "5,000 employees", "EUR 1.5 billion", "civil liability", "3%", "2029"])] }],
    unknown: ["How companies in scope will treat heat in their chains: not found in the sources checked"], next: "Application in 2029." }] });
add({ id: "sig-ojk-climate-risk-banking-2026", kind: "guidance", date: "2026", title: "Indonesia's bank climate risk assessment",
  summary: "Indonesia's financial services authority runs a Climate Risk and Banking Resilience Assessment (CBRA) of banks' resilience against transition and physical risks.",
  who: "Otoritas Jasa Keuangan (OJK)", places: ["indonesia"], levers: ["heatcash"], topics: ["esg"], where: "Indonesia",
  next: "Guidance, not a commitment: watch whether heat appears among the physical risks banks are tested on.",
  relevance: interp("Physical risks include extreme heat; the checked terms do not name heat."), read: "/fund/banks-regulators/",
  sources: [src("fin-2026-ojk-cbra-crms")], _terms: { src: ["Climate Risk and Banking Resilience Assessment (CBRA)", "resilience against transition and physical risks"] } });

// ---------- money, cooling and security ----------
add({ id: "sig-mumbai-climate-budget-2026", kind: "finding", date: "2026", title: "Mumbai's climate budget names urban heat among five key risks",
  summary: "Mumbai's climate budget report for 2026-27 identifies an estimated ₹20,730.04 crore as climate-aligned, and names urban heat among five key climate risks. Climate-aligned spending is a tag on the budget, not money for heat alone.",
  who: "Brihanmumbai Municipal Corporation", places: ["india"], levers: ["heatcash"], topics: ["labour"], where: "Mumbai, India",
  next: "Whether spending tagged for heat is reported as spent, and on what.", relevance: { basis: "explicit" }, read: "/fund/public-finance/",
  sources: [src("pub-2026-bmc-climate-budget")], _terms: { src: ["an estimated ₹20,730.04 crore has been identified as climate-aligned", "urban heat, urban flooding, air pollution, coastal risk, and landslides, are five key climate risks"] } });
add({ id: "sig-singapore-bca-efficiency-2026", kind: "finding", date: "2026", title: "Singapore's buildings and the energy efficiency target",
  summary: "Singapore's Building and Construction Authority reports that buildings have achieved a 72% improvement in energy efficiency from 2005 levels, and that more than 40 buildings have adopted advanced cooling technologies.",
  who: "Building and Construction Authority, Singapore", places: ["singapore"], levers: ["efficientac", "coolbydesign"], topics: ["cooling"], where: "Singapore",
  next: "A finding, not a commitment: watch whether efficient cooling reaches homes and workplaces beyond large buildings.",
  relevance: interp("Cooling is most of a tropical building's energy use; the checked terms do not name heat."), read: "/understand/cooling-trap/",
  sources: [src("pub-2026-sg-bca-ee-study")], _terms: { src: ["achieved 72% improvement in energy efficiency from 2005 levels", "More than 40 buildings in Singapore have adopted ACTs"] } });
add({ id: "sig-uk-climate-security-five-eyes-2026", kind: "commitment", date: "2026", title: "A Five Eyes assessment of cascading climate security risks",
  summary: "The terms of reference of the United Kingdom's Special Representative for Climate Security include supporting a Five Eyes joint threat assessment and scenario exercise on climate impacts with cascading security consequences across countries and regions.",
  who: "Government of the United Kingdom", places: ["global"], levers: ["anticipatory"], topics: [], where: "Global",
  next: "Whether the assessment is published, and whether it looks at heat and the people who live with it.",
  relevance: interp("Cascading climate impacts include extreme heat; the checked terms do not name heat."), read: "/heat-and-security/",
  sources: [src("sec-2026-uk-five-eyes-tor")],
  deliverables: [{ id: "d-assessment", what: "A joint threat assessment and scenario exercise", type: "platform",
    milestones: [{ id: "m-announced", step: "announced", date: "2026", note: "Named in the Special Representative's terms of reference", evidence: [ev("src", "The terms of reference name the assessment and exercise.", ["Five Eyes joint threat assessment and scenario exercise", "cascading security consequences across multiple countries and regions"])] }],
    unknown: ["Whether the assessment has been carried out or published: not found in the sources checked"], next: "The assessment carried out." }] });

add({ id: "sig-singapore-platform-workers-act-2025", kind: "guidance", date: "2025", title: "Singapore's Platform Workers Act brings work injury compensation to platform workers",
  summary: "Singapore's Ministry of Manpower sets out what the Platform Workers Act covers, including work injury compensation for platform workers, many of whom ride and deliver outdoors in the heat.",
  who: "Ministry of Manpower, Singapore", places: ["singapore"], levers: ["heatrules"], topics: ["labour"], where: "Singapore",
  next: "Guidance on the Act: watch whether heat-related illness at work is reported and compensated under it.",
  relevance: interp("Work injury compensation can cover heat-related illness at work; the checked terms do not name heat."), read: "/act/workplace-heat-law/#beyond",
  sources: [src("ew-sg-pwa")], _terms: { src: ["work injury compensation", "platform workers"] } });
add({ id: "sig-bangladesh-climate-budget-2025", kind: "finding", date: "2025", title: "Bangladesh's climate budget report names heat-related diseases",
  summary: "Bangladesh's climate budget report for 2025-26 records BDT 41,208.97 crore designated specifically for climate-related initiatives, and names extreme heat and cold-related diseases among the risks. A climate tag on the budget is not money for heat alone.",
  who: "Finance Division, Ministry of Finance, Bangladesh", places: ["bangladesh"], levers: ["heatcash"], where: "Bangladesh",
  next: "A finding, not a commitment: watch whether spending on heat is reported as spent, and on what.", relevance: { basis: "explicit" }, read: "/fund/public-finance/",
  sources: [src("pub-2025-bd-mof-climate-budget")], _terms: { src: ["BDT 41,208.97 crore (BDT 412.09 billion) is designated specifically for climate-related initiatives", "extreme heat and cold-related diseases"] } });

const problems = [];
for (const r of R) {
  const bykey = Object.fromEntries(r.sources.map(s => [s.id, s._sid]));
  const need = r._terms ? Object.entries(r._terms) : (r.deliverables || []).flatMap(d => d.milestones.flatMap(m => m.evidence.map(e => [e.source, e.terms])));
  need.forEach(([k, t]) => { if (!G.found(bykey[k], t)) problems.push(`${r.id}: terms not all found on ${bykey[k]}`); });
  delete r._terms; r.sources.forEach(s => delete s._sid);
  if (!(r.topics || []).length) delete r.topics;
}
if (problems.length) { console.error("Nothing written:\n- " + problems.join("\n- ")); process.exit(1); }
let added = 0, updated = 0;
for (const r of R) { const i = S.signals.findIndex(x => x.id === r.id); if (i >= 0) { S.signals[i] = r; updated++; } else { S.signals.push(r); added++; } }
// file existing records under the new topics
const TOPIC = { "sig-singapore-mandatory-heat-measures-2026": "labour", "sig-philippines-heat-stress-advisories-2026": "labour" };
for (const [id, t] of Object.entries(TOPIC)) { const r = S.signals.find(x => x.id === id); if (r) { r.topics = [...new Set([...(r.topics || []), t])]; } }
fs.writeFileSync(F, JSON.stringify(S, null, 1) + "\n");
console.log(`added ${added}, updated ${updated} records; filed ${Object.keys(TOPIC).length} existing records under Labour and cities`);
