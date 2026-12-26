// The three listings added to Heat Opportunities on 26 December 2026, and the leads examined and left out. Writes only when every
// core term was found by the source check (batch 2026-11-funding-opps), so nothing is added from a page that only opened.
"use strict";
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "..", "..", ".."), J = p => JSON.parse(fs.readFileSync(path.join(R, p), "utf8"));
const inbox = J("data/inbox/2026-11-funding-opps/sources.json"), LC = J("data/inbox/2026-11-funding-opps/link-check.json"), src = new Map((inbox.sources || inbox).map(s => [s.id.replace(/^src-fo-/, ""), s]));
const found = (k, t) => { const s = src.get(k); return !!(s && LC._terms[s.url] && LC._terms[s.url][t]); };
const TODAY = "2026-12-26";
const un = "uncareers-290680-api", yk = "york-che-phd-2027", ur = "unrisk-urban-heat-india-2027";
const add = [
  { id: "car-unoov-urban-heat-course-290680", title: "International Consultant (Urban Heat Course Content Development)", employer: "United Nations Office at Vienna (UN-SPIDER Beijing Office)", reference: "290680", role: "consultancy-individual",
    discipline: "Urban heat, remote sensing and training", contribution: "design", seniority: "At least five years of experience",
    summary: { text: "An individual consultancy to write the content of an online course on urban heat, using satellite data.", src: un, term: "Urban Heat Course Content Development" },
    location: { text: "Home-based, as the listing states.", src: un, term: "Home-based" }, countries: ["GLOBAL"], remote: false, remote_text: "Home-based; the countries it can be done from are not stated",
    contract: { text: "From 1 February 2027 to 30 June 2027.", src: un, term: "1 February 2027" }, pay: "not-stated",
    deadlines: [{ stage: "Application", date: "2026-12-30", time: "23:59", tz: "ET", wording: "Closes 31 December 2026, 04:59 UTC (30 December, 23:59 in New York)", src: un, term: "endDate" }],
    stated_status: "open", official_url: "https://careers.un.org/jobSearchDescription/290680?language=en", relevance_strength: "direct", relevance_why: "The course is on urban heat, and experience of urban heat modelling is named as an asset.",
    asia: true, first_seen: TODAY, published: "2026-12-17", sources: [un], core: [[un, "Urban Heat Course Content Development"], [un, "Home-based"], [un, "endDate"]], work_mode: "remote" },
  { id: "car-york-che-heat-work-phd-2027", title: "PhD studentship 2027/28: Heat, work and adaptation, the economics of a warming South Asia", aliases: [], employer: "University of York, Centre for Health Economics", network_id: null, reference: "CHE PHD 2027", role: "funded-phd",
    discipline: "Health economics and labour", contribution: "evidence", seniority: "Doctoral", level: "early",
    summary: { text: "One studentship is offered across six topic areas; the fifth is heat, work and adaptation in South Asia. Choosing the heat topic does not set the studentship aside for it.", src: yk, term: "CHE will fund a studentship from the following 6 topic areas" },
    location: { text: "University of York, United Kingdom; the topic is South Asia. Part-time and distance study are not offered.", src: yk, term: "unable to offer the studentship on a part-time basis or via Distance Learning" },
    countries: ["GB"], cities: [], work_mode: "onsite", remote: false, remote_text: "Not offered by distance learning", pay: "paid",
    deadlines: [{ stage: "Application", date: "2027-01-15", time: "16:00", tz: "UTC", wording: "No later than 15 January 2027 before 4pm (UTC)", src: yk, term: "no later than 15 January 2027 before 4pm (UTC)" }],
    stated_status: "open", official_url: "https://www.york.ac.uk/che/news/news-2026/phd-studentship-advert-2027/", application_url: null, relevance_strength: "direct", first_seen: TODAY, published: "2026-12-18", themes: [],
    compensation: { disclosed: false, text: "Tuition fees at UK or international rates as appropriate, and a maintenance stipend for three years at UKRI rates. The rate for 2027/28 is not given.", src: yk, term: "maintenance stipend for 3 years at UKRI rates" },
    contract: { text: "Three years of funding, for 2027/28 entry.", src: yk, term: "maintenance stipend for 3 years at UKRI rates" },
    apply: { text: "Through the University of York, as the notice describes, quoting the topic.", src: yk, term: "no later than 15 January 2027 before 4pm (UTC)" },
    relevance_why: "One of its six topics is heat, work and adaptation in South Asia.", asia: true, sources: [yk],
    core: [[yk, "Heat, work and adaptation: the economics of a warming South Asia"], [yk, "no later than 15 January 2027 before 4pm (UTC)"], [yk, "at UK or international rates as appropriate"], [yk, "CHE will fund a studentship from the following 6 topic areas"]] },
  { id: "car-unrisk-urban-heat-india-phd-2027", title: "PhD: Uncertainty in urban heat risk in Tier II Indian cities (UNRISK)", aliases: [], employer: "UNRISK Centre for Doctoral Training (University College London project)", network_id: null, role: "funded-phd",
    discipline: "Urban climate, vulnerability and uncertainty", contribution: "evidence", seniority: "Doctoral", level: "early",
    summary: { text: "A doctoral project on thermal exposure, social vulnerability and adaptation in India's Tier II cities. It is one of a list of projects; being listed does not mean a place is reserved for it.", src: ur, term: "Tier II Indian cities" },
    location: { text: "United Kingdom; the study area is Tier II cities in India.", src: ur, term: "Tier II Indian cities" }, countries: ["GB"], cities: [], work_mode: "onsite", remote: false, remote_text: "Not stated", pay: "paid",
    deadlines: [{ stage: "Application", date: "2027-01-13", time: "13:00", tz: "GMT", wording: "13:00 GMT on Wednesday 13 January 2027; late applications cannot be accepted", src: "unrisk-application-2027", term: "13:00 GMT on Wednesday 13 January 2027" }],
    stated_status: "open", official_url: src.get(ur).url, application_url: "https://unrisk-cdt.ac.uk/apply-now/", relevance_strength: "direct", first_seen: TODAY, published: null, themes: [],
    compensation: { disclosed: false, text: "Tuition fees and a stipend for 3 years 9 months, as the centre describes its studentships. How fees work for international candidates was not confirmed in the pages read.", src: "unrisk-home", term: "tuition fees and a stipend for a period of 3 years 9 months" },
    contract: { text: "3 years 9 months of funding.", src: "unrisk-home", term: "tuition fees and a stipend for a period of 3 years 9 months" },
    apply: { text: "Through the centre's application process; read its steps before starting, since late applications cannot be accepted.", src: "unrisk-apply-now-2027", term: "Late applications cannot be accepted" },
    relevance_why: "The project studies urban heat risk in Indian cities.", asia: true, sources: [ur, "unrisk-application-2027", "unrisk-apply-now-2027", "unrisk-home"],
    core: [[ur, "Uncertainty in Urban Heat Risk"], ["unrisk-application-2027", "13:00 GMT on Wednesday 13 January 2027"], ["unrisk-home", "tuition fees and a stipend for a period of 3 years 9 months"]] }
];
const out = [
  ["Special issue on urban heat, Sustainable Cities and Society", "Elsevier", "The publisher's page refused automated reading, so its closing date and scope were not confirmed. Held, not listed."],
  ["ECSAS 2027 call for panels and papers", "European Association for South Asian Studies", "The call opened in the source check, but neither a closing date nor a heat panel was found in it. Held, not listed."],
  ["Asian City Cooling Fellowship", "Asian City Cooling Fellowship", "No closing date or open round was found on the pages read. Held, not listed."],
  ["Workplace and Accessibility Assistant", "UN Office for Disaster Risk Reduction", "The duties concern offices and accessibility, with no heat connection. Not listed."],
  ["Four consultancies on catastrophe risk, Maldives", "UN Office for Disaster Risk Reduction", "The terms concern catastrophe risk financing data, with no heat connection found. Not listed."]
];
const miss = add.flatMap(r => [...r.core, ...["summary", "location", "contract", "compensation", "apply"].filter(k => r[k]).map(k => [r[k].src, r[k].term]), ...r.deadlines.map(d => [d.src, d.term])].filter(([k, t]) => !found(k, t)).map(x => `${r.id}: ${x.join(" / ")}`));
if (miss.length) { console.error("Not written. The source check has not found:\n" + miss.join("\n")); process.exit(1); }
const C = J("data/funding/careers.json"), X = J("data/funding/rejected.json");
for (const r of add) { const i = C.records.findIndex(x => x.id === r.id); if (i < 0) C.records.push(r); else C.records[i] = r; }
for (const [title, org, reason] of out) if (!X.records.some(x => x.title === title)) X.records.push({ title, org, reason, examined: TODAY });
const w = (p, o) => fs.writeFileSync(path.join(R, p), JSON.stringify(o, null, 1) + "\n");
w("data/funding/careers.json", C); w("data/funding/rejected.json", X);
console.log(`careers ${C.records.length}, examined and left out ${X.records.length}`);
