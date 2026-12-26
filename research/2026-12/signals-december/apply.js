#!/usr/bin/env node
// Common Shade: applies the December 2026 Signals research (records.js, stage.js; batch 2026-12-signals-december).
// A record or a step is written only when verify-sources.yml found every term it names; if any is missing, nothing is written
// and each gap is named. Records already on the page are patched, never replaced. Run node tools/signals-sync.js after.
//   node research/2026-12/signals-december/apply.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const F = path.join(ROOT, "data", "site", "signals.json"), S = JSON.parse(fs.readFileSync(F, "utf8"));
const TODAY = "2026-12-26";
const rev = due => ({ reviewed: TODAY, due });
const src = (sid, key, type = "original") => { const s = G.get(sid); if (!s) throw new Error("not staged: " + sid); return { id: key, type, label: `${s.publisher}, ${s.year}: ${s.title}`, url: s.url, _sid: sid }; };
const ev = (key, establishes, terms) => ({ source: key, establishes, terms });
const need = [], NEW = [], PATCHED = [];
const byId = id => { const r = S.signals.find(x => x.id === id); if (!r) throw new Error("no record " + id); return r; };
const strip = ({ _sid, ...rest }) => rest;
const gate = (r, extra = {}) => {
  const key = Object.fromEntries(r.sources.filter(s => s._sid).map(s => [s.id, s._sid]));
  (r.deliverables || []).forEach(d => d.milestones.forEach(m => m.evidence.forEach(e => { if (key[e.source]) need.push([key[e.source], e.terms, r.id]); })));
  Object.entries(extra).forEach(([k, t]) => need.push([key[k], t, r.id]));
};
const add = (r, extra) => { gate(r, extra); NEW.push(Object.assign({ relevance: { basis: "explicit" }, review: rev("2027-03-26") }, r)); };
const one = (id, what, type, m, unknown, next) => [{ id, what, type, milestones: [m], unknown, next }];
const reading = (changed, matters, decisions, uncertain, examine) => ({ changed, matters, decisions, uncertain, examine, reviewed: TODAY });

// ---- New records: something that happened, or was first published, from 1 to 26 December 2026 ----
add({ id: "sig-philippines-class-suspension-heat-2026", group: "hot-season-2027", kind: "commitment", date: "2026-12-04",
  title: "The Philippines sets a heat index of 42 °C for suspending in-person classes",
  summary: "Joint Memorandum Circular No. 1, series of 2026, from the Department of Education and partner agencies sets one national rule for suspending classes. News reports say in-person classes are suspended in an area once PAGASA, the weather agency, issues a heat index of 42 °C or higher. The circular's own text did not open for this check.",
  who: "Department of Education and partner agencies, Philippines", places: ["philippines"], levers: ["heatrules", "anticipatory"], where: "Philippines",
  next: "The circular's own text, and how schools teach and feed pupils on suspended days in the 2027 hot season.",
  sources: [src("sd-ph-gma", "gma", "secondary"), src("sd-ph-chronicle", "chronicle", "secondary"), src("sd-ph-flow", "flow", "secondary")],
  deliverables: one("d-circular", "A national rule for suspending and resuming classes, with a heat index threshold", "rule",
    { id: "m-issued", step: "adopted", date: "2026-12-04", note: "Reported on 4 December 2026 as issued; the date is the report's", evidence: [
      ev("chronicle", "Reports the circular and its heat index threshold.", ["Joint Memorandum Circular No. 01, series of 2026", "extreme heat indices of 42 degrees Celsius or higher issued by DOST-PAGASA"]),
      ev("gma", "Explains when classes are suspended under the circular.", ["Joint Memorandum Circular No. 1, Series of 2026", "In-person classes are suspended once PAGASA issues a heat index of 42 degrees Celsius or higher over an area"]),
      ev("flow", "Reports that the agencies signed the circular.", ["signed Joint Memorandum Circular No. 01, series of 2026", "extreme heat indexes of 42°C or higher"])] },
    ["The circular's own text: did not open for this check", "How learning, school meals and care at home are covered on suspended days: not found in the sources read"], "The circular's text, and suspensions reported under it in the 2027 hot season."),
  reading: reading("A forecast heat index of 42 °C or higher becomes a national reason to suspend in-person classes.", "Families, teachers and local governments get one number to plan around, instead of a separate decision in each place.", "How schools move lessons, meals and care on a suspended day, and who tells parents the evening before.", "The rule is known here only through news reports. Closing a classroom moves children home, and whether home is cooler is not something the reports cover.", "The circular's text, and what schools record on the first suspended days of 2027.") });

