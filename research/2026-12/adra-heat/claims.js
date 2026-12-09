// Common Shade: what the GIZ India and ADRA India landscape assessment on heatwave management (2026) adds to existing
// pages, each line tied to the exact words of the report it rests on. The owner shared the report on 9 December 2026.
// stage.js stages the report (every term below) in data/inbox/2026-12-adra-heat/; verify-sources.yml checks it; a line
// reaches a page only when found() in tools/source-gate.js confirms all its terms. Lines are written in the site's words.
// The report names participants and staff; none is named here. It is not an official NDMA publication (its disclaimer).
"use strict";
const ID = "adra-landscape-2026";
const SOURCE = {
  id: ID, type: "source",
  title: "Landscape Assessment and Gap Analysis for Heatwave Management",
  publisher: "GIZ India with ADRA India (Integrated Climate Risk Management in India project)",
  year: 2026,
  url: "https://adraindia.org/wp-content/uploads/2026/04/Landscape-Assessment-and-Gap-Analysis-for-Heatwave-Management.pdf",
  kind: "Report or study",
  where: "India (Delhi; Amravati district, Maharashtra)",
};
// what the report is, in its own words: a mixed-methods field assessment (focus groups and key informant interviews)
const ABOUT = ["focus group discussions (FGD) and key informant interviews (KII)", "not an official publication of the National Disaster Management Authority", "gender equality and social inclusion"];
// page: health-equity (key into tools/health-equity-text.js), construction (claims.json), law (esg-workplace-text.js)
const LINES = [
  // home is also the workplace
  { key: "adraOneRoom", page: "home", text: "In informal settlements in north Delhi, women described one-room homes that are also the kitchen, often shared by six or seven people under tin or asbestos roofs; married women may cook with their faces veiled in that confined space.",
    terms: ["serve as kitchens", "six to seven individuals in a single room", "ghoonghat"] },
  { key: "adraSewing", page: "home", text: "SEWA told the assessment that women sewing at home lose productivity in high heat, and that electricity costs rising in peak heat fall on home-based workers.",
    terms: ["sewing machines struggle with productivity", "rising electricity costs during peak heat"] },
  { key: "adraBills", page: "home", text: "With no power subsidy in peak summer, residents said rising electricity bills pushed many to sit in the shade of trees, even during the day, rather than stay indoors.",
    terms: ["Lack of power subsidy during peak summer", "seek shade under trees during heatwaves"] },
  { key: "adraTenure", page: "home", text: "Residents saw eviction as a more serious risk than any natural hazard, and the assessment found that tenancy and home ownership shape whether people invest in a cooler home.",
    terms: ["evictions as a more serious risk than any natural hazard", "Tenancy status and home ownership affect residents"] },
  // care through heat
  { key: "adraAsha", page: "care", text: "In Amravati district, ASHA workers said they had not had formal training on heatwaves, including recognising symptoms and first aid, and were not familiar with the state's heat action plan; one supervisor described fainting from heat on her way back from a meeting.",
    terms: ["have not been exposed to a formal training on heatwaves", "lack familiarity with the State Heat Action Plan 2024", "fainting from heat exhaustion while returning from a meeting"] },
  { key: "adraAnganwadi", page: "care", text: "Anganwadi workers described tin-roofed centres made hotter by frequent power cuts; on-grid solar panels stopped working after damage by monkeys, some parents held children back, and some workers took prepared food to children's homes.",
    terms: ["tin roofs that create uncomfortable temperatures for children", "damage from wildlife, such as monkeys", "take prepared food to children"] },
  { key: "adraSubcentre", page: "care", text: "Sub-centres were often closed by the time farm workers came back from the fields, and heat illness treated as outpatient care meant out-of-pocket costs, even for holders of an Ayushman (PM-JAY) card.",
    terms: ["sub-centres are often closed by the time the workers return", "out-of-pocket expenses for those with a Golden Health Card"] },
  { key: "adraPowerBackup", page: "care", text: "Power cuts during heatwaves left equipment at rural sub-health centres unusable, as they had no adequate power backup at the time of the assessment.",
    terms: ["renders the equipment inoperative at the SHCs", "lacked adequate power backup solutions"] },
  // rest without losing income
  { key: "adraChowk", page: "rest", text: "Construction workers at labour chowks in Delhi said that resting through heat illness costs the day's wages, that they could not follow the labour ministry's advice on two shifts, and they asked for wage support for a set number of extreme heat days.",
    terms: ["choosing to rest results in the forfeiture of potential earnings", "implementation of two shifts", "monetary assistance package for a minimum number of days"] },
  { key: "adraRiders", page: "rest", text: "Delivery riders described incentives paid for working between noon and 4 pm, the hours an NDMA advisory for informal and gig workers (July 2025) suggests freeing from mandatory work; many riders had not heard of the advisory.",
    terms: ["Between the hours of 12 PM and 4 PM, various platforms provide delivery incentives", "suspending mandatory work hours from 11 AM to 4 PM", "many riders remain unaware of these advisories"] },
  { key: "adraWomenRiders", page: "rest", text: "Women delivery riders and cab drivers described locked or waterless toilets and urinary tract infections; some riders go home to use a bathroom and lose orders.",
    terms: ["female riders often have to go home to use the bathroom", "urinary tract infections"] },
  { key: "adraSheds", page: "rest", text: "In Amravati district, eight women working under MGNREGS built five shade sheds on their fields with their own money and materials; absence through illness can cost scheme workers their wages.",
    terms: ["eight MGNREGS women workers constructed five sheds", "health-related absenteeism can lead to wage losses for MGNREGS workers"] },
  // construction guide (research/2026-12/construction-heat/claims.json, cited by this source's id)
  { key: "c-ch-adra-chowk", page: "construction", where: "Library; shaded rest", text: "At labour chowks in north Delhi, construction workers said there were no shaded rest areas with drinking water.",
    terms: ["absence of shaded rest areas that are equipped with access to drinking water"] },
  { key: "c-ch-adra-toilets", page: "construction", where: "Library; water", text: "In Delhi, construction workers described paying for each use of a public toilet, with a further charge to bathe, and women workers drinking less to avoid the cost of toilet visits.",
    terms: ["supplementary charge", "Women workers often limit water intake"] },
  { key: "c-ch-adra-cards", page: "construction", where: "Library; welfare boards", text: "Many construction workers in Delhi had no labour card, and few women held one; applying or renewing could cost a daily wage earner far more than the official fees.",
    terms: ["lack labour cards", "Women are notably underrepresented among those with labour cards", "the registration fee is"] },
  { key: "c-ch-adra-wage", page: "construction", where: "Library; rest breaks", text: "Construction workers in Delhi said they keep working through heat illness because rest costs the day's earnings, and asked for wage support on extreme heat days.",
    terms: ["choosing to rest results in the forfeiture of potential earnings", "monetary assistance package for a minimum number of days"] },
  // workplace heat law (India, platform work)
  { key: "adraLawGig", page: "law", text: "An assessment for GIZ India with ADRA India describes an NDMA advisory for informal and gig workers (29 July 2025) that suggests suspending mandatory work hours from 11 am to 4 pm, shorter shifts with cooling breaks and opting out of shifts without penalty; riders interviewed said implementation varies across platforms.",
    terms: ["issued on 29 July 2025", "suspending mandatory work hours from 11 AM to 4 PM", "opt out of shifts without penalties", "implementation varies across platforms"] },
];
// the evidence map record (data/evidence/inbox/2026-12-adra-heat.json)
const EVIDENCE = { cycles: ["poverty"], terms: ["purposive sample technique"] };
// the NDMA advisory itself, staged as a lead: its own words, when the check reads them, can replace the report's account
const LEADS = [{ id: "adra-ndma-gig-2025", type: "source", title: "Advisory for Informal and Gig Workers (heatwave)", publisher: "National Disaster Management Authority, India", year: 2025,
  url: "https://ndma.gov.in/sites/default/files/PDF/Reports/Advisory_for_Informal_and_Gig_Workers.pdf", kind: "Official guidance", where: "India", expect: ["gig"], probe: ["Heat Action Plan", "cooling", "penalty", "11 AM"] }];
module.exports = { ID, SOURCE, ABOUT, LINES, EVIDENCE, LEADS };
