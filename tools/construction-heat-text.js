// Heat on construction sites (/construction-heat/): every word the page, its worksheet and llms-full.txt share.
// A setting guide built by tools/setting-playbook.js, with the same record shape as Heat inside factories and Heat in
// markets, so the shared page script (factory-heat/factory.js) runs the plan, finder, comparison and shortlist.
// Figures and findings name claims in research/2026-12/construction-heat/claims.json; tools/build-construction-heat.js
// shows a passage only when research/2026-12/construction-heat/confirmed.json holds every claim it names. No company,
// contractor, site or person is named; nothing ranks a country, city or employer.
"use strict";

const SLUG = "construction-heat";
const TITLE = "Heat on construction sites";
const SUB = "Where heat comes from on a building site, from the open slab to the labour camp at night, who it reaches, and what helps workers drink, rest and keep their pay, with the evidence for each measure and its limits.";
const DESC = "Heat on construction sites in South and Southeast Asia: an illustrative site plan from slab to labour camp, the seven things that set a construction worker's heat load, health and equity for migrant, women and contract workers, an intervention library with comparison and shortlist, worked examples, evidence gaps and a printable site walk worksheet.";

// the evidence scale on this page: kinds of evidence, never strength scores
const EV = {
  rule: "A rule or official guidance",
  review: "Review of studies",
  study: "Study of the harm, not of this measure",
  field: "Field report from sites",
  proposal: "Proposal requiring validation"
};
const EV_NOTE = {
  rule: "What a government requires or recommends for outdoor work. It shows what is asked of employers in one place, not whether the measure works or is followed.",
  review: "A review that pulls together studies of construction workers. It shows what has been studied and how often, mostly outside South and Southeast Asia.",
  study: "A study that measured or asked about the problem this measure addresses. It shows why the measure matters, not that the measure works.",
  field: "An account of what was done on sites, by the people who did it or reported on it. None here is an independent evaluation.",
  proposal: "Common Shade's reading of what could help, built from the problems documented on this page. Nobody has yet tested it on a site in the sources checked."
};

const OPEN = {
  q: "Why the same site hits six people differently between dawn and the next night",
  a: "A building site holds many trades at once. A steel fixer on an open slab, a woman carrying cement on her head, a welder in a fixed booth, a new arrival from another state, a supervisor in a site office and a family in a tin-roofed camp all meet the same heat, at different hours, with different room to stop.",
  label: "An illustrative site day",
  stops: [
    { place: "06:00 The slab and the steel", text: "Work starts early on the open roof slab. By mid-morning the concrete and steel are hot to the hand, and a pour, once started, does not wait for the shade." },
    { place: "11:00 Carrying and mixing in the yard", text: "Cement, sand and bricks move by hand and on heads. The pace is set by the mixer and the floor above, not by the person carrying." },
    { place: "14:00 Water, toilets and the hottest hours", text: "The tank is far or warm, the toilet is shared or missing, and some workers drink less so as not to need it. Stopping can mean losing the day's count." },
    { place: "22:00 The camp at night", text: "Sheet-metal huts give back the day's heat. People who could not cool down by day may not cool down by night, and the next shift starts at six." }
  ],
  close: "The same heat lands differently because of the trade, the pace, the contract, and whether the night brings any relief."
};

const ENTRIES = [
  { href: "#understand", t: "Understand site heat", d: "Seven things set a construction worker's heat load" },
  { href: "#explore", t: "Explore a site", d: "Six zones, from the slab to the camp at night" },
  { href: "#library", t: "Compare interventions", d: "Measures with their evidence, costs and conditions" },
  { href: "#worksheet", t: "Walk the site together", d: "A one-page worksheet to print" }
];