add({ id: "sig-indonesia-heat-warning-dashboard-2026", group: "hot-season-2027", kind: "commitment", date: "2026-12-19",
  title: "Indonesia's Red Cross and weather agency launch an extreme heat early warning dashboard",
  summary: "The Indonesian Red Cross (PMI) and the weather agency BMKG launched a dashboard on 19 December 2026 that joins heat warnings to steps communities can take early. A news report describes the launch; which provinces it covers, and what level of heat sets off a warning, are not in it.",
  who: "Indonesian Red Cross (PMI) and BMKG", places: ["indonesia"], levers: ["anticipatory", "hap"], where: "Indonesia",
  next: "The dashboard in use: a warning issued through it, and what volunteers and households did next.",
  sources: [src("sd-pdpe-jurnalpost", "jurnalpost", "secondary")],
  deliverables: one("d-dashboard", "A dashboard that joins extreme heat warnings to early action", "service",
    { id: "m-launched", step: "announced", date: "2026-12-19", note: "Launched at the Red Cross national working meeting in Jakarta; a launch does not show that warnings reach people", evidence: [
      ev("jurnalpost", "Reports the launch, who built the dashboard and what it is for.", ["has launched an Extreme Heat Early Warning Dashboard (PDPE)", "integrate early warning information with anticipatory action steps", "The launch took place during the first plenary session of the PMI National Working Meeting"])] },
    ["BMKG's own release: did not open for this check", "Provinces covered, warning levels and who acts on each: not found in the sources read"], "A warning issued through the dashboard, with the action that followed."),
  reading: reading("A humanitarian organisation and a weather agency put heat warnings and early steps in one place.", "A warning helps when someone is ready to act on it; this pairs the two from the start.", "Which branches act at which warning level, and what they carry with them.", "The launch rests on one news report, and no use of the dashboard in a hot spell was found.", "The first warning, when it reached a neighbourhood, and what was done.") });

add({ id: "sig-makassar-heat-health-plan-2026", group: "hot-season-2027", kind: "commitment", date: "2026-12-14",
  title: "Makassar works out how a heat-health plan could become city regulation",
  summary: "On 14 December 2026 city agencies, Hasanuddin University, the Ministry of Health and WHO met in the third workshop on Makassar's heat-health action plan. The draft groups its steps under eight elements, and the meeting worked on a path to a city regulation. ANTARA reports that vulnerability was mapped in 143 urban villages. The plan is in preparation, not adopted.",
  who: "Makassar City Government, with Hasanuddin University, the Ministry of Health and WHO (KATALIS-HEAT)", places: ["indonesia"], levers: ["hap", "readyclinics"], where: "Makassar, Indonesia",
  next: "The plan adopted, with the regulation, the budget line and the office that runs it.",
  sources: [src("sd-mks-bugis", "bugispos", "secondary"), src("sd-mks-antara", "antara", "secondary")],
  deliverables: one("d-hhap", "Makassar's Heat-Health Action Plan", "plan",
    { id: "m-workshop", step: "announced", date: "2026-12-14", note: "Third workshop, on priorities and the path to a city regulation; the plan is in preparation", evidence: [
      ev("bugispos", "Reports the workshop, the plan's eight elements and the path to a regulation.", ["Heat-Health Action Planning", "delapan elemen strategis", "peta jalan menuju peraturan daerah", "KATALIS-HEAT"]),
      ev("antara", "Reports the vulnerability mapping behind the plan.", ["143 kelurahan"])] },
    ["The draft plan itself: not found in the sources read", "A budget for it: not found in the sources read"], "The plan adopted, with a budget and a responsible office."),
  reading: reading("A city plan moved from study to choosing priorities and a legal route.", "A plan written into regulation can outlast one season and one administration.", "Which steps come first in 2027, and which office pays for them.", "The draft and its costs were not found, so nothing here shows what the city has committed.", "A mayoral or city regulation, and the first budget line that names the plan.") });

