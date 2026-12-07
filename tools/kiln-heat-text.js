// Heat at brick kilns (/kiln-heat/): every word the page, its worksheet and llms-full.txt share.
// A setting guide built by tools/setting-playbook.js, with the same record shape as the other guides, so the shared
// page script (factory-heat/factory.js) runs the plan, finder, comparison and shortlist. Findings name claims in
// research/2026-12/kiln-heat/claims.json; tools/build-kiln-heat.js shows a passage only when research/2026-12/kiln-heat/
// confirmed.json holds every claim it names. Kilns employ seasonal migrant families, children among them, often
// recruited with advance payments: the page describes these arrangements as the sources do, names no kiln, owner,
// contractor or person, and ranks no country, district or employer.
"use strict";

const SLUG = "kiln-heat";
const TITLE = "Heat at brick kilns";
const SUB = "Where heat comes from at a brick kiln, from the moulding ground to the firing top, who it reaches across a season of migrant family work, and what helps people drink, rest and keep their earnings, with the evidence for each measure and its limits.";
const DESC = "Heat at brick kilns in South and Southeast Asia: an illustrative kiln plan from moulding to firing and the workers' housing, the seven things that set a kiln worker's heat load, health and equity for migrant families, women and children, an intervention library with comparison and shortlist, worked examples, evidence gaps and a printable kiln walk worksheet.";

const EV = {
  trial: "Trial registered, results not yet published",
  study: "Study of the harm, not of this measure",
  survey: "Survey of workers and families",
  proposal: "Proposal requiring validation"
};
const EV_NOTE = {
  trial: "A trial registered to test this measure at kilns. It shows the measure is being tested, not that it works: no results are published yet in the sources checked.",
  study: "A study that measured or described the problem this measure addresses. It shows why the measure matters, not that the measure works.",
  survey: "A survey that counted workers, families or arrangements at kilns. It shows how common something is where it was asked, not what helps.",
  proposal: "Common Shade's reading of what could help, built from the problems documented on this page. Nobody has yet tested it at a kiln in the sources checked."
};

const OPEN = {
  q: "Why the same kiln hits six people differently across one season",
  a: "A brick kiln is a workplace and, for months, a home. A moulder squatting in the sun, a woman carrying bricks to the firing chamber, a man feeding the fire at night, a child turning bricks on the drying ground, an older relative minding the hut and a new family that arrived last week all meet the same heat, with different work, pay and room to stop.",
  label: "An illustrative kiln day",
  stops: [
    { place: "04:00 Moulding before sunrise", text: "Families start in the dark to mould as many bricks as they can before the sun is high. Pay is counted by the thousand bricks." },
    { place: "11:00 Turning and carrying", text: "Bricks dry in the open sun and are turned by hand. Carriers take loads to and from the kiln, close to its heat." },
    { place: "15:00 The firing top", text: "Firemen work on top of the burning kiln, feeding fuel through the fire holes, with heat from the sun above and the fire below." },
    { place: "21:00 The huts at night", text: "Families sleep in low huts of loose brick beside the kiln. Water is from a hand pump or a tank; toilets are few or none." }
  ],
  close: "The same heat lands differently because of the task, the piece rate, the advance a family took before the season, and whether anyone can afford to stop."
};

const ENTRIES = [
  { href: "#understand", t: "Understand kiln heat", d: "Seven things set a kiln worker's heat load" },
  { href: "#explore", t: "Explore a kiln", d: "Six zones, from moulding to firing and the huts" },
  { href: "#library", t: "Compare interventions", d: "Measures with their evidence, costs and conditions" },
  { href: "#worksheet", t: "Walk the kiln together", d: "A one-page worksheet to print" }
];