// zones of an illustrative mid-rise building site
const ZONES = [
  { id: "slab", area: "slab", short: "Roof slab and steel", t: "Open roof slab, steel fixing and concrete pours",
    sources: ["Overhead sun with no cover", "Heat given back by concrete, steel and shuttering", "Pours that cannot stop once started"],
    intensity: "Heavy work for steel fixers, shuttering carpenters and the pour crew, often for hours in full sun.",
    who: "Steel fixers, shuttering carpenters and concrete crews, mostly men, many on daily or piece rates through contractors.",
    ask: ["When in the day are pours scheduled, and who decides?", "Is there any shade on the slab, even for short breaks?", "How far is water from the top floor?"],
    measure: ["WBGT or globe temperature on the slab at 13:00", "Minutes from the slab to water and shade", "Pour start and end times through the hot season"],
    fixes: ["shift-hours", "rest-breaks", "water-at-height", "shade-at-height"], depends: "How the pour schedule is set between the main contractor and subcontractors, and whether a delay costs the workers or the contract." },
  { id: "facade", area: "facade", short: "Scaffolds and facade", t: "Scaffolds, facade and work at height",
    sources: ["Sun on the facade and on scaffold boards", "Harnesses and helmets that hold heat", "Long climbs down for water or a toilet"],
    intensity: "Moderate to heavy work, with every break costing a climb.",
    who: "Masons, plasterers, painters and scaffolders, often the newest arrivals on the crew.",
    ask: ["How long is the climb to water or a toilet?", "Can people rest on the scaffold in shade?", "Who checks on someone working alone at height?"],
    measure: ["Time to reach water and toilets from the highest working level", "Breaks taken per hour on hot days", "Reports of dizziness at height"],
    fixes: ["water-at-height", "buddy-checks", "rest-breaks", "acclimatise"], depends: "Whether the scaffold design allows rest points, and whether dizziness at height is treated as a fall risk as well as a heat risk." },
  { id: "yard", area: "yard", short: "Yard, mixing and carrying", t: "Material yard, mixing and head-loading",
    sources: ["Open ground with little shade", "Heavy carrying, often on the head", "Mixer and generator heat and dust"],
    intensity: "Heavy work at a pace set by the mixer and the floors above.",
    who: "Helpers and carriers, including many women, often paid less than the trades they serve.",
    ask: ["How heavy are loads, and how many trips an hour?", "Can carriers stop without holding up the crew?", "Where do women rest, drink and use a toilet?"],
    measure: ["Loads and trips per hour through the day", "Shade and water within reach of the yard", "Who is paid by the day and who by the task"],
    fixes: ["mechanise-lifting", "rest-breaks", "toilets-site", "shift-hours"], depends: "Whether lifting aids are affordable on smaller sites, and whether the pace of carrying is set with the people who carry." },
  { id: "welding", area: "welding", short: "Welding and cutting", t: "Welding, cutting and fixed workstations",
    sources: ["Heat from the arc and the metal", "Protective clothing, gloves and masks", "Workstations fixed to equipment, sometimes in full sun"],
    intensity: "Moderate work in heavy protective clothing, often without the option to move.",
    who: "Welders and cutters, some on site and some in workshops beside it.",
    ask: ["Can the workstation be moved into shade, or shaded where it is?", "How hot is it inside the protective gear?", "How long between breaks?"],
    measure: ["Temperature at the workstation in the afternoon", "Breaks taken per shift", "Reports of heat symptoms among welders"],
    fixes: ["shade-workstation", "rest-breaks", "cooling-gear"], depends: "What safety rules require of the gear, and whether shade can be put up without new fire or electrical risks." },
  { id: "camp", area: "camp", short: "Labour camp at night", t: "The labour camp and hot nights",
    sources: ["Sheet-metal or tin roofs that hold the day's heat", "Crowded rooms with little air", "Power cuts that stop fans"],
    intensity: "No work, but little recovery if rooms stay hot through the night.",
    who: "Migrant workers and families, sometimes with children and older relatives, living on or near the site for the length of the job.",
    ask: ["How hot are rooms at midnight?", "Is there water, power for fans and a place to wash at night?", "Where are children during the day?"],
    measure: ["Room temperature at midnight and at 05:00", "Hours of power on hot nights", "How workers say they slept"],
    fixes: ["camp-cooling", "creche-site", "welfare-registration"], depends: "Who owns the camp and pays for upgrades, and whether improvements are written into the contract or left to goodwill." },
  { id: "welfare", area: "welfare", short: "Water, toilets and rest", t: "Water, toilets, first aid and rest",
    sources: ["Water tanks in the sun", "Toilets shared, far or missing", "No cool place to sit"],
    intensity: "Where recovery happens, or does not.",
    who: "Everyone on site, and women most of all where toilets are few or unsafe.",
    ask: ["Is the drinking water cool and close?", "Are there separate, lockable, lit toilets for women?", "Does anyone on site know what to do if someone collapses?"],
    measure: ["Water temperature at the tap in the afternoon", "Toilets per worker, and for women", "Whether a first-aid plan for heat illness exists and has been practised"],
    fixes: ["water-at-height", "toilets-site", "shaded-rest", "first-aid-heat"], depends: "Whether welfare facilities are costed in the contract or left to the subcontractor with the smallest margin." }
];

const UNDERSTAND = {
  intro: "A construction worker's heat load is not one number. It builds from the air, the sun, the hot surfaces around them, the work their body does, what they wear, how long they go without recovering, and whether the night lets them cool down.",
  factors: [
    { id: "air", t: "Air temperature and humidity", d: "The shade temperature a forecast gives, and how much moisture is in the air. Humid air slows the sweat that cools the body.", ask: "How hot and humid is it in the shade on site?" },
    { id: "radiant", t: "Sun and hot surfaces", d: "Direct sun, and heat given back by concrete, steel and shuttering, can add more to the body than the air does. Measures of heat stress such as WBGT take this into account, and productivity losses grow as WBGT rises. A meta-analysis found productivity loss common among construction workers exposed to heat, and higher where WBGT passed 28 °C.", ask: "What surfaces feel hot to the hand by noon?", claims: ["c-ch-meta"] },
    { id: "effort", t: "Heavy work", d: "Steel fixing, shuttering, plastering and carrying are heavy work, so the body makes much of its own heat. In a study in Gujarat, joiners, plasterers, iron cutters and iron benders were classed as heavy work under the ACGIH scheme.", ask: "Which tasks are the heaviest, and at what hour are they done?", claims: ["c-ch-heavy"] },
    { id: "gear", t: "Protective gear", d: "Helmets, harnesses, welding gloves and masks protect against other harms and hold heat in. Welding work is often tied to fixed places and equipment, which limits the ways to adapt.", ask: "What do people wear, and can any of it be swapped for cooler equivalents that protect as well?", claims: ["c-ch-bd-welding"] },
    { id: "hours", t: "Long hours and the pace of the job", d: "Shifts follow the project, not the weather. On sites in East Sumba, Indonesia, working hours generally ran from 08:00 to 16:00, through the hottest part of the day, and workers adjusted their pace and sought shade more often.", ask: "Who sets the hours and the pace, and can they move in the hot season?", claims: ["c-ch-sumba-hours"] },
    { id: "new", t: "Arriving new or returning", d: "Bodies adapt to heat over days. A worker who has just arrived from a cooler place, or is back from leave, has less tolerance. In East Sumba, local workers showed higher acclimatisation and heat tolerance than workers from elsewhere.", ask: "Who is in their first week on site?", claims: ["c-ch-sumba-local"] },
    { id: "night", t: "Hot nights", d: "Recovery happens at night. A hot camp room means starting the next shift already tired and short of water.", ask: "How hot are the rooms where workers sleep?" }
  ],
  numbers: "This page gives no safe temperature or safe working time. Heat stress depends on all seven factors together; measurement, workers' own reports and local health advice are the guides."
};

