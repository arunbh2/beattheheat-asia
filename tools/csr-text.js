// Words for /understand/csr/ ("Company giving and heat"), shared by the page (tools/build-csr.js), its tool
// (understand/csr/csr-core.js, through window.CSRDATA) and llms-full.txt (md()). Every line names the terms it rests on
// and the sources that hold them (batch data/inbox/2026-12-csr-heat/, staged by research/2026-12/csr-heat/stage.js
// from termsBySource() below); a line shows only when verify-sources.yml found every one of its terms in one of its
// sources. The seven covered countries are read at the same depth and listed alphabetically; no country, company or
// rule is ranked or scored. "kind" and "fit" are Common Shade's readings, labelled. Common Shade's own explainers,
// questions and checklist are in tools/csr-words.js.
// Each line carries a (the heat protections it speaks to, or "all") and i (who could carry the work out, or "all"):
// Common Shade's reading of the line's own words, used by the tool to pick lines for a proposal.
"use strict";
const G = require("./source-gate.js");
const SITE = require("./site-origin.js").SITE;

// a source already checked in an earlier batch keeps that id
const ALIAS = {};
const id = s => ALIAS[s] || s;
const C = (text, terms, src, o = {}) => ({ text, terms, src: [].concat(src).map(id), key: o.key || null, over: o.over || null, a: o.a || ["all"], i: o.i || ["all"] });
const via = c => c.src.find(s => G.found(s, c.terms)) || "";
const ok = c => !!(c.terms.length && via(c));
function gate(list) {
  const gone = new Set(list.filter(c => c.over && ok(c)).map(c => c.over)), shown = [], held = [];
  list.forEach(c => { if (c.key && gone.has(c.key)) return; (ok(c) ? shown : held).push(c); });
  return { shown, held };
}

const PAGE = { slug: "understand/csr", title: "Company giving and heat: what CSR can fund",
  lede: "In several covered countries, the law asks companies to spend part of their profit on society, or to report what they do for it. That money rarely reaches heat protection by name. This page sets out the rules in seven countries, in their own checked words, and helps both sides prepare a proposal that a CSR committee can weigh.",
  desc: "Corporate social responsibility (CSR) and extreme heat in Bangladesh, India, Indonesia, Nepal, the Philippines, Sri Lanka and Thailand: what each country's rules ask of companies, where heat protection could fit, and a tool that prepares a concept note and a checklist for a CSR committee. Checked sources; not legal or financial advice." };