const ZONES = [
  { id: "moulding", area: "moulding", short: "Moulding ground", t: "The clay pit and moulding ground",
    sources: ["Open sun on the moulding ground", "Squatting and bending for hours", "Wet clay and mud underfoot"],
    intensity: "Heavy, repetitive work, often from before dawn into the heat of the day, paid by the number of bricks.",
    who: "Moulders, usually working as a family unit, with women and older children alongside.",
    ask: ["What time does moulding start and stop in the hottest weeks?", "Is there any shade near the moulding ground?", "How far is drinking water?"],
    measure: ["Globe temperature on the moulding ground at 11:00 and 14:00", "Bricks moulded per family per day across the season", "Minutes to drinking water"],
    fixes: ["cool-hours", "water-kiln", "shade-rest-kiln"], depends: "Whether the piece rate allows a family to stop in the hottest hours without losing the day's count." },
  { id: "drying", area: "drying", short: "Drying field", t: "The drying field",
    sources: ["Wide open ground with no shade", "Sun reflected from dry earth and bricks", "Turning and stacking by hand"],
    intensity: "Moderate work in full sun, often done by women and children.",
    who: "Family members of moulders, including women and children, who turn and stack drying bricks.",
    ask: ["Who turns the bricks, and at what time of day?", "Are children working on the drying field?", "Where do people rest?"],
    measure: ["Who works on the drying field and their ages", "Hours of work in full sun", "Shade within reach"],
    fixes: ["school-kiln", "shade-rest-kiln", "cool-hours"], depends: "Whether children have school or care nearby, and whether piece rates rely on family labour." },
  { id: "carrying", area: "carrying", short: "Carrying to the kiln", t: "Carrying and loading bricks",
    sources: ["Heavy loads on the head or in barrows", "Heat from the kiln when loading and unloading", "Open sun on the paths"],
    intensity: "Heavy work, close to the kiln's heat, at a pace set by the firing.",
    who: "Carriers and loaders, women among them in many places.",
    ask: ["How many bricks per load, and how many loads a day?", "How hot are bricks when they are unloaded?", "Can carriers stop between loads?"],
    measure: ["Loads per day; weight per load", "Temperature of bricks at unloading", "Breaks taken"],
    fixes: ["carry-aids", "water-kiln", "cool-hours"], depends: "Whether barrows or carts are provided and paths are fit for them." },
  { id: "firing", area: "firing", short: "The firing top", t: "Firing: on top of the burning kiln",
    sources: ["Heat rising from the fire below", "Open sun above", "Fumes and smoke"],
    intensity: "Hard work in shifts through day and night, standing on heat.",
    who: "Firemen, usually men, working in rotating shifts.",
    ask: ["How long is a shift on the top?", "What do people wear on their feet and head?", "Where do they rest between shifts?"],
    measure: ["Shift length on the firing top", "Surface and air temperature on top", "Breaks and rest place between shifts"],
    fixes: ["firing-shifts", "water-kiln", "first-aid-kiln"], depends: "Whether the kiln design allows shorter rotations, and what protective footwear is provided." },
  { id: "huts", area: "huts", short: "Workers' huts", t: "Workers' huts and the night",
    sources: ["Low huts of loose brick and plastic sheet", "Little air movement", "No power for fans in many places"],
    intensity: "No work, but little recovery if huts stay hot at night.",
    who: "Migrant families for the length of the season, with infants, children and older relatives.",
    ask: ["How hot are huts at midnight?", "Is there power, water and somewhere to wash?", "Where do infants spend the day?"],
    measure: ["Hut temperature at midnight and 04:00", "Water and toilets per family", "Children and older people living on site"],
    fixes: ["huts-cooler", "creche-kiln", "toilets-kiln"], depends: "Who builds and pays for housing, and whether improvements stay from one season to the next." },
  { id: "water", area: "water", short: "Water and toilets", t: "Water, toilets and first aid",
    sources: ["Hand pumps or tanks in the sun", "Few or no toilets", "Clinics far away"],
    intensity: "Where recovery happens, or does not.",
    who: "Everyone at the kiln, and women most of all where there are no toilets.",
    ask: ["Is the drinking water safe and cool?", "Where do women go to the toilet, and is it safe?", "How far is the nearest clinic, and how would someone get there?"],
    measure: ["Water points and toilets per family", "Distance and time to a clinic", "Whether a first-aid kit and plan exist"],
    fixes: ["water-kiln", "toilets-kiln", "first-aid-kiln", "health-camps"], depends: "Whether owners, local government or the labour department pays for water, toilets and health visits." }
];

