// Common Shade: the words of the seven printable heat checks, shared by the pages that hold them, their print sheets and
// llms-full.txt (tools/build-heat-checks.js). Each check sits on the page where its question comes up; there is no hub.
// Rules: heat-checks/checks-core.js. Evidence lines: research/2026-12/phase-63/claims.js, page "check-<id>", shown only
// when the source check found their terms. Examples are invented and say so. No check gives a score or a verdict.
"use strict";
const F = (name, label, type, o) => Object.assign({ name, label, type: type || "text" }, o || {});
const YN = [["", "Not answered yet"], ["yes", "Yes"], ["no", "No"], ["unknown", "Not known"]];
const STATE = [["", "Not answered yet"], ["confirmed", "Seen, with evidence"], ["unknown", "We do not know"], ["norecord", "We looked; no record available"], ["failed", "It did not happen"], ["na", "Does not apply here"]];
const REC = [["", "Not known"], ["known", "Known, with a record"], ["none", "It did not happen"]];
const BEN = [["", "Not known yet"], ["yes", "Yes, on what we recorded"], ["mixed", "Partly"], ["no", "No, on what we recorded"], ["na", "Not measured"]];
const PRIVACY = "Answers stay in this browser tab. Nothing is saved or sent. Leave out names and anything that could point to one person or home.";