const H = ["water", "shade", "cooling", "warn", "health", "income", "green", "data"];
const COUNTRIES = {
  bd: { name: "Bangladesh", kind: "A rule for banks and financial institutions; reporting for listed companies",
    lines: [
      C("Bangladesh Bank's 2022 guideline sets out how banks and financial institutions are to use their CSR funds, naming education, health, and climate and environment, with disaster among the uses.", ["CSR", "education", "health", "climate", "disaster", "environment"], ["csr-bd-ds-delineates", "csr-bd-tbs-mandate"], { a: ["health", "green", "warn"], i: ["ngo", "public", "city"] }),
      C("Bangladesh Bank now asks banks and financial institutions to submit an annual CSR budget to it, by February.", ["CSR", "budget", "February", "Bangladesh Bank"], ["csr-bd-unb-budget", "csr-bd-ds-feb"], { key: "bdBudget" }),
      C("In 2022, The Business Standard reported banks overspending by 73% on disaster management, bypassing the CSR directives.", ["73", "CSR", "disaster management", "overspend", "directives"], "csr-bd-tbs-disaster", { a: ["warn", "health"], i: ["public"] }),
      C("The IFRS Foundation's profile of Bangladesh describes how the Financial Reporting Council and Bangladesh Bank approach IFRS S1 and IFRS S2 sustainability disclosure for listed companies and banks.", ["IFRS S1", "IFRS S2", "Financial Reporting Council", "Bangladesh Bank", "listed"], "csr-bd-ifrs", { i: ["company"] }),
      C("Bangladesh Bank's sustainability rating of banks and financial institutions counts their CSR spending on health, education and the Climate Risk Fund, and names humanitarian relief and disaster response among CSR engagements.", ["CSR", "Climate Risk Fund", "disaster", "health", "education"], "cx-bd-sbfn-sfd04", { a: ["health", "warn"], i: ["company"] }),
    ],
    common: {},
    fit: { all: "The bank rule names health, climate and environment, and disaster. A heat proposal to a bank reads most clearly under those headings, with heat named in the proposal itself.", income: "The guideline's headings do not name income support; a proposal for paid rest would need to show which heading it answers to." },
    questions: ["Which of Bangladesh Bank's CSR headings does this answer to, and is it in this year's CSR budget submitted to Bangladesh Bank?"],
    checklist: ["For a bank or financial institution: check that the proposal fits its annual CSR budget for the year."],
    reading: "Bangladesh's CSR rule is written for banks and financial institutions. For other companies, the rules read here ask for reporting rather than spending." },
  in: { name: "India", kind: "A share of profit, by law, under the Companies Act",
    lines: [
      C("Schedule VII of the Companies Act lists the activities CSR money can fund. They include preventive health care, sanitation and safe drinking water; environmental sustainability, ecological balance and agroforestry; rural development and slum area development; and disaster management, including relief, rehabilitation and reconstruction.", ["preventive health care", "sanitation", "safe drinking water", "environmental sustainability", "ecological balance", "agroforestry", "rural development", "slum area development", "disaster management", "relief, rehabilitation and reconstruction"], "csr-in-sched7", { a: H }),
      C("The 2021 amendment rules say who can carry out CSR work for a company: the company itself, or an implementing agency such as a registered trust, society or section 8 company, which registers with Form CSR-1.", ["Corporate Social Responsibility", "Implementing agency", "CSR-1"], "csr-in-rules-2021-copy", { i: ["company", "ngo"] }),
      C("The same rules limit administrative overheads, ask for an impact assessment of larger projects, and send unspent money from an ongoing project to an Unspent CSR Account.", ["administrative overheads", "impact assessment", "Unspent", "ongoing project"], ["csr-in-rules-2021-copy"], { key: "inRules" }),
      C("RSM's summary of the revised rules covers the five percent limit on overheads, impact assessment, ongoing projects, unspent money and capital assets created through CSR.", ["five percent", "impact assessment", "Unspent", "ongoing project", "capital asset"], "csr-in-rsm"),
      C("A capital asset created with CSR money is to be held by the implementing agency, a public authority or the beneficiaries, as the rules list, and the CSR committee draws up an Annual Action Plan for the board.", ["capital asset", "Annual Action Plan"], "csr-in-rules-2021-copy", { a: ["water", "shade", "cooling", "green"] }),
      C("In 2020, the government clarified that contributions to State Disaster Management Authorities for COVID-19 count as CSR spending under Schedule VII's item on disaster management.", ["State Disaster Management Authority", "COVID-19", "disaster management", "Schedule VII"], "csr-in-pib-sdma", { key: "inSdma", a: ["warn", "health", "cooling"], i: ["public"] }),
      C("Invest India's summary of the same clarifications covers PM CARES, Chief Minister relief funds and ex-gratia payments, showing that what counts in a disaster is set out by clarification as well as by the Act.", ["PM CARES", "Chief Minister", "ex-gratia", "disaster management"], "csr-in-ndma-faq", { i: ["public"] }),
      C("The ministry's 2021 answers to common questions class salary and training for staff in a company's CSR division as administrative overheads, within the overheads limit, while the salaries of staff such as teachers on a project count as the project's cost.", ["salary", "staff", "administrative overheads"], "cx-in-faq-taxguru", { key: "inStaff" }),
      C("In 2020, asked whether salaries and wages paid during the lockdown could count as CSR spending, the government called them a contractual and statutory obligation of the company, and a moral obligation of employers during the lockdown.", ["salary", "wages", "moral obligation"], "cx-in-pib-covid", { key: "inWages", a: ["income"] }),
      C("An overview of the 2021 rules records that an ongoing project is a multi-year project with timelines of up to three years, not counting the financial year in which it began.", ["ongoing project", "multi-year", "three years"], "cx-in-rules-jica", { key: "inYears" }),
      C("The same overview records that a company can carry out CSR through a section 8 company, a registered public trust or a registered society, including one established by the Central or State Government, or through an entity set up by an Act of Parliament or a state legislature.", ["section 8 company", "registered public trust", "government"], "cx-in-rules-jica", { key: "inPublic", i: ["public", "ngo"] }),
    ],
    common: { running: [], public: ["inPublic", "inSdma"], staff: ["inStaff", "inWages"], years: ["inYears"] },
    fit: { all: "Schedule VII does not name heat. Most heat protection reads naturally under preventive health care, safe drinking water, environmental sustainability, slum area development or disaster management; the proposal says which.", income: "Schedule VII is a list of activities rather than payments; replacing a day's income is harder to place than building or running a protection." },
    questions: ["Which Schedule VII item does this answer to, and does it appear in the company's Annual Action Plan?", "Is the implementing agency registered with Form CSR-1?"],
    checklist: ["Name the Schedule VII item, and confirm the implementer's CSR-1 registration number."],
    reading: "In India, heat protection is eligible through several Schedule VII items rather than one. A State Disaster Management Authority, which often leads the heat action plan, can be a CSR partner." },
  id: { name: "Indonesia", kind: "A duty for companies working with natural resources",
    lines: [
      C("Article 74 of Law No. 40 of 2007 on limited liability companies requires companies doing business in, or related to, natural resources to carry out social and environmental responsibility.", ["Article 74", "social and environmental responsibility", "natural resources", "Law No. 40/2007"], "csr-id-ii"),
      C("Government Regulation 47 of 2012 says this responsibility is planned in the company's annual work plan, with its activities and budget, and counted as a cost of the company.", ["annual work plan", "budget", "natural resources"], ["csr-id-pp47-makarim", "csr-id-pp47-ahp", "csr-id-pp47-leks", "csr-id-pp47-leap"], { key: "idPlanEn" }),
      C("Government Regulation 47 of 2012 says this responsibility is planned in the company's annual work plan, budgeted as a company cost with regard to propriety and fairness, and reported in the annual report.", ["Tanggung Jawab Sosial dan Lingkungan", "rencana kerja tahunan", "kepatutan dan kewajaran", "laporan tahunan"], ["csr-id-pp47-tft", "csr-id-pp47", "csr-id-pp47-html", "csr-id-medan"], { over: "idPlanEn" }),
      C("The regulation provides for sanctions where companies do not carry out the responsibility, and for recognition of those that do.", ["sanksi", "penghargaan"], ["csr-id-pp47-tft", "csr-id-pp47", "csr-id-pp47-html", "csr-id-medan"], { over: "idSancEn" }),
      C("The regulation provides for sanctions where companies do not carry out the responsibility.", ["sanction"], ["csr-id-pp47-makarim", "csr-id-pp47-ahp", "csr-id-pp47-leks"], { key: "idSancEn" }),
      C("Surabaya's regional regulation No. 2 of 2021 on company social and environmental responsibility gives a forum set up under it the role of mediator and facilitator between the parties.", ["Forum", "Peraturan Daerah", "Surabaya", "Tanggung Jawab Sosial"], "cx-id-surabaya-perda", { key: "idForum", i: ["city", "public"] }),
      C("Under Cirebon regency's CSR regulation, the local government can propose priority needs and companies carry them out, a news report records.", ["CSR", "Perda", "Cirebon", "pembangunan daerah"], "cx-id-hukumonline-cirebon", { key: "idCirebon", i: ["city", "public"] }),
    ],
    common: { public: ["idForum", "idCirebon"] },
    fit: { all: "The duty sits with companies that work with natural resources. A heat proposal reads most clearly where it serves the communities around their sites, planned in the company's annual work plan." },
    questions: ["Is the company one that works in or with natural resources, and is this in its annual work plan?"],
    checklist: ["Show where the proposal sits in the company's annual work plan and how it will appear in the annual report."],
    reading: "Indonesia's rule is a duty rather than a fixed share of profit; how much is spent is left to the company's plan and its sense of what is proper and fair." },
  np: { name: "Nepal", kind: "A share of profit, by law, under the Industrial Enterprises Act; a rule for banks",
    lines: [
      C("Section 54 of the Industrial Enterprises Act requires medium and large industries, and smaller ones with an annual turnover above one hundred fifty million rupees, to set aside at least one percent of annual net profit for corporate social responsibility, spent through an annual plan.", ["corporate social responsibility", "one percent", "net profit", "annual plan", "medium", "large", "one hundred fifty million"], ["csr-np-iea-54", "csr-np-iea-pdf"]),
      C("The Act lets the amount spent on corporate social responsibility be deducted as an expense.", ["corporate social responsibility", "expense", "deducted"], "csr-np-iea-pdf"),
      C("Nepal Rastra Bank's research on banking describes its rule that banks set aside 1 percent of net profit for corporate social responsibility.", ["Nepal Rastra Bank", "banks", "1 percent", "net profit", "corporate social responsibility"], "csr-np-nrb"),
      C("In July 2025, Nepal's Supreme Court said CSR money is meant to benefit the poor, not private interests.", ["Supreme Court", "CSR", "poor", "private interests"], "csr-np-sc-2025", { i: ["ngo", "public", "city"] }),
      C("In May 2026, the private sector opposed a government plan to centralise CSR funds.", ["CSR", "centralise", "private sector", "government"], "csr-np-central-2026", { i: ["public"] }),
      C("Banks and financial institutions set aside at least 1 percent of net profit for CSR; in 2025, after a court ruling, Nepal Rastra Bank amended its CSR guidelines so that the funds go to the welfare of poor, disadvantaged and targeted groups, a news report records.", ["Nepal Rastra Bank", "CSR", "guideline", "1 percent", "net profit"], "cx-np-nba-csr"),
      C("Each bank submits a half-yearly CSR spending plan to Nepal Rastra Bank; money spent outside the targeted groups, or for employees' personal benefit, can lead to action under the banking law, and rebuilding school buildings in disaster-affected areas can count, a news report records.", ["Nepal Rastra Bank", "CSR", "guidelines", "employees", "disaster"], "cx-np-nepse-csr", { key: "npStaff" }),
      C("Nepal Rastra Bank directed banks to keep a CSR fund and spend what is collected in one financial year on projects in the next; the areas listed include education, health, natural disaster management and environmental conservation, a 2017 news report records.", ["CSR", "fund", "next fiscal year", "disaster", "health", "environment"], "cx-np-kp-2017", { key: "npYears", a: ["health", "warn", "green"] }),
      C("A legal note on the Industrial Enterprises Act records that industries allocate at least one percent of annual profit to CSR, and that their annual plans and programmes for the money need no prior approval from government authorities.", ["corporate social responsibility", "one percent", "annual plan", "government"], "cx-np-pioneer"),
      C("Banks are to spend 5 percent of their CSR fund on financial literacy, a news report records.", ["5 percent", "CSR fund", "financial literacy"], "cx-np-republica-literacy", { a: ["warn", "data"] }),
    ],
    common: { staff: ["npStaff"], years: ["npYears"] },
    fit: { all: "The Act does not list eligible activities the way India's does; the industry's annual plan decides. The Supreme Court's reading points CSR money toward people who are poor, which heat protection for outdoor workers and crowded settlements can show." },
    questions: ["Is this in the industry's annual CSR plan, and how does it reach people who are poor?"],
    checklist: ["Show how the people served are among those the Supreme Court's reading points to: the poor."],
    reading: "Nepal's rules are a share of profit for industries and for banks. Whether CSR money is pooled by the government or spent by each company was an open question in 2026." },
  ph: { name: "Philippines", kind: "A duty for mining companies; reporting for listed companies",
    lines: [
      C("Under DENR Administrative Order 2010-21, mining companies set aside 1.5% of operating cost for community programmes, including a Social Development and Management Program (SDMP) for host and neighbouring communities.", ["Social Development and Management Program", "1.5", "operating", "host"], ["csr-ph-mgb-sdmp", "csr-ph-denr-sdmp", "csr-ph-inq-sdmp", "csr-ph-trib-sdmp", "csr-ph-dao-leap", "csr-ph-dao-2010-21"], { i: ["company", "city"] }),
      C("SEC Memorandum Circular No. 16 of 2025 adopts PFRS S1 and PFRS S2, sustainability and climate-related disclosure standards, for publicly listed companies.", ["Memorandum Circular No. 16", "PFRS S1", "PFRS S2", "publicly listed", "climate-related"], "csr-ph-mc16", { i: ["company"] }),
      C("A news report described the December 2025 memorandum circular as tightening the SEC's CSR reporting rules.", ["CSR", "SEC", "reporting", "Memorandum Circular"], "csr-ph-tribune", { i: ["company"] }),
      C("The IFRS Foundation's profile of the Philippines describes the Securities and Exchange Commission's adoption of IFRS S1 and IFRS S2 for publicly listed companies.", ["IFRS S1", "IFRS S2", "Securities and Exchange Commission", "publicly listed"], "csr-ph-ifrs", { i: ["company"] }),
      C("Memorandum Circular No. 16 of 2025 took effect on 8 January 2026 and replaced Memorandum Circular No. 4 of 2019; it extends sustainability reporting to large non-listed companies, a law firm's bulletin records.", ["Memorandum Circular No. 16", "Memorandum Circular No. 4", "large non-listed", "sustainability"], "cx-ph-sycip", { i: ["company"] }),
    ],
    common: {},
    fit: { all: "The spending rule is written for mining companies and the communities around their sites; for listed companies the rules ask for reporting. A heat proposal to a listed company can point to the climate-related risks it now reports." },
    questions: ["For a mining company: is this in the SDMP agreed with the host communities?", "For a listed company: does the company's climate-related disclosure name heat for its sites, workers or communities?"],
    checklist: ["For a mining company, show where the proposal sits in the SDMP."],
    reading: "In the Philippines, most companies are asked to report rather than to spend; the mining rule is the clearest spending duty read here." },
  lk: { name: "Sri Lanka", kind: "Reporting for listed companies; tax relief for donations",
    lines: [
      C("The IFRS Foundation's profile of Sri Lanka describes SLFRS S1 and SLFRS S2, the national sustainability disclosure standards issued by CA Sri Lanka, for listed companies.", ["SLFRS S1", "SLFRS S2", "CA Sri Lanka", "listed"], "csr-lk-ifrs", { i: ["company"] }),
      C("The Colombo Stock Exchange has offered listed companies voluntary guidance on sustainability reporting.", ["Colombo Stock Exchange", "listed", "voluntary", "sustainability", "reporting"], "csr-lk-cse", { i: ["company"] }),
      C("Under the Inland Revenue Act, a donation to an approved charitable institution can count as a qualifying payment for tax relief.", ["approved charitable institution", "donation", "qualifying payment"], ["csr-lk-kpmg-2026", "csr-lk-ira-ird", "csr-lk-ira"], { i: ["ngo"] }),
      C("Donations by companies to the Rebuilding Sri Lanka Fund qualify for a tax deduction.", ["Rebuilding Sri Lanka Fund", "donation", "deduction", "companies"], "csr-lk-rsf", { i: ["public"] }),
      C("A tax adviser's answers on the Inland Revenue Act list, among qualifying payments, a donation in money or otherwise to the Government of Sri Lanka or to a local authority.", ["qualifying payment", "donation", "Government", "local authority"], "cx-lk-ira-faq", { key: "lkPublic", i: ["public", "city"] }),
    ],
    common: { public: ["lkPublic"] },
    fit: { all: "No share of profit is set by law in the sources read. Company giving is voluntary; a proposal from an approved charitable institution can point to the tax relief on donations." },
    questions: ["Is the receiving organisation an approved charitable institution, so the donation counts as a qualifying payment?"],
    checklist: ["Confirm whether the receiving organisation is an approved charitable institution."],
    reading: "Sri Lanka's rules read here ask for reporting and reward giving through tax; they do not set how much a company gives." },
  th: { name: "Thailand", kind: "Reporting for listed companies; an industry certification",
    lines: [
      C("Listed companies report on sustainability in Form 56-1 One Report, which asks about environmental and social matters including community, human rights and climate.", ["One Report", "56-1", "sustainability", "community", "human rights", "climate"], ["csr-th-onereport", "csr-th-tilleke"], { i: ["company"] }),
      C("The SEC's One Report replaced separate annual filings for listed companies from 2022.", ["56-1 One Report", "listed companies", "2022"], "csr-th-tilleke", { i: ["company"] }),
      C("Disclosure based on the ISSB standards is being phased in, beginning with the SET50 companies, with dates in 2026 and 2027.", ["ISSB", "SET50", "2026", "2027"], "csr-th-sm", { i: ["company"] }),
      C("The Department of Industrial Works certifies Green Industry at five levels, up to Green Culture and Green Network, and links it to its CSR-DIW standard for social responsibility.", ["Green Industry", "Department of Industrial Works", "Green Culture", "Green Network", "CSR-DIW"], "csr-th-diw-gi", { i: ["company"] }),
      C("The Revenue Department's guide lists donations for public charity, to public hospitals and public educational institutions among them, as deductible up to 2% of net profit.", ["donation", "2%", "net profit", "public charity"], "cx-th-rd-donation", { key: "thPublic", i: ["public"] }),
      C("The same guide lists the cost of building and maintaining a playfield, park or sports field for a double deduction.", ["maintenance", "donation", "net profit"], "cx-th-rd-donation", { key: "thRun", a: ["green", "shade"] }),
      C("Some donations made through the e-Donation system qualify for a 200% deduction for set periods, capped at 10% of net profits, a tax adviser's year-end review records.", ["e-Donation", "200%", "net profit"], "cx-th-forvis"),
    ],
    common: { running: ["thRun"], public: ["thPublic"] },
    fit: { all: "No share of profit is set by law in the sources read. Listed companies report on community and climate in the One Report; a heat proposal can speak to what the company already reports for the communities around its sites." },
    questions: ["Does the company's One Report describe its communities and climate risks, and could heat sit there?"],
    checklist: ["For a listed company, point to the community or climate section of its One Report."],
    reading: "In Thailand, the rules read here shape what companies report, and a certification rewards social responsibility in industry; spending is voluntary." },
};