const HEALTH = {
  intro: "Heat harms the body the same way everywhere. Who it harms most on a site depends on contracts, migration, gender and who controls water, toilets, rest and pay.",
  split: [
    { t: "Physiology and site conditions", d: "Heat load, dehydration, strain on the heart and kidneys, heat exhaustion and heat stroke, and the sun, surfaces, gear and hours that drive them." },
    { t: "Contracts, migration and care", d: "Piece rates and daily wages, layers of subcontracting, living far from home, toilets and childcare: the arrangements that decide whether people can drink, rest and stop." }
  ],
  dims: [
    { id: "symptoms", t: "Symptoms workers report", d: "Workers in a study in Gujarat reported dark urine, fainting and eye strain from working in the sun.", claims: ["c-ch-symptoms"] },
    { id: "water", t: "Drinking less to keep working", d: "Where water and toilets are hard to reach, workers drink less. A review of Nepali migrant workers abroad found that limited access to water and toilets led to deliberate fluid restriction, to keep up output and avoid losing wages.", claims: ["c-ch-fluid"] },
    { id: "toilets", t: "Toilets for women on site", d: "Many sites have few toilets, and fewer that women can use safely. A study of Indian women workers linked poor or missing toilets at work to genitourinary problems, alongside heat strain and dehydration.", claims: ["c-ch-toilets"] },
    { id: "income", t: "Losing pay or the job", d: "Daily wages and piece rates put a price on every break. The review of Nepali migrant workers reports that workers who collapsed from heat illness often faced termination without medical care or compensation.", claims: ["c-ch-termination"] },
    { id: "migrants", t: "Migrant workers and language", d: "Workers far from home may not read site notices, may not know where the nearest clinic is, and may not be registered for welfare where they work." },
    { id: "women", t: "Women carrying and caring", d: "Women on sites are often helpers and carriers, paid less than the trades they serve, and still responsible for children and cooking in the camp at night." },
    { id: "children", t: "Children on and near sites", d: "Where families live in camps, children spend hot days near the work, in the camp or with no one to watch them." },
    { id: "older", t: "Older workers and workers with health conditions", d: "Older workers and people with heart, kidney or other conditions tolerate heat less well, and may hide symptoms to keep their place on a crew." }
  ],
  agency: "Protection without lost pay or lost jobs. A rest rule that docks the day's wage, a midday stop that pushes work into longer hours, or a health check that sends people home without pay is not protection."
};

const FAMILIES = [
  { id: "A", slug: "time", t: "Work hours, rest and pace", d: "Move heavy work away from the hottest hours and make rest part of the working day." },
  { id: "B", slug: "water", t: "Water, toilets and shaded rest", d: "Cool water close to the work, toilets people can use, and shade to recover in." },
  { id: "C", slug: "people", t: "Acclimatisation, buddies and first aid", d: "Help new workers adapt, watch for each other, and act fast when someone falls ill." },
  { id: "D", slug: "site", t: "Shade, gear and lifting aids", d: "Change the workplace itself: shade at the workstation, cooler gear, less carrying." },
  { id: "E", slug: "living", t: "Camps, children and families", d: "Cooler nights, care for children, and families included in the plan." },
  { id: "F", slug: "rights", t: "Contracts, welfare boards and income", d: "Write heat into contracts, register workers for welfare, and protect pay." }
];