const UNDERSTAND = {
  intro: "A kiln worker's heat load is not one number. It builds from the air, the sun, the fire, the work their body does, what they wear, how long they go without recovering, and whether the night lets them cool down.",
  factors: [
    { id: "air", t: "Air temperature and the season", d: "Kilns run through the dry season, which in much of South Asia ends in the hottest months of the year.", ask: "Which weeks of the season are the hottest?" },
    { id: "radiant", t: "Sun and the kiln's own heat", d: "Most kiln work is in the open sun, and some is beside or on top of a fire. Women carrying bricks to and from the kiln face sun and the extra heat given off by radiation and convection in and around it.", ask: "Who works closest to the fire?", claims: ["c-kh-radiant"] },
    { id: "effort", t: "Heavy, repetitive work", d: "Moulding, carrying and loading are heavy work done for hours. In West Bengal, workers slowed their pace and lengthened their work cycle in the heat.", ask: "Which tasks are the heaviest, and at what hour?", claims: ["c-kh-pace"] },
    { id: "clothes", t: "What people wear", d: "Clothes that cover the body hold heat in. At kilns near Chennai, a study measured the insulation of the clothes people work in, from 0.58 clo for a churidar to 0.96 clo for a sari with a protective shirt and a towel on the head, against 0.61 clo for men's shirt and trousers, and noted that clothing adds heat stress for women in particular.", ask: "Can work clothes be lighter without leaving anyone uncomfortable or exposed?", claims: ["c-kh-clothes"] },
    { id: "pay", t: "Pay by the piece", d: "Pay counted by the brick puts a price on every break. The same study describes families, young children among them, working in harsh, low-paying conditions, usually paid by the piece.", ask: "How is pay counted, and what does an hour off cost a family?", claims: ["c-kh-families"] },
    { id: "rest", t: "Little rest, little shade", d: "Where rest is taken depends on what shade there is. In three brickfields of West Bengal, women workers rested for 10 to 15 minutes in the shade of trees, and some worked until they were fully exhausted.", ask: "Where do people rest, and for how long?", claims: ["c-kh-rest"] },
    { id: "night", t: "Hot nights in the huts", d: "Recovery happens at night. A hot hut means starting the next pre-dawn shift already tired and short of water.", ask: "How hot are the huts where families sleep?" }
  ],
  numbers: "This page gives no safe temperature or safe working time. Heat stress depends on all seven factors together; measurement, workers' own reports and local health advice are the guides."
};

const HEALTH = {
  intro: "Heat harms the body the same way everywhere. Who it harms most at a kiln depends on migration, advances and pay, gender, age and who controls water, rest and care.",
  split: [
    { t: "Physiology and kiln conditions", d: "Heat load, dehydration, strain on the heart and kidneys, heat exhaustion and heat stroke, and the sun, fire, clothing and hours that drive them." },
    { t: "Migration, advances and family work", d: "Seasonal migration, advance payments, piece rates counted per family, children at the kiln and distance from home services: the arrangements that decide whether people can drink, rest and stop." }
  ],
  dims: [
    { id: "illness", t: "Heat illness is common", d: "A study of fire clay brick workers in Andhra Pradesh found heat-related illness common.", claims: ["c-kh-andhra"] },
    { id: "facilities", t: "Water and sanitation", d: "A study near Chennai describes a typical lack of basic facilities at kilns, such as clean drinking water and sanitation.", claims: ["c-kh-facilities"] },
    { id: "toilets", t: "Toilets for women", d: "A study of Indian women workers, brick workers among them, linked poor or missing toilets at work to genitourinary problems, alongside heat strain and dehydration.", claims: ["c-kh-toilets"] },
    { id: "care", t: "Women's second shift", d: "In West Bengal, men went back to rest while women workers managed their children and cooked.", claims: ["c-kh-care"] },
    { id: "children", t: "Children at kilns", d: "Families bring children for the season. A national survey of Nepal's brick kilns estimated 34,593 children aged five to 17 living at kilns.", claims: ["c-kh-nepal-children"] },
    { id: "advances", t: "Advances and the cost of stopping", d: "Workers are often recruited in their villages through a contractor, with a lump sum paid in advance that families use to repay debts and buy food. An advance to work off makes it harder to stop on a hot day.", claims: ["c-kh-advance"] },
    { id: "migrants", t: "Far from home services", d: "Seasonal migrants may be far from their own clinic, ration shop and school, and not registered for services where the kiln is." },
    { id: "older", t: "Older people, infants and people with health conditions", d: "Older relatives, infants and people with heart, kidney or other conditions tolerate heat less well, and spend the hottest hours in huts that may be hotter than the shade outside." }
  ],
  agency: "Protection without lost earnings. A rest rule that cuts the family's count, a midday stop that pushes work into the night, or removing children from the kiln with no school or care for them is not protection."
};