add({ id: "sig-dhaka-south-heat-plan-2026", group: "hot-season-2027", kind: "commitment", date: "2026-12-02",
  title: "Dhaka South starts work on a heat action plan",
  summary: "Dhaka South City Corporation held the first stakeholder workshop for its heat action plan on 2 December 2026, two newspapers report. The work is at its beginning: no draft, adoption date or budget was found.",
  who: "Dhaka South City Corporation", places: ["bangladesh"], levers: ["hap"], where: "Dhaka, Bangladesh",
  next: "A published draft, open to the residents and workers it is meant for, before the 2027 hot season.",
  sources: [src("sd-dhk-sangbad", "sangbad", "secondary"), src("sd-dhk-amardesh", "amardesh", "secondary")],
  deliverables: one("d-hap", "A heat action plan for Dhaka South", "plan",
    { id: "m-start", step: "announced", date: "2026-12-02", note: "First stakeholder workshop; drafting has begun", evidence: [
      ev("sangbad", "Reports the first workshop for the plan, held on 2 December.", ["২ ডিসেম্বর", "ঢাকা দক্ষিণের জন্য হিট অ্যাকশন প্ল্যান"]),
      ev("amardesh", "Reports that the city corporation has taken up preparing the plan.", ["হিট অ্যাকশন প্ল্যান", "ঢাকা দক্ষিণ সিটি", "প্রণয়নের উদ্যোগ নিয়েছে"])] },
    ["When the plan is due, its budget and who took part: not found in the sources read"], "A published draft of the plan."),
  reading: reading("Preparation of a heat action plan began for the southern half of Dhaka.", "The months before the hot season are when a plan can still change what is ready in April.", "Whose working hours, water points and clinics the first draft covers.", "Only news reports were found, and they give no timetable.", "The draft, and whether street vendors, rickshaw pullers and settlement residents were asked.") });

add({ id: "sig-india-heat-illness-reporting-2026", group: "year", kind: "finding", date: "2026-12-22",
  title: "About 61% of India's mapped health facilities sent in heat illness data in 2026",
  summary: "In a written reply in the Rajya Sabha on 22 December 2026, reported by the press, India's health ministry said 28,537 of the 46,659 facilities mapped on its reporting platform sent heat-related illness data for March to July 2026: 61.2%, up from 44.6% in 2024 and 48.8% in 2025. The figure counts facilities that report, not illnesses or deaths.",
  who: "Ministry of Health and Family Welfare, India (as reported by the press)", places: ["india"], levers: ["readyclinics", "countdeaths"], where: "India",
  next: "A state-by-state breakdown, which the reports say was not given, and the 2027 season's reporting.",
  sources: [src("sd-ihip-daiji", "daijiworld", "secondary"), src("sd-ihip-medgate", "medgate", "secondary")] },
  { daijiworld: ["46,659 healthcare facilities mapped on the Integrated Health Information Platform (IHIP), only 28,537, or 61.2 per cent", "44.6 per cent in 2024", "48.8 per cent in 2025", "did not provide a state-wise breakdown of reporting facilities", "written reply"], medgate: ["28,537 out of 46,659 healthcare facilities", "between March and July 2026"] });