const R = (o) => o;
const RECORDS = [
  R({ id: "shift-hours", fam: "A", t: "Heavy work moved to cooler hours in the hot season",
    addresses: "Pours, steel fixing and carrying in the hottest hours of the day.",
    how: "The work plan for the hot season moves the heaviest tasks to early morning and late afternoon, with lighter or indoor work at midday, agreed before the season starts.",
    where: "Open sites in the hot months, especially slab and yard work.",
    works: ["Agreed between the main contractor, subcontractors and workers before the heat", "Total hours stay the same or fall, so the day does not simply get longer", "Lighting and transport work for early and late shifts"],
    caution: ["Early starts can cut sleep if camps are hot at night", "Late work in poor light adds other risks", "A midday stop without pay protection shifts the cost to workers"],
    upfront: "None.", recurrent: "Planning time and possibly lighting for early or late work.",
    owners: "Main contractor and subcontractors, with the client's agreement on the programme.",
    voice: "Workers say which hours are hardest and whether the new hours work with travel and the camp.",
    equity: "Helps those doing the heaviest work in the sun, if pay does not fall.",
    ev: [{ type: "study", claims: ["c-ch-bd-adapt"] }],
    gap: "Workers report planning work during cooler hours; no evaluation of a site-wide schedule change on health or pay was found in the sources checked.",
    measure: "Share of heavy work done before 11:00 and after 15:00; total hours per day; reported heat symptoms.",
    pair: ["rest-breaks", "camp-cooling"] }),
  R({ id: "rest-breaks", fam: "A", t: "Paid rest breaks that grow with the heat",
    addresses: "Working without recovery through the hottest hours.",
    how: "Rest breaks, in shade, that lengthen as measured heat rises, counted as paid working time.",
    where: "All outdoor work, with the longest breaks for the heaviest tasks.",
    works: ["Breaks are paid and do not cut the day's count", "Shade and water are where the breaks are taken", "Someone measures the heat and calls the breaks"],
    caution: ["Breaks without shade or water give little recovery", "Unpaid breaks are skipped"],
    upfront: "None.", recurrent: "Paid time; a heat measure on site.",
    owners: "Employers and contractors; labour authorities where rules require it.",
    voice: "Workers agree how breaks are called and taken across crews.",
    equity: "Matters most for daily and piece-rate workers, who lose most if breaks are unpaid.",
    ev: [{ type: "rule", claims: ["c-ch-sg-rest"] }, { type: "review", claims: ["c-ch-controls"] }, { type: "study", claims: ["c-ch-adra-wage"] }],
    gap: "Rules set rest breaks; how fully they are taken on sites, and their effect on illness, is little measured in the sources checked.",
    measure: "Breaks taken per hour on hot days; whether pay changed; reported symptoms.",
    pair: ["shaded-rest", "water-at-height"] }),
  R({ id: "water-at-height", fam: "B", t: "Cool drinking water close to every working level",
    addresses: "Long walks or climbs for water, and warm tanks in the sun.",
    how: "Shaded, refilled containers of cool water on each working level and in the yard, with cups or bottles for everyone.",
    where: "Every site, especially high-rise work and large yards.",
    works: ["Someone is paid to refill and clean", "Water is cool, not left in the sun", "Toilets are close enough that people do not drink less to avoid them"],
    caution: ["Water without toilets can lead people to drink less", "Shared cups can spread illness"],
    upfront: "Containers and shade for them.", recurrent: "Refilling, cleaning and ice where needed.",
    owners: "Main contractor or subcontractor; the client can require it in the contract.",
    voice: "Workers say where water is needed and whether it stays cool.",
    equity: "Reaches everyone if it is free and close, including helpers and carriers.",
    ev: [{ type: "rule", claims: ["c-ch-sg-2026"] }, { type: "study", claims: ["c-ch-fluid"] }, { type: "study", claims: ["c-ch-adra-toilets"] }],
    gap: "Water is required in rules and its absence is documented; its effect on illness on Asian sites was not found in the sources checked.",
    measure: "Minutes from each level to water; water temperature in the afternoon; how much workers drink.",
    pair: ["toilets-site", "rest-breaks"] }),
  R({ id: "toilets-site", fam: "B", t: "Clean, safe toilets for women and men, close to the work",
    addresses: "Drinking less to avoid distant, shared or unsafe toilets.",
    how: "Enough toilets for the workforce, separate and lockable for women, lit, cleaned daily and with water, near the main work areas.",
    where: "Every site and camp.",
    works: ["Cleaning is paid and checked", "Women say where toilets are safe to reach", "Menstrual hygiene needs are provided for"],
    caution: ["Toilets that are dirty or unsafe go unused", "Cleaning can fall unpaid to women workers"],
    upfront: "Portable or built toilets; local costing needed.", recurrent: "Cleaning, water and emptying.",
    owners: "Main contractor; the client and labour authorities can require it.",
    voice: "Women workers choose where toilets go and say whether they are safe.",
    equity: "Matters most for women, who drink less when toilets are poor.",
    ev: [{ type: "study", claims: ["c-ch-toilets"] }],
    gap: "The harm of poor toilets is documented; no evaluation of toilet upgrades on Asian sites was found in the sources checked.",
    measure: "Toilets per worker and for women; cleaning records; whether women say they drink less.",
    pair: ["water-at-height", "creche-site"] }),
  R({ id: "shaded-rest", fam: "B", t: "Shaded, ventilated rest areas",
    addresses: "Breaks taken in the sun, or no place to sit.",
    how: "A covered, ventilated rest area near the work, with seating and water, cooler than the site around it.",
    where: "Every site; on large sites, more than one.",
    works: ["Close enough to use in a short break", "Ventilated or cooled, not a hot box", "Open to every crew and subcontractor"],
    caution: ["A sheet-metal shelter in the sun can be hotter than the shade of a wall", "Rest areas far from the work go unused"],
    upfront: "A shelter; from shade cloth to a cooled cabin.", recurrent: "Upkeep; power if cooled.",
    owners: "Main contractor.",
    voice: "Workers say where rest areas are used and what makes them usable.",
    equity: "Reaches all crews if it is open to subcontractors' workers too.",
    ev: [{ type: "study", claims: ["c-ch-cope"] }, { type: "study", claims: ["c-ch-adra-chowk"] }],
    gap: "Workers report resting in the shade to cope; no evaluation of rest areas on sites was found in the sources checked.",
    measure: "Temperature in the rest area against the site; how many use it on hot days.",
    pair: ["rest-breaks", "water-at-height"] }),
  R({ id: "acclimatise", fam: "C", t: "A gradual first week for new and returning workers",
    addresses: "Full heat exposure on day one for people whose bodies have not adapted.",
    how: "New workers, and those back from leave, build up their time in the heat over about a week, with lighter tasks or shorter hours first.",
    where: "Every site with new arrivals, especially in the hot season.",
    works: ["New workers keep full pay in their first week", "Crews know who is new", "Supervisors plan tasks around it"],
    caution: ["Without pay protection, new workers push through", "Hard to arrange where labour turns over fast"],
    upfront: "None.", recurrent: "Planning time; possibly lower output in the first week.",
    owners: "Employers and supervisors.",
    voice: "Workers say how the first week felt and what helped.",
    equity: "Matters most for migrant workers arriving from cooler places.",
    ev: [{ type: "rule", claims: ["c-ch-sg-acclim"] }, { type: "study", claims: ["c-ch-sumba-local"] }],
    gap: "Acclimatisation is in guidance and differences between local and non-local workers are documented; its practice on Asian sites is little studied in the sources checked.",
    measure: "Share of new workers on a graded first week; heat symptoms in the first weeks.",
    pair: ["buddy-checks", "first-aid-heat"] }),
  R({ id: "buddy-checks", fam: "C", t: "Buddy checks and heat warnings in workers' own languages",
    addresses: "Symptoms missed, especially when people work alone or do not read site notices.",
    how: "Workers are paired to watch each other, and heat warnings and signs of illness are explained in the languages spoken on site, at the start of the shift.",
    where: "Every site, especially work at height and with many migrant workers.",
    works: ["Warnings come with a change in the work, not only words", "Explained in the languages spoken on site", "Pairs stay together through the shift"],
    caution: ["A warning that changes nothing about the work teaches people to ignore it"],
    upfront: "None.", recurrent: "A few minutes at the start of each shift.",
    owners: "Supervisors and safety officers; unions and workers' groups where present.",
    voice: "Workers help write the warnings and choose how they are given.",
    equity: "Reaches migrant workers if given in their languages.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Share of workers who can name the signs of heat illness; buddy pairs in place.",
    pair: ["first-aid-heat", "acclimatise"] }),
  R({ id: "first-aid-heat", fam: "C", t: "A heat illness plan: cooling, first aid and a way to hospital",
    addresses: "Delays when someone collapses, and workers sent home without care.",
    how: "Cold water, ice or water spray kept ready, people trained to start cooling at once, and transport to care agreed in advance.",
    where: "Every site.",
    works: ["Equipment is on site and checked", "Someone on each shift is trained", "Care and wages are protected for those who fall ill"],
    caution: ["Without wage protection, illness is hidden"],
    upfront: "Ice boxes, water spray, first-aid supplies.", recurrent: "Ice, refills and training.",
    owners: "Main contractor and safety officers.",
    voice: "Workers know the plan and who to call.",
    equity: "Protects those who most often hide symptoms, if they will not lose pay or the job.",
    ev: [{ type: "study", claims: ["c-ch-termination"] }],
    gap: "How often sites are ready to start cooling at once, and what happens to workers who fall ill, is little documented in the sources checked.",
    measure: "Equipment checked each week; trained people per shift; what happened after each case.",
    pair: ["buddy-checks", "welfare-registration"] }),
  R({ id: "shade-at-height", fam: "D", t: "Temporary shade on slabs and scaffolds",
    addresses: "No shade at all where the heaviest work happens.",
    how: "Shade cloth or covers over rest points and fixed tasks on the slab and scaffold, moved as the building rises.",
    where: "High-rise and slab work.",
    works: ["Anchored against wind", "Moved as work moves", "Does not block cranes or create fall risks"],
    caution: ["Loose shade in wind is a hazard at height"],
    upfront: "Shade cloth and fixings.", recurrent: "Moving and replacing as work progresses.",
    owners: "Main contractor.",
    voice: "Workers say where shade helps most.",
    equity: "Helps the trades with no other shade.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Shaded rest points per working level; globe temperature in and out of shade.",
    pair: ["rest-breaks", "water-at-height"] }),
  R({ id: "shade-workstation", fam: "D", t: "Shade and air movement at fixed workstations",
    addresses: "Welders and cutters working in full sun in heavy gear.",
    how: "Covers and fans at fixed welding and cutting stations, set up so they add no fire or electrical risk.",
    where: "Welding, cutting and rebar bending areas.",
    works: ["Fire-safe materials", "Power for fans is safe and reliable"],
    caution: ["Fans in very hot, dry air can add heat rather than remove it"],
    upfront: "Covers and fans.", recurrent: "Power and upkeep.",
    owners: "Main contractor or the welding subcontractor.",
    voice: "Welders say what makes the station bearable.",
    equity: "Helps workers who cannot move away from their station.",
    ev: [{ type: "study", claims: ["c-ch-bd-welding"] }],
    gap: "Welders' limited ways to adapt are documented; no evaluation of shading their stations was found in the sources checked.",
    measure: "Temperature at the station; breaks taken; symptoms reported.",
    pair: ["rest-breaks", "cooling-gear"] }),
  R({ id: "cooling-gear", fam: "D", t: "Cooling vests and lighter gear",
    addresses: "Heat held in by protective clothing.",
    how: "Cooling vests worn during breaks or work, and lighter, breathable versions of required gear where they protect as well.",
    where: "Heavy work and work in protective clothing.",
    works: ["Fits the job and does not get in the way", "Supplied free", "Cooling packs can be recharged on site"],
    caution: ["Most trials are from outside South and Southeast Asia", "A vest is no substitute for rest, shade and water"],
    upfront: "Vests and spare packs; local costing needed.", recurrent: "Replacement and recharging.",
    owners: "Employers.",
    voice: "Workers try options and say what they will actually wear.",
    equity: "Can help those who cannot stop, if not used to justify longer hours.",
    ev: [{ type: "review", claims: ["c-ch-controls"] }],
    gap: "Reviews find cooling vests among the most studied controls; trials on South and Southeast Asian sites are few in the sources checked.",
    measure: "Vests in use; worker reports; core or skin temperature where measured.",
    pair: ["rest-breaks", "shade-workstation"] }),
  R({ id: "mechanise-lifting", fam: "D", t: "Lifting aids to cut carrying",
    addresses: "Head-loading and carrying in the sun.",
    how: "Hoists, barrows and conveyors that move cement, bricks and sand up and across the site.",
    where: "Sites where materials move by hand and on heads.",
    works: ["Workers who carried are kept on, not let go", "Equipment is maintained"],
    caution: ["Mechanisation can remove jobs held by women carriers"],
    upfront: "Equipment; local costing needed.", recurrent: "Fuel, power and repairs.",
    owners: "Main contractor.",
    voice: "Carriers say which loads are hardest and how jobs are kept.",
    equity: "Cuts the heaviest work, often done by women, if their jobs are protected.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Loads carried by hand per day; carriers' jobs kept; reported strain.",
    pair: ["rest-breaks", "shift-hours"] }),
  R({ id: "camp-cooling", fam: "E", t: "Cooler labour camps for recovery at night",
    addresses: "Hot rooms that stop recovery overnight.",
    how: "Insulated or shaded roofs, cross ventilation, working fans with reliable power, and water and washing at night.",
    where: "On-site and nearby camps, especially with sheet-metal roofs.",
    works: ["Written into the contract, not left to goodwill", "Power is reliable at night", "Families are counted, not only workers"],
    caution: ["Improvements can be lost when the camp moves to the next site"],
    upfront: "Roof insulation or shade, fans; local costing needed.", recurrent: "Power and upkeep.",
    owners: "Main contractor or labour contractor; the client can require it.",
    voice: "Workers and families say how the camp feels at night.",
    equity: "Helps migrant workers and their families, who have no other place to cool down.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Room temperature at midnight and 05:00; hours of power; reported sleep.",
    pair: ["shift-hours", "creche-site"] }),
  R({ id: "creche-site", fam: "E", t: "A shaded crèche for workers' children",
    addresses: "Children spending hot days near the work or alone in the camp.",
    how: "A cool, supervised space for children of workers on site, with water, food and rest.",
    where: "Sites and camps where families live.",
    works: ["Staff are paid", "Close enough for parents to reach", "Run with organisations that know childcare"],
    caution: ["Unpaid care falls back on women workers"],
    upfront: "A shaded room and supplies.", recurrent: "Staff, food and water.",
    owners: "Main contractor, welfare boards, and childcare organisations.",
    voice: "Parents say what the crèche needs to be usable.",
    equity: "Matters most for women workers and children.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Children in the crèche on hot days; temperature in the room; parents' reports.",
    pair: ["camp-cooling", "toilets-site"] }),
  R({ id: "welfare-registration", fam: "F", t: "Registration with construction welfare boards",
    addresses: "Workers missing out on welfare and support they could claim.",
    how: "Workers registered with the construction welfare board where they work, so they can reach the benefits it pays from the construction cess.",
    where: "India, where construction welfare boards exist; similar schemes elsewhere.",
    works: ["Registration is possible where workers are, in their languages", "Migrants can register away from home", "Benefits are paid and reach people"],
    caution: ["Collected funds are not the same as benefits paid"],
    upfront: "None.", recurrent: "Registration drives and staff time.",
    owners: "State welfare boards, labour departments, unions and workers' groups.",
    voice: "Workers' groups help register people and track whether benefits arrive.",
    equity: "Can reach migrant and women workers, if registration follows them.",
    ev: [{ type: "field", claims: ["c-ch-cess"] }, { type: "study", claims: ["c-ch-adra-cards"] }],
    gap: "Reporting shows cess funds unused; whether boards fund heat protection was not found in the sources checked.",
    measure: "Workers registered; benefits paid in hot months.",
    pair: ["heat-contract", "first-aid-heat"] }),
  R({ id: "heat-contract", fam: "F", t: "Heat protection written into contracts and tenders",
    addresses: "Protection left to the subcontractor with the smallest margin.",
    how: "Clients and main contractors write water, rest, shade, toilets, camp standards and pay protection on hot days into tenders and subcontracts, with time allowed in the programme.",
    where: "Public works and large private projects.",
    works: ["Costed in the tender, not cut later", "Checked on site", "Delay from heat is not charged to workers"],
    caution: ["Clauses that are not checked change little"],
    upfront: "None.", recurrent: "Checking on site.",
    owners: "Clients, public works departments and main contractors.",
    voice: "Workers' groups take part in checking.",
    equity: "Reaches workers deep in the subcontracting chain, if it is checked.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Tenders with heat clauses; sites checked; days of heat delay paid.",
    pair: ["welfare-registration", "shift-hours"] })
];