// what is written about company money and heat, read beside the rules
const EVIDENCE_LEDE = "Few sources read here speak of company giving and heat together. These are the ones that do, each in its own checked words.";
const EVIDENCE = [
  C("India Development Review describes heat action plans and cool roofs as needing steadier funding, and names CSR and philanthropy among the possible sources.", ["heat action plans", "cool roofs", "CSR", "philanthropy", "funding"], "csr-in-idr-heat", { a: ["shade", "warn"] }),
  C("The Centre for Policy Research's Finding the Finance maps centrally sponsored schemes, such as MGNREGS, that can fund heat resilience, including cool roofs, through convergence with a heat action plan.", ["centrally sponsored", "MGNREGS", "convergence", "cool roof", "heat action plan"], "csr-in-cpr-pdf", { a: ["shade", "green", "water"] }),
  C("A 2026 review of extreme heat in India from Harvard Law School's Center on Labor and a Just Economy discusses heat action plans, employers, informal workers and funding.", ["heat action plan", "employers", "informal workers", "funding"], "csr-in-harvard", { a: ["income", "warn"] }),
  C("A 2026 column in The Kathmandu Post calls for moving beyond ceremonial CSR toward the private sector's greater part in development.", ["ceremonial", "CSR", "private sector", "development"], "csr-np-column-2026"),
];
const QUESTION = "q-csr-heat";