add({ id: "sig-colombo-outdoor-workers-heat-2026", group: "year", kind: "finding", date: "2026-12-15",
  title: "In Colombo, many street cleaners and platform riders pay for their own protection from heat",
  summary: "A research brief by the Centre for a Smart Future, published on 15 December 2026, reports that 66% of the street cleaners and 59% of the platform workers it interviewed pay for their own items to manage heat, such as hats, jackets and creams. The figures describe the workers interviewed in and around Colombo, not all outdoor workers in Sri Lanka.",
  who: "Centre for a Smart Future", places: ["sri-lanka"], levers: ["heatrules"], topics: ["labour"], populations: ["workers"], where: "Colombo, Sri Lanka",
  next: "Whether the city or the platforms take on the cost of water, clothing and rest.",
  sources: [src("sd-csf-pdf", "csf")] },
  { csf: ["warming city", "street cleaners", "59%", "66%", "fund their own heat-regulating items"] });

add({ id: "sig-eti-bangladesh-garment-heat-2026", group: "year", kind: "finding", date: "2026-12-02",
  title: "Garment workers in Bangladesh describe heat at work, on the way and at home",
  summary: "The Ethical Trading Initiative reported on 2 December 2026 on a survey of 910 workers in 11 factories, done in August 2026. 46% said extreme heat affects their work or daily life, and 34% said it reduces their efficiency and concentration. It says these are among the industry's leading factories and that the findings do not represent the whole sector.",
  who: "Ethical Trading Initiative (Bangladesh)", places: ["bangladesh"], levers: ["heatrules", "affordablecool"], topics: ["labour"], populations: ["workers"], where: "Gazipur, Ashulia and Tongi, Bangladesh",
  next: "The full study, and what factories and buyers change before the 2027 hot season.",
  sources: [src("sd-eti-blog", "eti")] },
  { eti: ["910 randomly selected workers (489 women, 421 men) across 11 factories", "46% said extreme heat affects either their work or daily life", "34% said heat reduces their efficiency and concentration", "the findings are not statistically representative of the sector as a whole", "Gazipur, Ashulia and Tongi"] });

add({ id: "sig-adb-kashf-climate-insurance-2026", group: "year", kind: "commitment", date: "2026-12-17",
  title: "ADB and Kashf Foundation sign a loan package that includes a pilot of weather insurance for women borrowers",
  summary: "The Asian Development Bank and Kashf Foundation signed a US$45 million financing package on 17 December 2026 for microloans to women in Pakistan and insurance that eases repayments after extreme weather, naming floods and extreme heat. A US$200,000 grant supports a pilot of the insurance. The package is lending to an institution; how much relates to heat is not stated.",
  who: "Asian Development Bank and Kashf Foundation", places: ["pakistan"], levers: ["heatcash", "farmcredit"], populations: ["women"], where: "Pakistan",
  next: "The pilot's terms: what temperature sets off a payment, for how long, and whom it covers.",
  sources: [src("sd-adb-kashf", "adb")],
  deliverables: one("d-package", "A US$45 million package for microloans and weather insurance for women borrowers", "funding",
    { id: "m-signed", step: "funding-committed", date: "2026-12-17", note: "Financing agreement signed; US$45 million in loans and a grant, with the part for heat not stated", evidence: [
      ev("adb", "ADB's own release on the signing, what it finances and the insurance pilot.", ["have signed a $45 million financing package", "such as floods and extreme heat", "easing loan repayments after extreme weather-related events", "$200,000 technical assistance grant", "pilot parametric insurance coverage"])] },
    ["The heat trigger, the price and the number of women covered: not found in the sources read", "Money paid out: not found in the sources read"], "The insurance pilot's terms, and its first cover."),
  reading: reading("A signed loan package names extreme heat among the events its insurance is meant to cover.", "Loan repayments fall due on hot days when earnings fall; cover that pauses or meets them could keep a borrower out of a second debt.", "What measurement sets off a payment, and whether it follows the heat women work in.", "No heat trigger, premium or start date was found, and signing is not a payment to anyone.", "The product's terms, and the first season in which it pays or does not.") });