const FAMILIES = [
  { id: "A", slug: "time", t: "Hours, rest and pay", d: "Move heavy work away from the hottest hours, make rest possible, and protect earnings when work stops." },
  { id: "B", slug: "water", t: "Water, toilets and shade", d: "Safe, cool water close to the work, toilets people can use, and shade to recover in." },
  { id: "C", slug: "work", t: "Firing, carrying and first aid", d: "Change the heaviest and hottest tasks, and act fast when someone falls ill." },
  { id: "D", slug: "families", t: "Huts, children and services", d: "Cooler nights, school and care for children, and health services that reach the kiln." }
];

const R = (o) => o;
const RECORDS = [
  R({ id: "cool-hours", fam: "A", t: "Moulding and carrying moved to cooler hours, with the count protected",
    addresses: "Heavy work in the hottest hours, and the pressure to keep working to make the count.",
    how: "In the hottest weeks, moulding and carrying stop through the middle of the day, and the piece rate or daily target is adjusted so families do not lose earnings.",
    where: "Kilns in the hottest weeks of the season.",
    works: ["Agreed with families and labour contractors before the hot weeks", "Earnings are protected, not only hours moved", "Early work does not cut sleep further"],
    caution: ["Moving work earlier can cut sleep in hot huts", "A midday stop without adjusted pay shifts the cost to families"],
    upfront: "None.", recurrent: "Possibly lower output per day in the hottest weeks.",
    owners: "Kiln owners and labour contractors; labour departments where rules exist.",
    voice: "Families say which hours are hardest and what an hour off costs them.",
    equity: "Helps moulders and carriers in the sun, if the family's earnings hold.",
    ev: [{ type: "study", claims: ["c-kh-pace"] }],
    gap: "Workers slowing down in heat is documented; no evaluation of a kiln changing its hours and pay was found in the sources checked.",
    measure: "Hours worked in the hottest part of the day; family earnings per week; reported symptoms.",
    pair: ["shade-rest-kiln", "water-kiln"] }),
  R({ id: "water-kiln", fam: "B", t: "Safe, cool drinking water close to every task",
    addresses: "Water far from the moulding ground, drying field and firing top, and water left in the sun.",
    how: "Shaded containers of safe water refilled through the day at each work area, with a clean source at the huts.",
    where: "Every kiln.",
    works: ["Someone is paid to refill and clean", "The source is safe to drink", "Toilets are close enough that people do not drink less to avoid them"],
    caution: ["Water without toilets can lead women to drink less"],
    upfront: "Containers, shade and possibly a new hand pump or tank.", recurrent: "Refilling, cleaning and testing.",
    owners: "Kiln owners; local government for the source.",
    voice: "Workers say where water is needed and whether it is safe.",
    equity: "Reaches everyone if it is free and close, including women and children on the drying field.",
    ev: [{ type: "study", claims: ["c-kh-facilities"] }, { type: "trial", claims: ["c-kh-trial"] }],
    gap: "The lack of water is documented and water is being tested in a registered trial; results were not found in the sources checked.",
    measure: "Minutes to water from each task; how much workers drink; water testing.",
    pair: ["toilets-kiln", "shade-rest-kiln"] }),
  R({ id: "toilets-kiln", fam: "B", t: "Toilets women can use safely",
    addresses: "Drinking less to avoid open fields or unsafe places to relieve oneself.",
    how: "Toilets near the huts and work areas, separate and lockable for women, lit at night, cleaned and with water.",
    where: "Every kiln with resident families.",
    works: ["Cleaning is paid", "Women choose where toilets go", "Menstrual hygiene needs are provided for"],
    caution: ["Toilets that are dirty or unsafe go unused", "Cleaning can fall unpaid to women"],
    upfront: "Toilets; local costing needed.", recurrent: "Cleaning, water and emptying.",
    owners: "Kiln owners; local government sanitation programmes.",
    voice: "Women decide where toilets go and say whether they are safe.",
    equity: "Matters most for women and girls.",
    ev: [{ type: "study", claims: ["c-kh-toilets"] }],
    gap: "The harm of poor toilets is documented; no evaluation of toilets at kilns was found in the sources checked.",
    measure: "Toilets per family; whether women say they drink less; cleaning records.",
    pair: ["water-kiln", "huts-cooler"] }),
  R({ id: "shade-rest-kiln", fam: "B", t: "Shaded rest points near the moulding and drying grounds",
    addresses: "Rest taken in the sun, or not at all.",
    how: "Simple shade structures or trees near work areas, with water and space to sit, used in breaks.",
    where: "Moulding grounds and drying fields with no shade.",
    works: ["Close enough to reach in a short break", "Breaks do not cost the count"],
    caution: ["Shade far from work goes unused"],
    upfront: "Shade cloth, bamboo or planting; local costing needed.", recurrent: "Repair each season.",
    owners: "Kiln owners.",
    voice: "Workers choose where shade helps most.",
    equity: "Helps moulders and women on the drying field.",
    ev: [{ type: "study", claims: ["c-kh-rest"] }, { type: "trial", claims: ["c-kh-trial"] }],
    gap: "Workers resting in tree shade is documented and shaded rest is being tested in a registered trial; results were not found in the sources checked.",
    measure: "Shade within reach of each work area; breaks taken in shade.",
    pair: ["cool-hours", "water-kiln"] }),
  R({ id: "firing-shifts", fam: "C", t: "Shorter rotations and protective footwear on the firing top",
    addresses: "Long shifts standing on the burning kiln.",
    how: "Shorter turns on the firing top with rest away from the fire between them, and footwear and head cover suited to the heat.",
    where: "The firing top of fixed-chimney and similar kilns.",
    works: ["Enough firemen to rotate", "Rest place away from the kiln", "Footwear is provided free"],
    caution: ["Fewer hours per person can mean lower pay if paid by shift"],
    upfront: "Footwear and head cover.", recurrent: "Possibly more firemen per shift.",
    owners: "Kiln owners.",
    voice: "Firemen say how long a turn is bearable.",
    equity: "Helps the workers closest to the fire.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Turn length on top; rest between turns; burns and heat symptoms.",
    pair: ["water-kiln", "first-aid-kiln"] }),
  R({ id: "carry-aids", fam: "C", t: "Barrows and carts to cut head-loading",
    addresses: "Heavy loads on the head near the kiln's heat.",
    how: "Wheelbarrows or carts and paths fit for them, so fewer loads go on heads.",
    where: "Kilns where bricks move by head-load.",
    works: ["Carriers keep their work and pay", "Paths are kept firm"],
    caution: ["Fewer carriers may be needed, which can cost women their work"],
    upfront: "Barrows or carts; local costing needed.", recurrent: "Repairs.",
    owners: "Kiln owners.",
    voice: "Carriers say which loads are hardest and how jobs are kept.",
    equity: "Cuts the heaviest carrying, often done by women, if their work is protected.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Loads carried on the head per day; carriers' work kept.",
    pair: ["cool-hours", "water-kiln"] }),
  R({ id: "first-aid-kiln", fam: "C", t: "A heat illness plan with a way to the clinic",
    addresses: "Delays when someone collapses far from care.",
    how: "Water, shade and wet cloths kept ready, a few people at each kiln trained to start cooling, and transport to the nearest clinic agreed in advance.",
    where: "Every kiln, especially those far from clinics.",
    works: ["Someone trained is on site day and night", "Transport is arranged before the season", "Care does not cost the family the season's earnings"],
    caution: ["Without earnings protection, illness is hidden"],
    upfront: "First-aid supplies and training.", recurrent: "Refresher each season.",
    owners: "Kiln owners, local health workers.",
    voice: "Workers know the plan and who to call.",
    equity: "Protects those far from their own health services.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Trained people per kiln; transport plan in place; what happened after each case.",
    pair: ["health-camps", "water-kiln"] }),
  R({ id: "health-camps", fam: "D", t: "Health visits to kilns in the hot season",
    addresses: "Migrant families far from their own clinics.",
    how: "Local health workers visit kilns in the hottest weeks to check workers and children, explain the signs of heat illness, and link families to services.",
    where: "Kiln clusters, through local health systems.",
    works: ["Visits come in the languages families speak", "Migrants can use local services"],
    caution: ["A one-off visit changes little without follow-up"],
    upfront: "None.", recurrent: "Health workers' time.",
    owners: "Local health departments; civil society groups working with kiln families.",
    voice: "Families say when visits are useful and what is missing.",
    equity: "Reaches seasonal migrants who are not registered locally.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Kilns visited in the hot season; families linked to services.",
    pair: ["first-aid-kiln", "school-kiln"] }),
  R({ id: "huts-cooler", fam: "D", t: "Cooler huts for the season",
    addresses: "Hot huts that stop recovery at night.",
    how: "Huts with shaded or insulated roofs, gaps for air, and where possible power for a fan.",
    where: "Kilns where families live on site.",
    works: ["Built before the season", "Paid for by the kiln, not deducted from wages"],
    caution: ["Improvements can be lost if huts are rebuilt each season"],
    upfront: "Roof materials; local costing needed.", recurrent: "Upkeep each season.",
    owners: "Kiln owners.",
    voice: "Families say how huts feel at night.",
    equity: "Helps infants, older relatives and anyone in the huts by day.",
    ev: [], gap: "No checked source on this page yet.",
    measure: "Hut temperature at midnight and 04:00; reported sleep.",
    pair: ["cool-hours", "creche-kiln"] }),
  R({ id: "creche-kiln", fam: "D", t: "A shaded crèche for infants and young children",
    addresses: "Infants and young children in the sun or in hot huts while parents work.",
    how: "A cool, supervised space near the kiln with water, food and rest.",
    where: "Kilns and kiln clusters with resident families.",
    works: ["Staff are paid", "Close enough for parents to reach", "Run with organisations that know childcare"],
    caution: ["Unpaid care falls back on women and older girls"],
    upfront: "A shaded room and supplies.", recurrent: "Staff, food and water.",
    owners: "Local government childcare services, civil society groups and kiln owners.",
    voice: "Parents say what a crèche needs to be usable.",
    equity: "Matters most for women and the youngest children.",
    ev: [{ type: "study", claims: ["c-kh-care"] }],
    gap: "Women's care work at kilns is documented; no evaluation of a kiln crèche in heat was found in the sources checked.",
    measure: "Children in the crèche on hot days; temperature in the room.",
    pair: ["school-kiln", "huts-cooler"] }),
  R({ id: "school-kiln", fam: "D", t: "School and care for children during the season",
    addresses: "Children working on the drying field or in the heat while parents work.",
    how: "Seasonal or bridge schooling near kilns, or links to the nearest school, so children are learning in a cooler place, not working in the sun.",
    where: "Kiln clusters with migrant families.",
    works: ["Schooling continues from the home village", "Classes are in a cool space", "Families do not lose earnings they depended on"],
    caution: ["Removing children from work without school or care leaves them alone in the heat"],
    upfront: "A classroom or transport; local costing needed.", recurrent: "Teachers and meals.",
    owners: "Education departments, civil society groups and kiln owners.",
    voice: "Parents and children say what would keep them in school.",
    equity: "Matters most for children of seasonal migrants.",
    ev: [{ type: "survey", claims: ["c-kh-nepal-children"] }],
    gap: "How many children live at kilns is counted; no evaluation of schooling at kilns in heat was found in the sources checked.",
    measure: "Children in school during the season; children working on hot days.",
    pair: ["creche-kiln", "health-camps"] })
];