const CHECKS = [
  {
    id: "outage", sec: "when-power-fails", slug: "heat-check-power-cut", page: "plan/investment/compare", anchor: '<section class="br-s" aria-labelledby="hia-c-3"', cls: "br-s",
    h: "What still protects people when the electricity fails?",
    lede: "An efficient air conditioner can be a good purchase and still leave a room hot at two in the afternoon, if that is when the power goes. This check keeps the two apart: what was bought, and what works in the hours people are there.",
    who: "Schools, clinics, workplaces and the teams who fund them",
    top: [F("occFrom", "People are there from", "time"), F("occTo", "until", "time"), F("outFrom", "Power usually fails from", "time"), F("outTo", "until", "time"),
      F("bought", "Has the cooling been bought?", "select", { opts: YN }), F("grid", "Does it stop when the grid stops?", "select", { opts: YN }),
      F("backup", "Is there a backup?", "select", { opts: [["", "Not answered yet"], ["tested", "Yes, tried in an outage"], ["untested", "Yes, not tried yet"], ["none", "None"], ["unknown", "Not known"]] }),
      F("runner", "Who starts the backup (a role)?"), F("payer", "Who pays for the electricity or fuel?"), F("water", "Does it depend on water too? From where?"), F("upkeep", "Who is responsible for upkeep?"), F("shown", "What would show it worked?"), F("measure", "One thing to measure", "text", { wide: true })],
    example: { occFrom: "08:00", occTo: "15:00", outFrom: "12:30", outTo: "15:30", bought: "yes", grid: "yes", backup: "none", runner: "", payer: "", water: "No", upkeep: "The school's caretaker", measure: "Classroom temperature every half hour from noon to three, on five hot school days" },
    exampleNote: "An invented school. Six efficient units arrived on time, and the afternoon class still sits through the power cut.",
    notes: ["This check stands beside the comparison above. It changes no weight and no result there; copy anything useful into your evidence notes."],
    lines: ["p6cPower", "p6Free8", "p6Fan", "p6Asean", "p6Centre", "p6Jharkhand"]
  },
  {
    id: "warning", sec: "who-does-what-by-when", slug: "heat-check-warning-action", page: "plan/investment/warnings", anchor: '<section class="br-s" aria-labelledby="hia-w-4"', cls: "br-s",
    h: "Who does what, by when, once the warning comes?",
    lede: "A street vendor can read the warning and still go to work, because a day without sales is a day without dinner. Walk one warning through its six links. The first link without evidence is the one to work on.",
    who: "City teams, Red Cross and Red Crescent branches, unions and community groups",
    top: [F("deputy", "Who can say go when the usual person is away (a role)?"), F("lead", "Hours from the message to the hottest part of the day"), F("needs", "Money, people or keys it takes"), F("cannot", "Who gets the message and cannot act on it?", "text", { wide: true })],
    steps: [["risk", "Knowing who is at risk"], ["monitor", "Forecasting the heat"], ["communicate", "Getting the message to people"], ["able", "Being able to act on it"], ["protect", "The protection being there"], ["verify", "Checking what happened"]].map(([id, name]) => ({ id, name })),
    stepFields: [F("who", "Who is responsible (a role)"), F("by", "Decide by"), F("state", "Did it happen?", "select", { opts: STATE }), F("evidence", "What shows it"), F("barrier", "What got in the way"), F("fallback", "If it does not happen")],
    example: { deputy: "", lead: "About eighteen", needs: "Shade cloth is in the store; the key is with one person", cannot: "Vendors whose best sales are at noon", steps: {
      risk: { who: "Ward office", by: "Before March", state: "confirmed", evidence: "A walk with the vendors' group in February" },
      monitor: { who: "Weather service", by: "Two days before", state: "confirmed", evidence: "The dated bulletin" },
      communicate: { who: "Vendors' group", by: "The evening before", state: "confirmed", evidence: "Replies in the group chat; not everyone has a phone" },
      able: { who: "City livelihoods officer", by: "The evening before", state: "unknown", barrier: "Closing at noon loses the day's best sales", fallback: "Shade and water at the stalls, and a later market" },
      protect: { who: "Market office", by: "By ten on the day", state: "norecord", barrier: "Nobody logged when the shade went up", fallback: "A photo at ten, noon and two" },
      verify: { who: "", by: "Within a week", state: "", fallback: "" } } },
    exampleNote: "An invented market. The message arrived. Nobody has asked yet whether a vendor could afford to act on it.",
    notes: ["Four answers stay apart on purpose: not known, no record available, does not apply, and did not happen. A missing record does not show that something failed.", "There is no readiness score. Six links with evidence describe one warning, and the next one starts again.", "This check sets no alert level. The official warning in your area decides that."],
    lines: ["p6cAct", "p6DhakaInfo", "p6Greece", "p6Kyrgyz"],
    link: ["An early action plan in Bangladesh, from protocol to activation", "/paying-when-heat-strikes/#early-action-heat"]
  },
  {
    id: "break", sec: "a-break-without-losing-pay", slug: "heat-check-paid-break", page: "rest-without-losing-income", anchor: '<section class="he-sec" id="what-could-change"', cls: "he-sec", hcls: "hub-h",
    h: "Can workers take a safe break without losing pay?",
    lede: "A notice on the wall says rest when you feel unwell. The target for the day has not moved. Permission is one answer and pay is another, so this check writes them down apart.",
    who: "Workers' groups, supervisors, buyers and vendors' associations",
    top: [F("route", "How the work is paid", "select", { opts: [["employee", "A wage, by the hour, day or month"], ["piece", "By the piece or the target"], ["vendor", "Self-employed, such as a street vendor"]] }),
      F("allowed", "Can people stop when it gets too hot?", "select", { opts: YN }),
      F("target", "What happens to the target?", "select", { only: "piece", opts: [["", "Not answered yet"], ["same", "It stays the same"], ["lower", "It comes down in the hot hours"], ["unknown", "Not known"]] }),
      F("pay", "What people take home on a hot day, beside an ordinary one", "select", { opts: [["", "Nobody has asked yet"], ["same", "About the same; we compared"], ["less", "Less"], ["unknown", "Not known"]] }),
      F("who", "Who can allow a break, or change the hours"), F("where", "Where people recover"), F("cover", "Who covers the task or minds the stall"), F("report", "How to report a problem safely"), F("next", "How the next shift will be checked", "text", { wide: true })],
    example: { route: "piece", allowed: "yes", target: "same", pay: "", who: "Line supervisor", where: "The stairwell, which is shaded", cover: "", report: "Through the workers' committee, without a name", next: "Count breaks taken, and ask three people what they earned" },
    exampleNote: "An invented sewing floor. Rest is allowed and the piece target is unchanged, so this is not written down as a paid break. The next question is about take-home earnings.",
    notes: ["Ask in groups and write down totals. No names, no employee numbers, and nothing here ranks one employer against another.", "Not legal advice. The checked lines on the law, country by country, are on the workplace heat law page."],
    lines: ["p6CityWork", "p6IloFloor"],
    link: ["What the law says where you work", "/act/workplace-heat-law/"]
  },
  {
    id: "sun", sec: "waiting-in-the-sun", slug: "heat-check-waiting-in-the-sun", page: "plan/field-check", anchor: '<section class="fc-sec" id="after"', cls: "fc-sec",
    h: "How long do people wait in the sun?",
    lede: "A woman waits outside a clinic with her father. There is shade ten steps away, but names are called at the door, and moving could cost them their turn. Watch one queue for an hour: who stands in the sun, who could step into the shade, and what keeps them where they are.",
    who: "Ward teams, clinics, schools and market committees",
    rows: { cols: [F("people", "People", "number"), F("minutes", "Minutes watched", "number"), F("where", "Where they were", "select", { opts: [["", "Could not see"], ["sun", "In direct sun"], ["shade", "In shade"]] })] },
    top: [F("move", "Can someone step into the shade and still hear or see their turn?", "select", { opts: YN }), F("reach", "Can someone who cannot walk far or stand long reach that shade?", "select", { opts: YN }), F("caller", "Who can change how people are called (a role)?", "text", { wide: true })],
    looks: { h: "Look again, before and after a change", lede: "Optional. At the same hour on a similar day, count the people waiting outdoors, and how many of them stand in direct sun.", cols: [F("at", "Day and time"), F("out", "Waiting outdoors", "number"), F("insun", "Of those, in direct sun", "number"), F("sky", "Weather then")] },
    example: { move: "no", reach: "", caller: "The clinic's front desk", looks: [{ at: "Monday, 11:30", out: 14, insun: 9, sky: "clear, no wind" }, { at: "Thursday, 11:30, with a number to call", out: 13, insun: 2, sky: "clear, no wind" }], rows: [{ people: 12, minutes: 20, where: "sun" }, { people: 6, minutes: 20, where: "shade" }, { people: 5, minutes: 20, where: "" }] },
    exampleNote: "An invented clinic queue, watched for 20 minutes. Five people stood behind a wall, so they are counted as not seen. On Thursday the desk tried calling numbers out loud under the shade.",
    notes: ["Share in the sun = person-minutes in direct sun, divided by person-minutes where someone could see. People who were out of view stay out of the share.", "Count groups, not people. Keep the site to a street or a building type if naming it could point to homes where people are at risk.", "Watch only the queue: no names, no photos, and nothing about why anyone is there."],
    lines: ["p6cWait", "p6cWaitIn", "p6BusStop", "p6Lst"],
    sites: { h: "Compare sites on one sheet", lede: "Three kinds of place, as questions to carry. None of these are findings.", cols: ["Market", "Clinic", "School"], rows: [
      ["Site", "Which row of stalls?", "Which queue: tickets, medicine or tests?", "The gate, the yard or the classroom?"],
      ["Observation window", "Which hours sell most?", "When is the line longest?", "Arrival, lunch or the end of the day?"],
      ["People present", "Vendors, shoppers, loaders?", "Patients, and who came with them?", "Which ages, and who waits outside?"],
      ["What they cannot leave", "The stock and the sale?", "Their place in the line?", "The lesson, or a child to collect?"],
      ["Shade at the point of use", "Over the seller, or only the goods?", "Over the line, or only the door?", "Over the play area at noon?"],
      ["Time exposed", "Person-minutes in the sun?", "Person-minutes in the sun?", "Person-minutes in the sun?"],
      ["Accessibility", "Can a wheelchair pass under it?", "Is there a seat for someone who cannot stand?", "Can every child reach it?"],
      ["Water reliability", "Does the tap run at two in the afternoon?", "Is there water without losing a place?", "Are the toilets open and working?"],
      ["Evidence source", "Who counted, and when?", "Who counted, and when?", "Who counted, and when?"],
      ["Proposed change", "Move the shade, or the hours?", "Shade, seats or a number to call?", "Trees, shade or a different timetable?"],
      ["Responsible body", "Market office or city?", "Hospital or city?", "School or education office?"],
      ["Maintenance", "Who mends it after the wind?", "Whose budget line?", "Who waters the trees in the holidays?"],
      ["Recheck", "Same hour, next hot week?", "Same hour, next hot week?", "Same hour, next hot week?"]] },
    link: ["Work out how much of a space is in shade", "#shade-time"]
  },
  {
    id: "season", sec: "one-season-decision", slug: "heat-check-season", page: "understand/food-and-agriculture", anchor: '<section class="br-s" id="seeds"', cls: "br-s",
    h: "One decision, through one hot season",
    lede: "Sow a week earlier and the wheat may miss the worst heat. Someone still has to weed it, and that person may now be working in it. Pick one crop, one pond, one shed or one store, and ask two questions at the end instead of one.",
    who: "Farmer groups, extension workers and the programmes behind them",
    top: [F("path", "What you are following", "select", { opts: [["crop", "A crop"], ["animal", "Animals or fish"], ["store", "Storage or transport after harvest"]] }), F("what", "Which one, and at what stage"), F("season", "The local season"), F("heat", "When the heat comes, and how you know"), F("decision", "The date by which someone decides"),
      F("response", "The choice", "text", { wide: true }), F("who", "Who does the work then"), F("change", "Who can change the timing"), F("needs", "What it depends on"), F("cost", "Extra cost"), F("payer", "Who pays it"), F("margin", "The margin at risk"), F("evidence", "What to record after harvest"),
      F("crop", "Did the crop, animals or catch benefit?", "select", { opts: BEN }), F("workers", "Did the people doing the work benefit?", "select", { opts: BEN })],
    example: { path: "crop", what: "Wheat, grain filling", season: "Winter wheat", heat: "Late March, from last year's station record", decision: "15 November", response: "sow two weeks earlier, after a quicker rice variety", who: "Women's transplanting and weeding groups", change: "The household and the tractor owner", needs: "Seed on time, a tractor slot", cost: "", payer: "", margin: "The price at the first market week", evidence: "Yield per field, and hours worked after eleven", crop: "yes", workers: "" },
    exampleNote: "An invented farm. The yield went up. Nobody recorded what the season was like for the people who weeded it.",
    notes: ["No calculator here, on purpose: sowing dates and heat limits depend on the variety, the soil and the place. The local extension service holds those.", "The two answers can differ, and a sheet that shows yes and no is a useful one."],
    missing: { h: "What the documents read do not yet say", cols: ["Question", "Crops", "Animals and fish", "After harvest"], rows: [
      ["Did the harvest or catch gain?", "Yield is often measured", "Losses are counted more often than gains", "Spoilage is estimated more often than weighed"],
      ["Who worked in the heat to get it?", "Seldom recorded", "Seldom recorded", "Seldom recorded"],
      ["Who paid, and what was left over?", "Sometimes, as average income", "Seldom", "Seldom after the project ends"]], note: "Common Shade's reading of the documents on this page. It describes what was written down, not what happened." },
    lines: ["p6Wheat", "p6Fish"],
    link: ["Follow one crop from seed to plate", "#follow-a-crop"]
  },
  {
    id: "payment", sec: "follow-the-payment", slug: "heat-check-follow-the-payment", page: "paying-when-heat-strikes", anchor: '<section class="rf-band" id="triggers"', cls: "container rf-sec", hcls: "hub-h",
    h: "Follow the payment",
    lede: "The thermometer passed the line. Did anyone's phone buzz with money? Between those two moments sit an insurer, a bank, an organisation and a list of names. Follow one payment along the way and mark the first place where the record stops.",
    who: "Members of a scheme, the groups that run one and those thinking of buying",
    steps: [
      ["promised", "What was promised", "Could we see the policy or the leaflet members were given?"],
      ["premium", "Who paid the premium", "Who paid the premium this year, and who pays it next year?"],
      ["trigger", "Whether the trigger was met", "Which station or dataset decided it, and on what dates?"],
      ["insurer", "What the insurer paid, and to whom", "On what date did the money leave the insurer, and into whose account?"],
      ["passed", "What was passed on", "How much was passed on, and what was kept back?"],
      ["person", "What a person says they received", "Could a few members say, without their names, what arrived and when?"]].map(([id, name, ask]) => ({ id, name, ask })),
    stepFields: [F("state", "Is there a record?", "select", { opts: REC }), F("record", "What the record says", "text", { wide: true })],
    example: { steps: { promised: { state: "known", record: "a fixed sum after three hot days in a row" }, premium: { state: "known", record: "a donor, this year" }, trigger: { state: "known", record: "met on 14 May, from the airport station" }, insurer: { state: "", record: "" }, passed: { state: "", record: "" }, person: { state: "known", record: "eight members said money came in June" } } },
    exampleNote: "An invented scheme. Money arrived, and two records in the middle are missing, so nobody can yet say how much was sent or what was kept back.",
    notes: ["A payment from a scheme and a household saying it arrived are two different records. Neither shows whether the loss was covered."],
    buyer: { h: "Five questions before anyone signs", lede: "They fit any seller, and none of them needs a formula.", items: [["The loss that is left", "If the full amount is paid, how much of a lost week does it cover?"], ["The hot day that does not count", "When did it feel this hot in the last ten years without the trigger being met?"], ["The data behind it", "Which station or dataset decides, how far away is it, and what happens on a day with no reading?"], ["A way to object", "Who hears a member who thinks the trigger was missed, and how long does it take?"], ["Next year", "Who pays the premium in the second year, and what happens if nobody does?"]] },
    lines: ["p6Mht", "p6MhtTrigger", "p6Axa"], linesH: "Two covers, as far as the record goes",
    link: ["The women workers' cover, year by year", "/paying-when-heat-strikes/insurance/#sewa-policy-years"]
  },
  {
    id: "budget", sec: "trace-the-budget", slug: "heat-check-budget", page: "fund/public-finance", anchor: '<section class="br-s" id="procurement"', cls: "br-s",
    h: "What part of this budget protects people from heat, and who pays in year two?",
    lede: "A housing loan can mention heatwaves on page forty and never say what the shade will cost. List the lines, mark which ones protect people from heat, and leave a gap where the document leaves one.",
    who: "Finance teams, councillors, journalists and civil society groups",
    rows: { cols: [F("part", "Line or part"), F("amount", "Amount", "number"), F("currency", "Currency"), F("heat", "Protects from heat?", "select", { opts: [["", "Not known"], ["yes", "Yes, as documented"], ["no", "No heat part documented"]] }), F("stage", "Stage", "select", { opts: [["", "Not stated"], ["proposed", "Proposed"], ["approved", "Approved"], ["revised", "Revised"], ["signed", "Signed"], ["paid", "Paid out"], ["spent", "Spent"], ["cancelled", "Cancelled"]] }), F("inside", "Part of which line above?")] },
    top: [F("payer", "Who pays in year two?"), F("cost2", "For what, and how much?")],
    example: { payer: "", cost2: "", rows: [{ part: "School building works", amount: 900000, currency: "BDT", heat: "", stage: "approved", inside: "" }, { part: "Reflective roofs", amount: 120000, currency: "BDT", heat: "yes", stage: "approved", inside: "School building works" }, { part: "Shade over the yard", amount: "", currency: "BDT", heat: "yes", stage: "approved", inside: "School building works" }] },
    exampleNote: "An invented school budget. The roof has a price. The shade is described and has none, so no share is worked out, and nobody is named for year two.",
    notes: ["A part described with no price is different from no heat part at all. The two are listed separately.", "A part is not added to the line it sits inside, a cancelled line is left out, and different currencies or stages are never added together.", "Women taking part and women deciding are also two different facts. Where a budget counts participants, ask who could change the design."],
    lines: ["p6NahpStart", "p6NahpEnd", "p6Portfolio"], linesH: "One loan over six years, and a wider look",
    link: ["Trace the share inside a full heat assessment", "/plan/investment/review/"]
  }
];