add({ id: "sig-adb-cambodia-hospitals-heat-2026", group: "year", kind: "commitment", date: "2026-12-02",
  title: "ADB approves a loan for Cambodian hospitals designed for floods and extreme heat",
  summary: "The Asian Development Bank approved a US$52.2 million loan on 2 December 2026 for hospitals in six provinces of Cambodia: three new referral hospitals, a specialist maternity hospital and upgrades to two others. The designs include passive cooling, ventilation, and backup power and water. Approval is not construction, and the cost of the heat features is not given apart.",
  who: "Asian Development Bank and the Royal Government of Cambodia", places: ["cambodia"], levers: ["readyclinics", "coolbydesign"], where: "Six provinces, Cambodia",
  next: "The loan signed, the designs published and tenders issued.",
  sources: [src("sd-adb-cambodia", "adb")],
  deliverables: one("d-hospitals", "Referral and maternity hospitals with flood and heat features", "funding",
    { id: "m-approved", step: "funding-announced", date: "2026-12-02", note: "US$52.2 million loan approved by ADB; the part for heat features is not stated", evidence: [
      ev("adb", "ADB's own release on the loan, the hospitals and their heat features.", ["ADB Approves $52.2 Million Loan to Expand Quality Health Care in Cambodia", "construction of three referral hospitals and a specialist maternity hospital", "resilient features against flood and extreme heat", "passive cooling and ventilation", "in six provinces"])] },
    ["The loan agreement's signature and start of works: not found in the sources read", "Indoor temperatures the designs aim for: not found in the sources read"], "The loan signed and the designs published."),
  reading: reading("Heat is named in the design of a national hospital loan.", "Wards that stay usable when the power fails matter most to people who cannot leave: women in labour, newborns and patients in recovery.", "What indoor temperature the design holds in a power cut, and for how long.", "The release names features, not performance.", "Design documents and tenders, which would show what is specified.") });

add({ id: "sig-ilo-el-nino-jobs-asia-2026", group: "year", kind: "finding", date: "2026-12-04",
  title: "ILO: more than one in three jobs in Asia and the Pacific is highly exposed to El Niño-related risks",
  summary: "An ILO brief of 4 December 2026 estimates that 756 million jobs in Asia and the Pacific are highly exposed to risks linked to the 2026-27 El Niño, including heat that could shorten the hours construction workers can work safely. The ILO says this measures exposure to potential risks and does not predict job losses.",
  who: "International Labour Organization", places: ["region"], levers: ["heatrules", "socialprotection"], topics: ["labour"], populations: ["workers"], where: "Asia and the Pacific",
  next: "Whether labour ministries and social protection schemes act on it before the 2027 hot season.",
  sources: [src("sd-ilo-elnino", "ilo")] },
  { ilo: ["756 million jobs, representing more than one in three jobs in Asia and the Pacific", "Extreme heat could shorten the hours construction workers can work safely", "The estimates measure exposure to potential risks, rather than predicting job losses"] });

add({ id: "sig-india-humid-heat-study-2026", group: "year", kind: "finding", date: "2026-12-08",
  title: "A study finds India's humid heat rising faster than dry heat",
  summary: "A modelling study published on 8 December 2026 finds that humid heat in India's summer monsoon has risen faster than dry heat, now driven mainly by greenhouse gases. By the end of the century, high-emission scenarios bring more than three times as many humid heat days in most regions as a low-emission one. These are model results for a season and a century, not a forecast for 2027.",
  who: "National Centre for Atmospheric Science and co-authors", places: ["india"], levers: ["coolnights", "hap"], where: "India",
  next: "Heat plans and warnings that count humidity, and that run through the monsoon as well as the dry summer.",
  sources: [src("sd-humid-crossref", "study"), src("sd-ncas-humid", "ncas")] },
  { study: ["Greenhouse gases overtake aerosols in driving moist heat variability in India during the summer monsoon", "relative to a low-emission scenario"], ncas: ["most regions in the country could see a threefold increase in humid heatwave days"] });