const CYCLES = { "cool-hours": ["poverty", "sleep"], "water-kiln": ["clinic"], "toilets-kiln": ["clinic"], "shade-rest-kiln": ["poverty"], "first-aid-kiln": ["invisible", "debt"], "health-camps": ["invisible", "clinic"], "huts-cooler": ["sleep", "energypoverty"], "creche-kiln": ["school"], "school-kiln": ["school", "poverty"] };

const CONDITIONS = [
  { id: "noshade", t: "No shade near moulding or drying", why: "Hours in open sun add the most heat for people working at a fixed spot.", fams: ["A", "B"], recs: ["shade-rest-kiln", "cool-hours", "water-kiln"], next: "Note where people rest at 13:00, and how long it takes to reach shade." },
  { id: "water", t: "Water far, warm or unsafe", why: "People drink less when water is hard to reach.", fams: ["B"], recs: ["water-kiln", "toilets-kiln"], next: "Time the walk to water from each task; check the source." },
  { id: "toilets", t: "No toilets, or none women can use safely", why: "Women drink less to avoid open fields.", fams: ["B"], recs: ["toilets-kiln", "water-kiln"], next: "Ask women privately where they go and when." },
  { id: "count", t: "Rest costs the family's count", why: "Piece rates and advances put a price on every break.", fams: ["A"], recs: ["cool-hours", "shade-rest-kiln"], next: "Ask how pay is counted and what an hour off costs a family." },
  { id: "firing", t: "Long turns on the firing top", why: "Heat from the fire below and the sun above.", fams: ["C"], recs: ["firing-shifts", "water-kiln", "first-aid-kiln"], next: "Ask firemen how long a turn lasts and where they rest." },
  { id: "children", t: "Children on the drying field or in the sun", why: "Children work or wait in the heat while parents work.", fams: ["D"], recs: ["school-kiln", "creche-kiln"], next: "Ask parents where children spend the day and what school or care is near." },
  { id: "huts", t: "Hot huts at night", why: "Without recovery at night, the pre-dawn shift starts already strained.", fams: ["D"], recs: ["huts-cooler", "cool-hours"], next: "Check hut temperature at midnight; ask how people sleep." },
  { id: "clinic", t: "No plan if someone collapses", why: "Heat stroke needs cooling within minutes, and clinics are far.", fams: ["C", "D"], recs: ["first-aid-kiln", "health-camps"], next: "Find out who would help, how, and how they would reach a clinic." }
];