// compact comparison on the page about comparing options: what each measure leans on when the grid is down
const MEASURES = { id: "measures-side-by-side", h: "Six measures, side by side",
  lede: "What each one leans on, and what to measure before trusting it. The evidence column comes from checked documents; the other columns are Common Shade's reading, to be corrected by what you find.",
  cols: ["Measure", "Whom it protects", "Evidence", "What it depends on", "Who carries the cost", "What to measure locally"],
  rows: [
    { m: "White coating or lime wash on the roof", who: "People on the top floor or in one-storey homes", ev: "p6Chandrapur", evText: "Simulated: 2 to 6°C lower indoors, with tiles and plaster included", dep: "Repainting, sometimes after two years; a landlord's yes. No power.", cost: "The owner of the roof, often not the person under it", measure: "The same hours under a treated and an untreated roof" },
    { m: "Foil insulation under the roof", who: "The same people, where the roof is thin metal", ev: "p6IndoFoil", evText: "Measured over 72 hours in lived-in homes: about 1.5°C better than an untreated one", dep: "Good fixing and an air gap. No power.", cost: "The household, or a housing programme", measure: "Night as well as afternoon, for at least a week" },
    { m: "Shade, airflow and building design", who: "Everyone in the building", ev: "p6Free8", evText: "Up to 8°C lower indoors, the upper end of a global report", dep: "Choices made before building, or space to add them later. No power.", cost: "The builder first; whoever sweeps, waters and mends after that", measure: "Hours above the temperature people say they can work or sleep in" },
    { m: "A fan with its own battery", who: "One or two people close to it", ev: "p6Fan", evText: "Described as running more than ten hours on a charge", dep: "A charged battery, and a new one when it wears out", cost: "The user", measure: "Hours it ran in the last three outages" },
    { m: "Efficient air conditioning with passive measures", who: "People in that room who can afford to run it", ev: "p6AseanHours", evText: "Simulated in one room: hours left too warm fell from 117 to 61", dep: "Power in the hours of use, and a bill someone can pay", cost: "The user, every month", measure: "Hours it ran, beside hours people were there" },
    { m: "A community cooling space", who: "People who can reach it and stay", ev: "p6Centre", evText: "A manual that plans for a generator and lamps; no measured result", dep: "Staff, water, opening hours and backup power", cost: "The host, long after the opening day", measure: "Who came, who did not, and why" }] };