// cycles each record touches, by id on /loops/
const CYCLES = { "shift-hours": ["poverty", "sleep"], "rest-breaks": ["poverty"], "water-at-height": ["clinic"], "toilets-site": ["clinic"], "shaded-rest": ["poverty"], "acclimatise": ["clinic"], "buddy-checks": ["invisible"], "first-aid-heat": ["invisible", "clinic", "debt"], "cooling-gear": ["poverty"], "camp-cooling": ["sleep", "energypoverty"], "creche-site": ["school"], "welfare-registration": ["protection", "debt"], "heat-contract": ["protection"] };

const CONDITIONS = [
  { id: "noshade", t: "No shade where the heaviest work is", why: "Sun and hot concrete and steel add the most heat to people doing heavy work.", fams: ["A", "D"], recs: ["shift-hours", "shade-at-height", "rest-breaks"], next: "Note which crews work in full sun at 13:00, and what the pour schedule allows." },
  { id: "water", t: "Water far, warm or missing", why: "People drink less when water is hard to reach.", fams: ["B"], recs: ["water-at-height", "toilets-site"], next: "Time the walk or climb to water from each working level, and check its temperature." },
  { id: "toilets", t: "Few or unsafe toilets, especially for women", why: "People drink less to avoid them.", fams: ["B"], recs: ["toilets-site", "water-at-height"], next: "Count toilets for women and men; ask women privately whether they are safe." },
  { id: "pay", t: "Breaks cost pay or the day's count", why: "Daily and piece-rate workers skip rest they cannot afford.", fams: ["A", "F"], recs: ["rest-breaks", "heat-contract", "welfare-registration"], next: "Ask how each crew is paid, and what happens to pay when work stops for heat." },
  { id: "new", t: "Many new arrivals in the hot season", why: "Bodies not yet adapted to heat are at higher risk.", fams: ["C"], recs: ["acclimatise", "buddy-checks"], next: "List who arrived in the last two weeks and where they came from." },
  { id: "camp", t: "Hot camp rooms at night", why: "Without recovery at night, the next day starts already strained.", fams: ["E"], recs: ["camp-cooling", "shift-hours"], next: "Measure room temperature at midnight; check power and fans." },
  { id: "children", t: "Children on or near the site", why: "Children sit in the heat, or a parent loses a day's work.", fams: ["E"], recs: ["creche-site", "camp-cooling"], next: "Ask parents where children are during the day and what a crèche would need." },
  { id: "collapse", t: "No plan if someone collapses", why: "Heat stroke needs cooling within minutes.", fams: ["C"], recs: ["first-aid-heat", "buddy-checks"], next: "Find the ice, water and transport plan, and who on each shift knows it." }
];