const FINDER = {
  intro: "Tick what you see. The finder lists measures that address those conditions, with the reason and what to find out next. It does not score a kiln or declare it safe: only measurement, workers' and families' own reports and qualified assessment can do that.",
  none: "Tick at least one condition to see where to look."
};

const EXAMPLES = [
  { id: "ex-moulding", t: "Moulding families who work through the hottest hours to make the count", tag: "Illustrative example",
    problem: "Families mould from 04:00 to past noon in the hottest weeks. There is no shade near the ground, and water is at the huts.",
    missing: "How the count is set; whether earlier starts would cut sleep; what an hour off costs a family.",
    measures: ["cool-hours", "shade-rest-kiln", "water-kiln"],
    org: "The owner and labour contractor agree a midday stop with an adjusted count; shade and water go beside the ground.",
    verify: "Hours worked in the hottest part of the day; weekly family earnings; reported symptoms.", claims: ["c-kh-rest"] },
  { id: "ex-women", t: "Women carriers with no toilets and children on the drying field", tag: "Illustrative example",
    problem: "Women carry bricks to the kiln and turn bricks on the drying field with their children beside them. There are no toilets; women say they drink little.",
    missing: "How many children are at the kiln and their ages; where the nearest school is; where toilets could go.",
    measures: ["toilets-kiln", "water-kiln", "creche-kiln", "school-kiln"],
    org: "Toilets are built where women choose; a civil society group and the education department open a seasonal class and crèche near the kiln cluster.",
    verify: "Toilets in use; how much women drink; children in class on hot days.", claims: ["c-kh-toilets", "c-kh-care"] },
  { id: "ex-firing", t: "Firemen on long turns on the firing top", tag: "Illustrative example",
    problem: "Firemen work long turns on top of the burning kiln, with no rest place away from the fire.",
    missing: "How long turns are; how many firemen there are; what they wear on their feet.",
    measures: ["firing-shifts", "water-kiln", "first-aid-kiln"],
    org: "The owner adds a fireman to each shift so turns are shorter, provides footwear, and a shaded rest place away from the kiln.",
    verify: "Turn length; burns and heat symptoms; rest taken between turns.", claims: [] },
  { id: "ex-cluster", t: "A district with many kilns and no health contact in the hot season", tag: "Illustrative example",
    problem: "A district has many kilns employing seasonal migrants. Health workers rarely visit, and families do not know where the nearest clinic is.",
    missing: "How many kilns and families there are; which languages families speak; which clinics could take them.",
    measures: ["health-camps", "first-aid-kiln", "school-kiln"],
    org: "The district health office plans visits in the hottest weeks with groups working with kiln families; each kiln names a trained person and a transport plan.",
    verify: "Kilns visited; trained people per kiln; families who used a clinic.", claims: [] }
];