// five sets of public documents, and where each trail ends (fund/public-finance). Facts are gated by source and terms;
// `gap` says what was not found in the documents read, never what did not happen
const TRAIL = { id: "where-the-trail-ends", h: "Four projects, and where each public trail ends",
  lede: "Approved, signed, invested, built and used are five different facts. Here is how far the documents we read go.",
  cols: ["Project", "What the document says about heat", "An amount for heat?", "How far the record goes", "What we did not find"],
  rows: [
    { id: "adb-59391", rests: [["ihr-ta", ["Technical Assistance Special Fund", "Bangladesh, Thailand, and Timor-Leste"]], ["ihr-ta", ["November 2027"]]], src: "ihr-ta", name: "ADB technical assistance 59391-001 (Bangladesh, Thailand, Timor-Leste)", says: "Heat is the whole subject: studies, tools and training", amount: "US$1 million, all of it", record: "Approved, running to November 2027; its targets are not results yet", gap: "Spending so far; a school, street or home it has changed" },
    { id: "adb-57051", rests: [["ihr-57051", ["Resilience to Heat Stress in Asia and the Pacific", "Cambodia and Pakistan"]], ["ihr-57051", ["At least 200 women"]]], src: "ihr-57051", name: "ADB technical assistance 57051-001 (first Cambodia and Pakistan)", says: "Women and heat stress; at least 200 women to take part in demonstrations", amount: "US$1 million, a separate project, never added to the one above", record: "Approved in 2023, with targets for 2026 and 2027", gap: "Who could change a design, beyond who took part" },
    { id: "wb-nahp", rests: [["p63-wb-nahp-pad", ["more frequent heatwaves", "direct climate adaptation co-benefits"]], ["p63-wb-nahp-icr", ["US$400.6 million", "ventilation contributed to a healthier living environment"]]], src: "p63-wb-nahp-icr", name: "World Bank National Affordable Housing Program, P154948 (Indonesia)", says: "Heatwaves among the hazards to screen for; better ventilation at the end", amount: "None published: described, not priced", record: "Completed, with US$400.6 million used across the whole program", gap: "The cost of the ventilation, and indoor temperatures before and after" },
    { id: "ifc-44700", rests: [["p63-ifc-44700", ["Approved : Aug 6, 2021", "Invested : May 26, 2022", "90,000 refrigeration tons", "proposed to be set up in Singapore"]]], src: "p63-ifc-44700", name: "IFC investment 44700, district cooling (registered in Singapore, first market India)", says: "Rising urban heat is one reason given for the demand", amount: "US$25 million of equity in a cooling company; not a sum for heat protection", record: "Approved August 2021, signed December 2021, invested May 2022. About 90,000 refrigeration tons is the plan", gap: "Capacity built so far, and who gets the cooling" }],
  note: "Sector totals, such as the size of a cooling market, are left out: an estimate of what could be invested is not a budget anyone can trace." };