const FINDER = {
  intro: "Tick what you see. The finder lists measures that address those conditions, with the reason and what to find out next. It does not score a site or declare it safe: only measurement, workers' own reports and qualified assessment can do that.",
  none: "Tick at least one condition to see where to look."
};

const EXAMPLES = [
  { id: "ex-slab", t: "A mid-rise slab where pours run through midday", tag: "Illustrative example",
    problem: "Pours start at 09:00 and run past 15:00. Steel fixers work in full sun, and water is on the ground floor.",
    missing: "Who sets the pour times; whether ready-mix deliveries can come earlier; how far water is from the top floor.",
    measures: ["shift-hours", "water-at-height", "shade-at-height", "rest-breaks"],
    org: "The main contractor and the concrete supplier agree earlier pours in the hot season; water and shade go up with each floor; breaks are paid.",
    verify: "Pour times through the season; minutes to water; breaks taken; reported symptoms.", claims: [] },
  { id: "ex-women", t: "A housing site where women carriers drink little all day", tag: "Illustrative example",
    problem: "Women carry cement and bricks on their heads in the yard. The only toilet is shared and far, and several say they drink little until evening.",
    missing: "How many women work there; whether toilets can be added near the yard; what they are paid and whether breaks cost them.",
    measures: ["toilets-site", "water-at-height", "rest-breaks", "mechanise-lifting"],
    org: "The contractor adds separate toilets near the yard and pays for cleaning; women choose where they go; a hoist takes some loads, and carriers keep their jobs.",
    verify: "Toilets in use; how much women drink; loads carried by hand; jobs kept.", claims: ["c-ch-toilets"] },
  { id: "ex-camp", t: "A camp of migrant workers who cannot sleep in the heat", tag: "Illustrative example",
    problem: "Workers and families live in sheet-metal rooms beside the site. Rooms stay hot past midnight and power cuts stop the fans.",
    missing: "Room temperatures at night; who owns the camp; how many children live there.",
    measures: ["camp-cooling", "creche-site", "shift-hours"],
    org: "The client requires camp standards in the contract; the contractor shades roofs and secures power; a childcare organisation runs a crèche.",
    verify: "Room temperature at midnight; hours of power; children in the crèche; reported sleep.", claims: [] },
  { id: "ex-welfare", t: "A city public works project with heat written into the tender", tag: "Illustrative example",
    problem: "A city plans a large public building. Past projects left water, rest and camp standards to subcontractors.",
    missing: "Which welfare board covers the workers; how many will be migrants; what heat delays cost.",
    measures: ["heat-contract", "welfare-registration", "rest-breaks", "first-aid-heat"],
    org: "The tender costs water, rest, shade and a heat illness plan; workers are registered with the welfare board on arrival; heat delays are not charged to workers.",
    verify: "Clauses checked on site; workers registered; days of heat delay paid.", claims: ["c-ch-cess"] }
];