const GAPS_CONTEXT = { text: "A trial registered in Bangladesh tests workplace measures at brick kilns, including shaded rest, water and breaks in the hottest period, and a pilot in the Cambodian brick sector measured workers' core temperature through the working day.", claims: ["c-kh-trial", "c-kh-cambodia"] };

const GAPS = [
  "No published evaluation of heat measures at brick kilns was found in the sources checked; a registered trial has not yet reported.",
  "Few measurements of core temperature or hydration during real kiln work in South Asia.",
  "Little is known about heat in workers' huts at night, and its effect on the next day's work.",
  "Little is known about how advances and piece rates shape whether people can rest in heat.",
  "Little is known about heat among children, older relatives and persons with disabilities living at kilns."
];

const WORKSHEET = {
  slug: "kiln-heat/worksheet",
  title: "Walk the kiln together: a heat check for kiln workers, families, owners and local services",
  lede: "Walk the kiln in the hottest hours, around 11:00 to 15:00, with moulders, carriers, firemen and women from the families, and someone who can make decisions for the kiln. Note what people face, what stands in the way of a fix, and three steps to agree before the hottest weeks.",
  checks: [
    { t: "Hours and the count", q: "Which tasks run through the hottest hours? How is the count set? What does an hour off cost a family?" },
    { t: "Water and shade", q: "Is safe, cool water close to every task? Where can people rest in shade?" },
    { t: "Toilets", q: "Are there toilets women can use safely, day and night? Do women drink less to avoid going?" },
    { t: "Firing and carrying", q: "How long are turns on the firing top? How heavy are head-loads?" },
    { t: "Children and care", q: "Where do infants and children spend the day? Is there school or care nearby?" },
    { t: "Huts and the clinic", q: "How hot are huts at night? Who would help if someone collapsed, and how would they reach a clinic?" }
  ],
  protect: ["No lost earnings: rest, a midday stop or a shorter turn does not cut the family's count", "No child left alone: children taken off work have school or care to go to", "Ready before the heat: water, shade, toilets and the first-aid plan are in place before the hottest weeks", "In every language: the plan is explained in the languages families speak"],
  steps: ["Action we want to try", "Who at the kiln leads", "Who else needs to agree or help pay", "How we will check it worked"],
  note: "Adapted from Common Shade, Heat at brick kilns. Free to copy, translate and print with your own organisation's name, under CC BY 4.0."
};