add({ id: "sig-pakistan-heat-rain-study-2026", group: "year", kind: "finding", date: "2026-12-16",
  title: "In Pakistan, heatwaves followed by extreme rain have become about twice as frequent, a study finds",
  summary: "Research released on 16 December 2026 by Climate Analytics and Weather and Climate Services finds that a heatwave together with extreme rain has become about twice as common in Pakistan over 45 years. The study is about how often the two come together, not about the harm they cause.",
  who: "Climate Analytics and Weather and Climate Services, Islamabad", places: ["pakistan"], levers: ["anticipatory", "hap"], where: "Pakistan",
  next: "Heat and flood plans that share the same people, stores and shelters.",
  sources: [src("sd-ca-pakistan", "climate-analytics")] },
  { "climate-analytics": ["Compound heatwave and extreme rain events have become twice as common in 45 years", "published in the journal Scientific Reports", "roughly twice as frequent over the last 45 years"] });

add({ id: "sig-copernicus-november-2026", group: "year", kind: "finding", date: "2026-12-09",
  title: "November 2026 was the first month more than 2 °C above pre-industrial levels, Copernicus reports",
  summary: "The Copernicus Climate Change Service reported on 9 December 2026 that the global average surface air temperature in November was 2.05 °C above the 1850-1900 average for the month, the first month on record above 2 °C. One month is not a breach of the Paris Agreement, whose limits describe long-term averages, and a global average says little about any one place.",
  who: "Copernicus Climate Change Service (ECMWF)", places: ["global"], levers: ["anticipatory"], where: "Global",
  next: "The full-year figures for 2026, due from Copernicus and WMO on 14 January 2027.",
  sources: [src("sd-c3s-november", "c3s"), src("sd-wmo-peak", "wmo-peak")] },
  { c3s: ["November 2026 was the first month on record with a global average temperature more than", "above the 1850-1900 November average", "scheduled for release on 14 January 2027"], "wmo-peak": ["WMO will publish consolidated 2026 global temperature figures on 14 January"] });

add({ id: "sig-hcmc-el-nino-directive-2026", group: "hot-season-2027", kind: "commitment", date: "2026-12-15",
  title: "Ho Chi Minh City tells its agencies to prepare water and power for El Niño",
  summary: "A city directive reported on 15 December 2026 (12471/UBND-ĐT) asks agencies and utilities to put water for homes, schools, hospitals and care homes first, and asks the power company to plan for higher demand in hot spells. It is an instruction to prepare; it does not show what is ready.",
  who: "Ho Chi Minh City People's Committee", places: ["viet-nam"], levers: ["anticipatory"], where: "Ho Chi Minh City, Viet Nam",
  relevance: { basis: "interpreted", note: "The directive is about El Niño as a whole; its heat part is power supply in hot spells and water for people who need it most." },
  next: "What the utilities report as ready before the hot months of 2027.",
  sources: [src("sd-hcmc", "sggp", "secondary")],
  deliverables: one("d-directive", "A directive on preparing water and power for El Niño", "rule",
    { id: "m-issued", step: "adopted", date: "2026-12-15", note: "Reported on 15 December 2026 as signed; the date is the report's", evidence: [
      ev("sggp", "Reports the directive, its number and what it asks of water and power utilities.", ["12471/UBND-ĐT", "thời kỳ nắng nóng", "trường học, bệnh viện"])] },
    ["The directive's own text: not found in the sources read", "Money for the work: not found in the sources read"], "Utilities reporting what is ready.") });