const GAPS_CONTEXT = { text: "Reviews of heat in construction bring together studies of productivity loss and of controls such as cooling vests, work-rest schedules and hydration. Evaluations on sites in South and Southeast Asia are few in the sources checked.", claims: ["c-ch-meta", "c-ch-controls"] };

const GAPS = [
  "Few evaluations of heat measures on construction sites in South and Southeast Asia; most trials are from elsewhere.",
  "Little measured evidence of core temperature or hydration during real work on Asian sites.",
  "Labour on sites turns over fast, which makes following workers over a season hard.",
  "Little is known about heat in labour camps at night, and its effect on the next day's work.",
  "Little is known about women carriers, older workers and workers with disabilities on sites in particular.",
  "Whether welfare boards and contract clauses protect workers in heat is not yet documented."
];

const WORKSHEET = {
  slug: "construction-heat/worksheet",
  title: "Walk the site together: a heat check for construction workers, contractors and inspectors",
  lede: "Walk the site in the hottest hours, around 12:00 to 15:00, with workers from each crew, including women and the newest arrivals, and someone from the main contractor. Note what people face, what stands in the way of a fix, and three steps to agree before the next hot spell.",
  checks: [
    { t: "Hours and pace", q: "Which heavy tasks run through midday? Who sets the pour times? Can heavy work move earlier or later?" },
    { t: "Water and shade", q: "Is cool water within reach of every level and the yard? Where can people rest in shade?" },
    { t: "Toilets", q: "Are there enough clean, lit, lockable toilets, separate for women, close to the work? Do people drink less to avoid them?" },
    { t: "Pay and breaks", q: "Are breaks paid? Does a heat stop cut the day's wage or count? Who is on piece rates?" },
    { t: "New workers and first aid", q: "Who arrived in the last two weeks? Is there ice, water and a plan if someone collapses?" },
    { t: "Camp and children", q: "How hot are rooms at night? Is there power, water and a safe place for children?" }
  ],
  protect: ["No lost pay: rest, heat stops and a graded first week do not cut wages", "No lost jobs: falling ill from heat, or mechanising carrying, does not cost anyone their place", "Ready before the heat: water, shade, toilets and the first-aid plan are in place before the season starts", "In every language: warnings and the plan are explained in the languages spoken on site"],
  steps: ["Action we want to try", "Who on site leads", "Who else needs to agree or help pay", "How we will check it worked"],
  note: "Adapted from Common Shade, Heat on construction sites. Free to copy, translate and print with your own organisation's name, under CC BY 4.0."
};