// what studies of warnings and heat plans found, in alphabetical order of place: results that differ stand side by side
const EVALS = {
  id: "do-warnings-save-lives", h: "Do heat warnings and plans save lives? Nine studies, side by side",
  lede: "Some found fewer deaths, some found none avoided, and some found change only in illness. They measured different things in different places, so they are neither added up nor averaged.",
  cols: ["Where", "What was compared", "What it found", "What stays open"],
  rows: [
    { ev: "p6cAdelaide", where: "Adelaide, Australia", how: "One heatwave before the warning system, one after", found: "Fewer ambulance call-outs and emergency visits for heat, heart and kidney problems. Deaths not reduced.", open: "Two events; the heat itself differed" },
    { ev: "p6cAhd", where: "Ahmedabad, India", how: "The summers of 2014 and 2015 with a plan, against 2007 to 2010 before it", found: "An estimated 1,190 fewer deaths a year, with a range of 162 to 2,218", open: "Other reasons could not be ruled out" },
    { ev: "p6cEurope", where: "Europe, 102 places in 14 countries", how: "Years with a plan, against a modelled world without", found: "25.2% fewer excess deaths from extreme heat", open: "Which part of a plan did it" },
    { ev: "p6cGermany", where: "Germany, 15 cities", how: "Alert days against similar days", found: "No overall effect on deaths; a small one once city differences were allowed for", open: "Why cities differ so much" },
    { ev: "p6cKarachi", where: "Karachi, Pakistan", how: "Randomised: neighbourhoods with and without visits by community health workers", found: "38% lower odds of a hospital visit; no significant difference in deaths", open: "One summer; a study this size may miss a change in deaths" },
    { ev: "p6cMontreal", where: "Montreal, Canada", how: "Days above and below the trigger, before and after the plan", found: "An estimated 2.52 fewer deaths on a hot day, with a range that includes no change", open: "Whether the overall effect is real" },
    { ev: "p6cSanDiego", where: "San Diego County, United States", how: "Days with an alert against days without, allowing for the temperature", found: "Slightly more emergency visits by adults on advisory days; more among people of 65 and over on warning days. Deaths not studied.", open: "Whether the alert brought people in, or the heat the model could not fully allow for" },
    { ev: "p6cKorea", where: "South Korea, seven cities", how: "Alert days against similar days", found: "No evidence of fewer deaths overall; lower risk in some groups", open: "How an alert reached those groups" },
    { ev: "p6cUs", where: "United States, 2,817 counties", how: "Alert days against similar days", found: "No link with fewer deaths; more hospital stays for heat stroke", open: "Whether more people were ill, or more sought care" }],
  note: "Seven of the nine come from high-income countries. A warning is only the start of the chain above, and none of these studies says whether the shade was up or the clinic was open.",
  after: ["p6cReview"] };

const LABELS = { example: "An invented example", evidence: "What the documents say", done: "Work it out", clear: "Clear and use my own", reset: "Back to the example", print: "Print", add: "Add a row", sheet: "Open a blank sheet to print", go: "More on this:" };
module.exports = { CHECKS, MEASURES, TRAIL, EVALS, LABELS, PRIVACY };