add({ id: "sig-hyderabad-heat-mapping-2027", group: "year", kind: "commitment", date: "2026-12-09",
  title: "Scientists plan to map Hyderabad's hottest localities in summer 2027",
  summary: "The Indian Institute of Tropical Meteorology is planning a citywide temperature survey of Hyderabad in summer 2027, a news report of 9 December 2026 says, to find heat hotspots and improve the city's heat action plan. It is a plan, with no dates given.",
  who: "Indian Institute of Tropical Meteorology", places: ["india"], levers: ["hap", "greencity"], where: "Hyderabad, India",
  next: "The survey carried out, and its map used to choose where shade and water go first.",
  sources: [src("sd-hyderabad-iitm", "sakshi", "secondary")],
  deliverables: one("d-survey", "A citywide temperature survey of Hyderabad", "platform",
    { id: "m-planned", step: "announced", date: "2026-12-09", note: "Reported as planned for summer 2027", evidence: [
      ev("sakshi", "Reports the planned survey and its purpose.", ["Hyderabad Heat Hotspots to Be Mapped in Summer 2027", "are planning a citywide temperature monitoring exercise in summer 2027", "improve the city's heat action plans"])] },
    ["Dates, funding and who will hold the data: not found in the sources read"], "The survey carried out and its results published.") });

// ---- Records already on the page, read again ----
{ const r = byId("sig-singapore-mandatory-heat-measures-2026"), d = r.deliverables[0], m = d.milestones.find(x => x.id === "m-effective");
  const s = src("sd-mom-measures", "mom-measures"); const e = m.evidence.find(x => x.source === "mom-measures");
  const more = ["Outdoor work refers to work done primarily in the open without permanent shade", "Provide cool drinking water supply near work areas", "Provide hourly rest breaks of a minimum of 10 minutes for heavy physical work activity when WBGT reaches 32"];
  e.terms = [...new Set([...e.terms, ...more])];
  need.push([s._sid, more.concat(["Establish heat stress training programme for workers exposed to heat", "Ensure cold water, icepacks or water spray on standby for emergency response"]), r.id]);
  r.title = "Singapore's mandatory heat stress measures for outdoor work take effect";
  r.summary = "Since 1 December 2026 employers in Singapore are required to give outdoor workers cool drinking water near the work area, heat stress training, cold water or ice packs on standby and suitable clothing. An hourly break of at least 10 minutes for heavy work applies once the heat stress reading (WBGT) reaches 32 °C. The Ministry of Manpower announced the change on 28 August 2026. The rule covers work done mainly in the open without permanent shade.";
  d.unknown = ["How compliance is inspected and reported: not found in the sources read", "Inspection or enforcement reports since 1 December 2026: not found in the sources read (26 December 2026)", "Whether a worker keeps full pay during a heat break: not found on the ministry's page"];
  r.reading = reading("Drinking water near the work, heat training, cooling supplies for an emergency and suitable clothing moved from advice to requirements on 1 December 2026.", "A requirement gives workers, worker organisations and inspectors a common standard to refer to.", "What an inspector looks at on site; how a subcontracted or migrant worker learns what is due to them; how a paid break is recorded.", "No inspection figures since 1 December were found. The rule reaches work without permanent shade, so hot indoor work sits outside it.", "Inspection or enforcement reports, and pay records for days when the heat breaks applied.");
  r.review = rev("2027-02-26"); PATCHED.push(r); }
{ const r = byId("sig-el-nino-2026-2027"); if (!r.sources.some(s => s.id === "wmo-peak")) r.sources.unshift(src("sd-wmo-peak", "wmo-peak"));
  const line = " On 22 December WMO wrote that the event was near its peak, and that in Southeast Asia warmer and drier conditions could increase heat exposure and add to pressure on agriculture and food security.";
  if (!r.summary.includes("On 22 December WMO")) r.summary = r.summary.replace(" NOAA's discussion of 10 December", line + " NOAA's discussion of 10 December");
  if (!r.summary.includes("On 22 December WMO")) throw new Error("El Niño summary changed shape; edit by hand");
  need.push(["sd-wmo-peak", ["increase heat exposure and place additional pressure on agriculture and food security"], r.id]);
  r.review = rev("2027-01-15"); PATCHED.push(r); }
{ const r = byId("sig-global-heat-forum-2026"); if (!r.sources.some(s => s.id === "wmo-forum")) r.sources.unshift(src("sd-wmo-forum", "wmo-forum"));
  r.summary = "Nearly 600 scientists, business leaders, philanthropists and health experts met in Bangkok from 6 to 9 October 2026. The Forum released the first country-level heat and health assessments for Bangladesh, Bhutan, India and Nepal. WMO's account of 8 December 2026 counts more than 300 institutions from 70 countries, and says a joint Roadmap for Extreme Heat Investment and Action is to be developed; no published roadmap was found.";
  need.push(["sd-wmo-forum", ["more than 300 institutions and 70 countries", "the development of a joint Roadmap for Extreme Heat Investment and Action"], r.id]);
  r.corrections = (r.corrections || []).filter(c => c.date !== TODAY).concat([{ date: TODAY, note: "This record said the Forum released a roadmap for investment and action. WMO's own account describes a roadmap to be developed, so the wording now says that." }]);
  r.next = "The roadmap published, and money committed against it."; r.review = rev("2027-03-26"); PATCHED.push(r); }
{ const r = byId("sig-sea-heat-health-hub-2026"); if (!r.sources.some(s => s.id === "ghhin-sea")) r.sources.push(src("sd-ghhin-sea", "ghhin-sea"));
  need.push(["sd-ghhin-sea", ["Published: December 8, 2026", "year in review"], r.id]); r.review = rev("2027-03-26"); PATCHED.push(r); }