function claimsUsed() {
  const s = new Set(), add = a => (a || []).forEach(c => s.add(c));
  UNDERSTAND.factors.forEach(f => add(f.claims)); HEALTH.dims.forEach(d => { add(d.claims); if (d.alt) add(d.alt.claims); });
  RECORDS.forEach(r => r.ev.forEach(e => { add(e.claims); add(e.alt); })); EXAMPLES.forEach(e => add(e.claims)); add(GAPS_CONTEXT.claims);
  return [...s];
}

// llms-full.txt: the same words as plain text; ok is the set of confirmed claim ids
function md(SITE, ok) {
  const okc = id => !ok || ok.has(id), all = ids => (ids || []).every(okc);
  const evOf = r => { const ev = r.ev.map(e => ({ type: e.type, claims: all(e.claims) ? e.claims : (e.alt || []).filter(okc) })).filter(e => e.claims.length); return ev.length ? ev : [{ type: "proposal", claims: [] }]; };
  const dim = d => all(d.claims) ? d.d : d.alt && all(d.alt.claims) ? d.alt.d : null;
  const fac = f => all(f.claims) ? f.d : f.d.split(". ")[0] + ".";
  const L = [`## ${TITLE}`, `${SITE}/${SLUG}/`, SUB, "", `### ${OPEN.q}`, OPEN.a, `${OPEN.label}:`, ...OPEN.stops.map(s => `- ${s.place}: ${s.text}`), OPEN.close, "",
    "### Understand site heat", UNDERSTAND.intro, ...UNDERSTAND.factors.map(f => `- ${f.t}: ${fac(f)}`), UNDERSTAND.numbers, "",
    "### Explore a site (an illustrative building site, not a survey)",
    ...ZONES.map(z => `#### ${z.t}\n- Heat sources: ${z.sources.join("; ")}\n- Work and duration: ${z.intensity}\n- Who works here: ${z.who}\n- Ask: ${z.ask.join(" ")}\n- Measure: ${z.measure.join("; ")}\n- Measures to consider: ${z.fixes.map(id => RECORDS.find(r => r.id === id).t).join("; ")}\n- Depends on: ${z.depends}`), "",
    "### Health and equity", HEALTH.intro, ...HEALTH.split.map(s => `- ${s.t}: ${s.d}`), ...HEALTH.dims.filter(dim).map(d => `- ${d.t}: ${dim(d)}`), HEALTH.agency, "",
    "### Intervention library", `Evidence types: ${Object.values(EV).join("; ")}.`,
    ...FAMILIES.map(f => [`#### ${f.id}. ${f.t}`, f.d, ...RECORDS.filter(r => r.fam === f.id).map(r =>
      `- ${r.t} [rec-${r.id}]. Addresses: ${r.addresses} How: ${r.how} Where: ${r.where} Works if: ${r.works.join("; ")}. Take care: ${r.caution.join("; ") || "not assessed yet"}. Upfront: ${/^none\.?$/i.test(r.upfront) ? "no equipment to buy; time, pay and coordination, local costing needed." : r.upfront} Running: ${/^none\.?$/i.test(r.recurrent) ? "not assessed; local costing needed." : r.recurrent} Who runs it: ${r.owners} Equity and access: ${r.equity} Evidence: ${evOf(r).map(e => EV[e.type]).join("; ")}. ${r.gap} Measure before and after: ${r.measure}`)].join("\n")), "",
    "### Finder: what you observe, and where to look", FINDER.intro, ...CONDITIONS.map(c => `- ${c.t}: ${c.why} Look at: ${c.recs.map(id => RECORDS.find(r => r.id === id).t).join("; ")}. Find out next: ${c.next}`), "",
    "### Worked examples (illustrative)", ...EXAMPLES.map(e => `#### ${e.t}\n- Observed problem: ${e.problem}\n- Missing information: ${e.missing}\n- Candidate measures: ${e.measures.map(id => RECORDS.find(r => r.id === id).t).join("; ")}\n- Arrangements: ${e.org}\n- Verification plan: ${e.verify}`), "",
    "### What is not known", ...(all(GAPS_CONTEXT.claims) ? [GAPS_CONTEXT.text] : []), ...GAPS.map(g => `- ${g}`), "",
    `Worksheet to print: ${SITE}/${WORKSHEET.slug}/`, ""];
  return L.join("\n");
}

module.exports = { SLUG, TITLE, SUB, DESC, EV, EV_NOTE, OPEN, ENTRIES, ZONES, UNDERSTAND, HEALTH, FAMILIES, RECORDS, CYCLES, CONDITIONS, FINDER, EXAMPLES, GAPS_CONTEXT, GAPS, WORKSHEET, claimsUsed, md };