// the four common questions for one country: each answered by the shown lines its common keys name, or by none
function answers(code) {
  const W = require("./csr-words.js"), c = COUNTRIES[code], shown = gate(c.lines).shown;
  return W.COMMON.map(q => ({ id: q.id, q: q.q, lines: ((c.common || {})[q.id] || []).map(k => shown.find(l => l.key === k)).filter(Boolean) }));
}
const ALL = () => [...Object.values(COUNTRIES).flatMap(c => c.lines), ...EVIDENCE];
function termsBySource() { const o = {}; ALL().forEach(c => c.src.forEach(s => { (o[s] = o[s] || []).push(...c.terms); })); Object.keys(o).forEach(k => { o[k] = [...new Set(o[k])]; }); return o; }

function md(site = SITE) {
  const W = require("./csr-words.js");
  const out = [`## ${PAGE.title}`, `${site}/${PAGE.slug}/`, PAGE.lede, W.NOT_ADVICE, "CSR in plain English (Common Shade's explainer):", ...W.PRIMER.map(([h, t]) => `- ${h}: ${t}`)];
  for (const c of Object.values(COUNTRIES)) {
    const sh = gate(c.lines).shown;
    out.push(`${c.name} (${c.kind}):`, ...(sh.length ? sh.map(l => `- ${l.text}`) : [`- ${W.TOOL.none}`]));
    if (c.reading) out.push(`- Common Shade's reading: ${c.reading}`);
    const code = Object.keys(COUNTRIES).find(k => COUNTRIES[k] === c);
    out.push(`${W.COMMON_W.h} (${c.name}):`, ...answers(code).map(a => `- ${a.q} ${a.lines.length ? a.lines.map(l => l.text).join(" ") : `${W.COMMON_W.none}.`}`));
  }
  out.push(W.COMMON_W.note);
  const ev = gate(EVIDENCE).shown;
  if (ev.length) out.push("What is written about company money and heat:", ...ev.map(l => `- ${l.text}`));
  out.push("What tends to go wrong (Common Shade's reading of practice, about no company):", ...W.PRACTICE.map(([h, t]) => `- ${h}: ${t}`),
    "Where heat could fit (Common Shade's reading):", ...W.READING.map(([t, l]) => `- ${t} See: ${l.map(([u, x]) => `${x} ${site}${u}`).join("; ")}`),
    `${W.CHECKLIST.title}:`, ...W.CHECKLIST.all.map(t => `- ${t}`), "Limits:", ...W.LIMITS.map(t => `- ${t}`));
  return out.join("\n");
}

module.exports = { answers, PAGE, COUNTRIES, EVIDENCE, EVIDENCE_LEDE, QUESTION, ALIAS, id, C, ok, via, gate, ALL, termsBySource, md, SITE };