if (G.found("sd-coolcoalition", ["for which forty countries have already signed up", "Throughout 2027, participating governments will co-develop and test the Roadmap"])) {
  const r = byId("sig-cop31-cooling-ministerial-2026"), d = r.deliverables[0]; if (!r.sources.some(s => s.id === "coolcoalition")) r.sources.push(src("sd-coolcoalition", "coolcoalition"));
  d.unknown = ["Which countries have signed up: the Cool Coalition counts forty and does not name them", "The roadmap's own text: not found in the sources read"];
  d.next = "The roadmap's text, which the Cool Coalition says participating governments will develop and test through 2027 ahead of COP32."; r.review = rev("2027-03-26"); PATCHED.push(r);
}
// The 2027 hot season watch: a dated check-in listing the records that joined it.
{ const g = S.groups.find(x => x.id === "hot-season-2027"); g.checkins = g.checkins.filter(c => c.date !== TODAY).concat([{ date: TODAY, label: "December, preparing",
  added: NEW.filter(r => r.group === "hot-season-2027").map(r => r.id), note: "Five steps taken in December, before the season: a rule for closing classrooms, a warning dashboard, two city plans in preparation and one city directive. None of them shows protection reached in a hot spell." }]); }

const problems = need.filter(([sid, terms]) => !G.found(sid, terms)).map(([sid, terms, where]) => `${where}: not found on ${sid}: ${terms.filter(t => !G.found(sid, [t])).join(" | ")}`);
if (problems.length) { console.error("Nothing written:\n- " + problems.join("\n- ")); process.exit(1); }
[...NEW, ...PATCHED].forEach(r => { r.sources = r.sources.map(strip); });
let added = 0;
for (const r of NEW) { const i = S.signals.findIndex(x => x.id === r.id); if (i >= 0) S.signals[i] = r; else { S.signals.push(r); added++; } }
fs.writeFileSync(F, JSON.stringify(S, null, 1) + "\n");
console.log(`added ${added}, patched ${PATCHED.length} (${need.length} term sets confirmed)`);