function claimsUsed() {
  const s = new Set(), add = a => (a || []).forEach(c => s.add(c));
  UNDERSTAND.factors.forEach(f => add(f.claims)); HEALTH.dims.forEach(d => add(d.claims));
  RECORDS.forEach(r => r.ev.forEach(e => { add(e.claims); add(e.alt); })); EXAMPLES.forEach(e => add(e.claims)); add(GAPS_CONTEXT.claims);
  return [...s];
}

function md(SITE, ok) {
  const okc = id => !ok || ok.has(id), all = ids => (ids || []).every(okc);
  const evOf = r => { const ev = r.ev.map(e => ({ type: e.type, claims: all(e.claims) ? e.claims : (e.alt || []).filter(okc) })).filter(e => e.claims.length); return ev.length ? ev : [{ type: "proposal", claims: [] }]; };
  const fac = f => all(f.claims) ? f.d : f.d.split(". ")[0] + ".";
  const L = [`## ${TITLE}`, `${SITE}/${SLUG}/`, SUB, "", `### ${OPEN.q}`, OPEN.a, `${OPEN.label}:`, ...OPEN.stops.map(s => `- ${s.place}: ${s.text}`), OPEN.close, "",
    "### Understand kiln heat", UNDERSTAND.intro, ...UNDERSTAND.factors.map(f => `- ${f.t}: ${fac(f)}`), UNDERSTAND.numbers, "",
    "### Explore a kiln (an illustrative brick kiln, not a survey)",
    ...ZONES.map(z => `#### ${z.t}\n- Heat sources: ${z.sources.join("; ")}\n- Work and duration: ${z.intensity}\n- Who works here: ${z.who}\n- Ask: ${z.ask.join(" ")}\n- Measure: ${z.measure.join("; ")}\n- Measures to consider: ${z.fixes.map(id => RECORDS.find(r => r.id === id).t).join("; ")}\n- Depends on: ${z.depends}`), "",
    "### Health and equity", HEALTH.intro, ...HEALTH.split.map(s => `- ${s.t}: ${s.d}`), ...HEALTH.dims.filter(d => all(d.claims)).map(d => `- ${d.t}: ${d.d}`), HEALTH.agency, "",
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
