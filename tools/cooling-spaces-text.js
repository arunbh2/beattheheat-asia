// Common Shade: /community-cooling-spaces/ ("Community cooling spaces: a masterclass in cool hours", Act, tier 2). One
// module holds the words the page (tools/build-cooling-spaces.js), its experiment designer
// (community-cooling-spaces/cool-core.js reads the same data, passed in by the builder) and llms-full.txt share, so they
// never differ.
// Evidence lines name the staged source they rest on and the exact terms verify-sources.yml has to find there (batch
// data/inbox/2026-12-cooling-spaces/, staged by research/2026-12/cooling-spaces/stage.js from termsBySource() below); a
// line whose terms were not all found is left out and named in the build output. A document already checked in an
// earlier batch keeps its id where the terms a line needs were checked there (hi-a-sr-structure, src-ce-del-wiego).
// The principles, ideas, risks and pilots are Common Shade's own reading and proposals, labelled as such: ideas to
// test, not proven measures. Nothing is ranked or scored, and no person is named.
"use strict";
const G = require("./source-gate.js");
const SITE = require("./site-origin.js").SITE;

const PAGE = { slug: "community-cooling-spaces", title: "Community cooling spaces: a masterclass in cool hours" };

const C = (text, terms, src) => ({ text, terms, src: [].concat(src) });
const via = c => c.src.find(s => G.found(s, c.terms)) || "";
const ok = c => !!(c.terms.length && via(c));
function gate(list) { const shown = [], held = []; list.forEach(c => (ok(c) ? shown : held).push(c)); return { shown, held }; }

// ---------- sources staged in this batch ----------
// read: where a reader is sent when the checked copy is not the publisher's page (PubMed Central and the CDC turn the
// source check away; Europe PMC serves the same open-access article in full, and that copy is what was checked)
const SOURCES = [
  { id: "ccs-ehp-cooling", title: "Cooling Centers and Heat Waves: Can Current Data Inform Guidance?", publisher: "Environmental Health Perspectives", year: 2023, kind: "Peer-reviewed commentary on a laboratory trial", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10234499/" },
  { id: "ccs-ehp-nights", title: "No Reprieve: Extreme Heat at Night Contributes to Heat Wave Mortality", publisher: "Environmental Health Perspectives", year: 2023, kind: "Research summary of a national study in Japan", url: "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10361253/fullTextXML", read: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10361253/" },
  { id: "ccs-scroll-nights", title: "Summer nights were no longer as cool as they used to be", publisher: "Scroll", year: 2023, kind: "News report citing an Ahmedabad mortality study", url: "https://scroll.in/article/1049927/summer-nights-were-no-longer-as-cool-as-they-used-to-be-and-that-can-have-deadly-health-effects" },
  { id: "ccs-iied-indoor", title: "Heat inside informal settlement dwellings (pilot study)", publisher: "IIED", year: 2026, kind: "Research pilot with indoor measurements", url: "https://www.iied.org/sites/default/files/pdfs/2026-02/22697iied.pdf" },
  { id: "ccs-wur-informal", title: "Heat exposure in informal settlements", publisher: "Wageningen University and Research", year: 2022, kind: "Research paper", url: "https://edepot.wur.nl/577707" },
  { id: "ccs-hk-overnight", title: "Temporary heat shelters open", publisher: "Hong Kong Home Affairs Department", year: 2026, kind: "Government notice", url: "https://www.info.gov.hk/gia/general/202607/12/P2026071200472.htm" },
  { id: "ccs-hk-2026", title: "Temporary heat shelters open (with 2026 service enhancements)", publisher: "Hong Kong Home Affairs Department", year: 2026, kind: "Government notice", url: "https://www.info.gov.hk/gia/general/202607/01/P2026070100531.htm" },
  { id: "ccs-seoul-lodging", title: "Heat shelters by day, safe lodging on tropical nights", publisher: "Seoul Metropolitan Government Media Hub", year: 2022, kind: "City government news", url: "https://mediahub.seoul.go.kr/archives/2005076" },
  { id: "ccs-seoul-closed", title: "Eight in ten Seoul heat shelters closed on a Sunday", publisher: "The Herald Business", year: 2026, kind: "News investigation", url: "https://biz.heraldcorp.com/article/10833459" },
  { id: "ccs-gangseo", title: "Gangseo District to operate 161 senior heat shelters", publisher: "Asia Economy", year: 2026, kind: "News report of district figures", url: "https://view.asiae.co.kr/en/article/2026072807531043764" },
  { id: "ccs-bkk-hours", title: "Bangkok to open 250+ cooling centers during peak heat season", publisher: "Thailand Public Relations Department", year: 2026, kind: "Government news", url: "https://thailand.prd.go.th/en/content/category/detail/id/2078/iid/483306" },
  { id: "ccs-bkk-visits", title: "Bangkok cooling centres draw 59,000 visits in two weeks, says BMA", publisher: "Nation Thailand", year: 2026, kind: "News report of city figures", url: "https://www.nationthailand.com/thailand/bangkok/40064738" },
  { id: "ccs-bkk-water", title: "Bangkok deploying cooling spots as summer heat intensifies", publisher: "Nation Thailand", year: 2026, kind: "News report", url: "https://www.nationthailand.com/thailand/bangkok/40063410" },
  { id: "ccs-vancouver", title: "Staying cool: experiences and challenges using cooling centres in Metro Vancouver", publisher: "Environmental Research: Health", year: 2025, kind: "Peer-reviewed interview study", url: "https://heathealth.info/wp-content/uploads/Yoon_2025_Environ._Res.__Health_3_015011.pdf" },
  { id: "ccs-mmwr", title: "Assessment of awareness, use, and access barriers to cooling centers in Maricopa County, Arizona", publisher: "CDC Morbidity and Mortality Weekly Report", year: 2025, kind: "Public health survey", url: "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC12021073/fullTextXML", read: "https://www.cdc.gov/mmwr/volumes/74/wr/mm7414a4.htm" },
  { id: "ccs-delhi-hap-shelters", title: "Good measures, poor implementation, no legal teeth: can Delhi's heat action plan face the heat?", publisher: "Newslaundry", year: 2025, kind: "News report quoting the plan", url: "https://www.newslaundry.com/2025/04/25/good-measures-poor-implementation-no-legal-teeth-can-delhis-heat-action-plan-face-the-heat" },
  { id: "ccs-delhi-shelters-tin", title: "Delhi's night shelters fail to bring respite to homeless as heatwaves make way for humid heat", publisher: "Down To Earth", year: 2024, kind: "News report", url: "https://www.downtoearth.org.in/amp/story/governance/delhis-night-shelters-fail-to-bring-respite-to-homeless-as-heatwaves-now-make-way-for-deadlier-humid-heat" },
  { id: "ccs-ahd-roofs", title: "Cool roof technologies and indoor temperature in Ahmedabad slum households", publisher: "Indian Journal of Occupational and Environmental Medicine", year: 2020, kind: "Peer-reviewed measurement study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7227734/" },
  { id: "ccs-fans-older", title: "Fans not enough for elderly in heat waves", publisher: "Griffith University (on a 2024 JAMA trial)", year: 2025, kind: "Research summary of a laboratory trial", url: "https://www.sciencedaily.com/releases/2025/01/250131110453.htm" },
  { id: "ccs-wet-shirt", title: "Keeping older individuals cool in hot and moderately humid conditions: wetted clothing with and without an electric fan", publisher: "Journal of Applied Physiology", year: 2020, kind: "Peer-reviewed laboratory study", url: "https://doi.org/10.1152/japplphysiol.00786.2019" },
  { id: "ccs-wiego-pb34", title: "Policy Brief 34: street vendors and extreme heat in Delhi", publisher: "WIEGO", year: 2026, kind: "Policy brief", url: "https://www.wiego.org/wp-content/uploads/2026/02/WIEGO-Policy-Brief-34.pdf" },
  { id: "ccs-gp-heat", title: "Heat Havoc: street vendors and extreme heat", publisher: "Greenpeace India and the National Hawkers Federation", year: 2024, kind: "Survey report", url: "https://greenpeace.org/static/planet4-india-stateless/2024/06/09966a5b-heat-havoc_website_use.pdf" },
  { id: "ccs-leaflet-audit", title: "Auditing Delhi's heat action plan: a ground study, part II", publisher: "The Leaflet", year: 2026, kind: "Ground and RTI audit", url: "https://theleaflet.in/amp/story/governance-and-policy/auditing-delhis-heat-action-plan-a-ground-study-part-ii" },
  { id: "ccs-adelante", title: "Rest, shade, hydration and hygiene for the prevention of kidney injuries and inflammation in a Nicaraguan sugarcane worker cohort", publisher: "Occupational and Environmental Medicine", year: 2025, kind: "Peer-reviewed intervention cohort", url: "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC12421119/fullTextXML", read: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12421119/" },
  { id: "ccs-shelter-sim", title: "Evaluating indoor thermal resilience of passive and low-power cooling shelters for outdoor workers in India", publisher: "Building Simulation", year: 2025, kind: "Peer-reviewed simulation study", url: "https://eta-publications.lbl.gov/publications/evaluating-indoor-thermal-resilience" },
  { id: "ccs-jodhpur-station", title: "Jodhpur, India unveils a net-zero public cooling station", publisher: "NRDC", year: 2024, kind: "Programme report with monitoring", url: "https://www.nrdc.org/bio/vijay-limaye/jodhpur-india-unveils-its-first-net-zero-cooling-station" },
  { id: "ccs-portable-shelter", title: "How an innovative portable shelter could help India's outdoor workers beat the heat", publisher: "Associated Press", year: 2025, kind: "News report", url: "https://www.ksat.com/health/2025/06/07/how-an-innovative-portable-shelter-could-help-indias-outdoor-workers-beat-the-heat/" },
  { id: "ccs-blr-kits", title: "Cooling kits help Bengaluru workers combat heat stress", publisher: "Citizen Matters", year: 2025, kind: "News report of a pilot", url: "https://citizenmatters.in/cooling-kits-help-bengaluru-workers-combat-heat-stress/" },
  { id: "ccs-sewa-ilo", title: "SEWA's journey towards climate resilience", publisher: "International Labour Organization", year: 2026, kind: "Case study", url: "https://social-justice-coalition.ilo.org/sites/default/files/2026-06/SEWAs%20journey%20towards%20climate%20resilience%20final%20-%20ILO%20Case%20Study%20.pdf" },
  { id: "ccs-karachi-2024", title: "Sindh government sets up 77 heatwave relief centres and camps in Karachi", publisher: "The Express Tribune", year: 2024, kind: "News report of a government announcement", url: "https://tribune.com.pk/story/2474100/entertainment" },
  { id: "ccs-karachi-2026", title: "Heatwave camps set up across city", publisher: "Dawn", year: 2026, kind: "News report of a government order", url: "https://www.dawn.com/news/1997024" },
  { id: "ccs-bcn", title: "Climate shelters network", publisher: "Barcelona City Council", year: 2026, kind: "City government page", url: "https://www.barcelona.cat/barcelona-pel-clima/en/specific-actions/climate-shelters-network" },
];
// documents checked in earlier batches, cited by their existing ids (the terms these lines rest on were checked there)
const EARLIER = ["hi-a-sr-structure", "src-ce-del-wiego"];
// Sustainable Energy for All's heat work (batch 2026-12-seforall-heat): its lines live in
// research/2026-12/seforall-heat/claims.js and join the lists below by `at`; each shows only when its terms were found
const SE = require("../research/2026-12/seforall-heat/claims.js");
// the five organisations' heat work (research/2026-12/five-orgs/claims.js, batch 2026-12-five-orgs-heat) joins the same lists
const FO = require("../research/2026-12/five-orgs/claims.js");
// and the second set of organisations (research/2026-12/heat-orgs-2/claims.js, batch 2026-12-heat-orgs-2)
const H2 = require("../research/2026-12/heat-orgs-2/claims.js");
// every organisation wave in order (tools/org-lines.js), so a later wave needs no change here
const OL = require("./org-lines.js");
const SE_AT = at => [...SE.on("cooling-spaces"), ...OL.on("cooling-spaces")].filter(l => l.at === at).map(l => C(l.text, l.terms, l.src));
EARLIER.push(...[...new Set([...SE.on("cooling-spaces"), ...OL.on("cooling-spaces")].map(l => l.src))]);

// ---------- the evidence, line by line ----------
const RELIEF = [
  C("In a laboratory heatwave, older adults who took a two-hour cool break ended it with a core temperature 0.8 °C lower than those who did not. Within two hours of going back into 40 °C, their core temperature had climbed to the same level again: powerful but short-lived relief.",
    ["core temperature was 0.8", "core temperature rose to the same value as controls within only 2 h of reentering", "powerful but short-lived benefits"], "ccs-ehp-cooling"),
];
const OPEN = [
  C("Bangkok opened its cooling centres in 50 districts from mid-March to April 2026, between 10:00 and 15:00, the hours when the heat index was expected to peak.",
    ["between 10.00 and 15.00 hr", "across 50 districts"], "ccs-bkk-hours"),
  C("Seoul's heat shelters open on weekdays from 9:00 to 18:00, stay open until 21:00 during a heatwave warning, and also open at weekends.",
    ["평일 오전 9시부터 오후 6시까지", "21시까지 연장쉼터로 운영"], "ccs-seoul-lodging"),
  C("On one hot Sunday in 2026, only 869 of Seoul's 4,035 registered heat shelters were open (21.5 percent). Shelters keep the schedules of the buildings that house them, and most are senior centres that admit only registered members.",
    ["only 869, or 21.5 percent, were open that day", "operate on the same schedules as the facilities that house them", "senior centers that restrict access to registered members"], "ccs-seoul-closed"),
  C("Hong Kong's temporary heat shelters stay open while the Very Hot Weather Warning is in force. From 10.30 pm to 8 am they provide bedding and a place to sleep, with duty attendants on hand.",
    ["From 10.30pm to 8am the next day", "provide bedding and a sleeping place for people in need", "manned by duty attendants"], "ccs-hk-overnight"),
  C("People interviewed in Vancouver named the night as the gap: centres closed at nine in the evening, just as their homes became unbearable.",
    ["places close at nine o'clock at night", "That's when the heat hits you"], "ccs-vancouver"),
  C("The same study heard concerns about safety, hygiene, stigma and lack of information, alongside transport.",
    ["concerns over safety, hygiene, stigma, lack of information"], "ccs-vancouver"),
  C("Among cooling-centre visitors surveyed in Arizona, lack of transport was the most common barrier, and some had nowhere to store their belongings.",
    ["Lack of transportation to centers was the most common barrier to use", "There is nowhere to store my belongings"], "ccs-mmwr"),
];
const NIGHT = [
  C("In Japan, deaths from all causes rose 9% after \"tropical nights\", when the minimum stayed above 25 °C, even when daily mean temperature was taken into account.",
    ["national all-cause mortality increased by 9%", "controlling for daily mean temperature"], "ccs-ehp-nights"),
  C("A study of Ahmedabad from 1987 to 2017 found mortality rising sharply once the daytime maximum reached 42 °C and the night-time minimum reached 28 °C: both had adverse effects.",
    ["substantial increase in the mortality rate at maximum temperature", "both maximum and minimum temperature had adverse effects"], "ccs-scroll-nights"),
  C("Inside informal homes measured in Nairobi and Dar es Salaam, temperatures ran up to 9 °C above outside, with heat and humidity highest at night. The dwellings did not cool down, even during the night.",
    ["could be 9oC higher than external temperatures", "with heat and humidity highest at night", "do not cool down, even during the night"], "ccs-iied-indoor"),
  C("In dense informal neighbourhoods in South Asia, exposure tends to rise at night compared with green, open and wealthier neighbourhoods.",
    ["exposure tends to be enhanced during night-time compared to exposure in green and open wealthier neighbourhoods"], "ccs-wur-informal"),
  C("Seoul's districts run a night refuge in July and August for older people and low-income residents at risk of heat illness, used during heat warnings and reached by applying at the local community centre.",
    ["어르신과 저소득 취약계층을 위해 운영되는 무더위 야간쉼터", "7~8월에 운영"], "ccs-seoul-lodging"),
  C("One Seoul district reported 285 overnight stays for older residents through its night programme in a season.",
    ["285 overnight emergency stays were provided for seniors"], "ccs-gangseo"),
  C("In 2026 Hong Kong's shelters added stronger cooling and ventilation, easier drinking water, personal cooling items, more comfortable rest areas and an improved women's area.",
    ["strengthening the cooling and ventilation facilities", "offering personal cooling items", "improving the female zone"], "ccs-hk-2026"),
  C("Delhi's heat action plan provides that \"night shelters stay open all day for the migratory population during a heat alert\".",
    ["night shelters stay open all day for the migratory population during a heat alert"], "ccs-delhi-hap-shelters"),
  C("Reporters found Delhi night shelters built with tin roofs that trap heat inside, where fans and coolers fail to cool the rooms.",
    ["they trap heat inside and fans or coolers fail to cool down the rooms"], "ccs-delhi-shelters-tin"),
  C("In Ahmedabad homes, solar-reflective paint on a tin roof kept indoor air about 1 °C cooler than an uncoated tin roof: a help, not a cure.",
    ["solar reflective paint-coated roof", "lower than the uncoated tin roof"], "ccs-ahd-roofs"),
  C("In a chamber at 36 °C and 45% humidity, older adults' core temperature was the same with or without an electric fan.",
    ["participants were unaffected by fan use", "36 degrees Celsius with 45 percent relative humidity"], "ccs-fans-older"),
  C("A water-soaked t-shirt, without a fan, eased heat strain in older people in hot and moderately humid conditions.",
    ["wearing a water-soaked t-shirt without, but not with, electric fan use"], "ccs-wet-shirt"),
  ...SE_AT("NIGHT"),
];
const DAY = [
  C("After the 2025 heatwave, 90 per cent of street vendors surveyed in Delhi cut their working hours. None of the 17 markets surveyed had a municipal water point, and borrowing among vendors doubled.",
    ["90 per cent", "17 major markets across Delhi", "none of the markets had a municipal water point", "Overall borrowing among vendors doubled"], "src-ce-del-wiego"),
  C("In Delhi's vending zones, heat protection (shade, water and rest spaces) is absent from planning.",
    ["heat protection (shade, water, rest spaces) absent from vending zone planning"], "ccs-wiego-pb34"),
  C("When they are not serving customers, vendors take refuge in whatever shade they can find, preferably under trees.",
    ["take refuge in shaded areas, preferably those with trees, when not attending to customers"], "ccs-gp-heat"),
  C("A 2026 audit of Delhi's heat action plan found that its relief assumes a worker can stop, travel to a listed place, wait and return, and that almost no one it aims to protect can do this. Of 70 workers interviewed, 68 had received no protective equipment from the state.",
    ["Each assumes that a worker can stop, travel to a listed location, wait there", "Almost no one the Action Plan claims to protect can do this", "Of the 70 workers we interviewed, 68 had received no protective equipment"], "ccs-leaflet-audit"),
  C("Among 1,044 sugarcane workers in Nicaragua followed over four harvests, rest periods were made longer and more frequent, with better shade and water. Kidney injury among the hardest-working cutters fell from 21% in the first harvest to 1% in the fourth.",
    ["1044 workers were followed", "progressively longer and more frequent rest periods with improved access to shade and hydration", "21% in H1 to 1% in H4"], "ccs-adelante"),
  C("Simulations of rest shelters for outdoor workers in Jodhpur found that natural ventilation and ceiling fans each cut overheating danger hours by about a fifth (22% and 21%). Combined packages lowered indoor WBGT by 8 to 10 °C.",
    ["by 22% and 21%, respectively", "reduce the indoor WBGT by 8 to 10"], "ccs-shelter-sim"),
  C("A cooling station built in a heat-vulnerable ward of Jodhpur averaged about 8 °C below outdoor air during peak hours in April 2024, and was 12 °C cooler at the hottest reading.",
    ["lower than the ambient temperatures during peak hours", "when the cooling station was 12"], "ccs-jodhpur-station"),
  C("A shelter designed with outdoor workers in Bengaluru costs about US$175, holds up to four people, mounts on an outdoor wall and can be carried on a small motor vehicle.",
    ["The shelter costs about $175", "the shelter for up to four people can be installed on outdoor walls"], "ccs-portable-shelter"),
  C("In Bengaluru, a pilot team audited Indira canteens, public schools, anganwadis, ward offices and sanitation workers' mustering points as places that could become cooling centres for outdoor workers.",
    ["The team audited Indira canteens, public schools, anganwadis", "mustering points"], "ccs-blr-kits"),
  C("SEWA's first heat insurance year paid nothing. In 2024, insurance triggers were met for 46,339 members, 93 per cent of those enrolled. SEWA's own conclusion: insurance alone cannot meet the risks informal workers face.",
    ["No payouts triggered", "Insurance triggers were met for 46,339 members (93 per cent of enrolled)", "Insurance alone cannot meet the complex and evolving risks facing informal workers"], "ccs-sewa-ilo"),
  C("Its trigger was set as a percentile for each of the 23 places covered, so it follows each place's own climate.",
    ["individual percentile for each of the 23 participating cities/communities across northwestern India"], "hi-a-sr-structure"),
  ...SE_AT("DAY"),
];
const PUBLIC = [
  C("Bangkok counted more than 59,000 visits in its cooling centres' first two weeks. Beyond 313 indoor centres, it set up 272 heat relief points in public parks, 15-minute parks and temples.",
    ["more than 59,000 people used cooling centres in the first two weeks", "the BMA operates 313 cooling centres", "272 heat relief points have also been set up in public parks, 15-minute parks and temples"], "ccs-bkk-visits"),
  C("The same network counted more than 2,800 drinking-water stations.",
    ["over 2,800 drinking water stations"], "ccs-bkk-water"),
  C("Karachi set up 77 heatwave relief centres and camps in 2024.",
    ["77 heatwave relief centres and camps"], "ccs-karachi-2024"),
  C("In 2026 its camps were to offer immediate medical aid, cold drinking water, ORS, shaded areas, wet towels and first aid.",
    ["cold drinking water, ORS, shaded areas, wet towels, and first aid"], "ccs-karachi-2026"),
  C("Barcelona's climate shelters serve as refuges from heat in summer and cold in winter, and most are open all year round, so they are familiar places before a heatwave arrives.",
    ["Most of them are open all year round"], "ccs-bcn"),
  ...SE_AT("PUBLIC"),
];

// the 24-hour picture: rows drawn only when the line they rest on is shown
const HOURS = [
  { line: OPEN[0], label: "Bangkok cooling centres", note: "2026 season", segs: [[10, 15, "open", "10:00 to 15:00"]] },
  { line: OPEN[1], label: "Seoul heat shelters", note: "weekdays; to 21:00 in a warning", segs: [[9, 18, "open", "9:00 to 18:00"], [18, 21, "alert", "to 21:00"]] },
  { line: OPEN[3], label: "Hong Kong heat shelters", note: "bedding overnight in a warning", segs: [[0, 8, "open", "to 8:00"], [22.5, 24, "open", "22:30"]] },
];

// ---------- lesson 1: the question underneath (the site's own records, linked) ----------
const QUESTION = {
  obvious: "The obvious question is where to put cool rooms.",
  real: "The more useful one: how does a person with no cooling at home get enough cool hours for their body during a heatwave, especially at night, without losing income, care duties or safety?",
  why: [
    ["A cooling centre is more than the room. The Solutions library describes it as an intervention that \"includes access, operating hours, outreach and onward support, not just an air conditioner.\"", [["/solutions/#active_public_cooling_centre", "Public cooling centre, in the Solutions library"]]],
    ["Using a cool place depends on other things: water, toilets and privacy, income that does not stop, time to rest at work, secure tenure, who does the care work, hearing about heat in time and the clothing people are expected to wear.", [["/living-knowledge/conditions/", "What lets people use a practice"]]],
  ],
  target: "So the design target is a network of cool hours, spread across time, place and people, rather than a single building.",
};

// ---------- lesson 5: seven design principles (Common Shade's reading) ----------
const PRINCIPLES = [
  { id: "reach", h: "Bring cooling to people", text: "The walk to a refuge is itself a heat exposure. Cool places do more where people already are: the market, the bus stop, the hiring point, the lane outside home.", ask: "How far, in the midday sun, is the nearest cool place from the people you have in mind?", links: [["/market-heat/", "Heat in markets and street vending"]] },
  { id: "night", h: "Nights count as much as days", text: "The body recovers at night, and a hot room at night undoes the day's relief. A network that closes at dusk leaves out the hours when informal homes are hottest.", ask: "Where can someone sleep cooler on the hottest night, and who decides they may?", links: [["/a-night-in-the-heat/", "A night in the heat"]] },
  { id: "whole", h: "Keep livelihoods and care whole", text: "A vendor will not leave goods unattended, and a mother will not leave an infant. A cool place has to make room for stock, carts, children and the person being cared for, or the pause costs too much.", ask: "What would someone have to leave behind to use this space, and can it come with them?", links: [["/rest-without-losing-income/", "Rest without losing income"], ["/care-through-heat/", "Care that continues through heat"]] },
  { id: "humid", h: "Design for humidity", text: "Mist and evaporation can raise wet-bulb temperature in humid cities, where sweat already struggles to evaporate. Shade, air movement and water to soak skin often do more than mist there.", ask: "Is this place hot and dry, or hot and humid, at the hours people will use it?", links: [["/wet-bulb-wall/", "The wet-bulb wall"]] },
  { id: "power", h: "Plan for the power cut", text: "Peak heat brings peak electricity demand, and the grid can fail just when a refuge is needed most. A space that stays cool without power, or carries its own, keeps working when air conditioning stops.", ask: "What happens inside this space during a four-hour power cut at 3 pm?", links: [["/a-city-under-strain/", "A city under strain"]] },
  { id: "running", h: "Name who keeps it running", text: "Opening is the easy part. Staff, power, water, cleaning and repairs over the years are harder, and are often nobody's line in a budget.", ask: "Who pays for the second summer, and who holds the keys at night?", links: [["/heat-economy/who-keeps-it-running/", "Who keeps it running"]] },
  { id: "fair", h: "Avoid displacement and stigma", text: "New parks and greening can push poorer residents out, and a \"shelter for the poor\" keeps people away. Cool spaces tend to work better as civic places open to everyone, in neighbourhoods that stay affordable.", ask: "Who might this space make unwelcome, or priced out?", links: [["/loops/#greendisplace", "Greening that displaces"]] },
];

// ---------- lesson 6: 21 ideas to test (proposals, not proven measures) ----------
const FAMILIES = [
  { id: "existing", h: "Turn what already exists into cooling" },
  { id: "bring", h: "Bring cooling to people" },
  { id: "body", h: "Design the space for the body" },
  { id: "usable", h: "Make it usable by those who need it most" },
  { id: "system", h: "Make it a system" },
  { id: "bold", h: "Bolder ideas" },
];
// who: older (older persons living alone), vendors (street vendors and market workers), outdoor (outdoor and
// construction workers), homeless (people without a home), families (families with infants and young children),
// disability (persons with disabilities). hours: day, night or both. watch: risk ids. climate: notes by climate.
const I = (n, fam, h, text, o) => Object.assign({ n, id: `i${n}`, fam, h, text }, o);
const IDEAS = [
  I(1, "existing", "A Cool Commons register", "Libraries, metro concourses, bank lobbies, post offices, gurdwaras, temples, mosques and malls publish their heat hours, and residents map them on OpenStreetMap. The open-map panel on each city page already counts shelters and water points, and links to add the missing ones.",
    { serves: ["reach", "running"], hours: "day", who: ["older", "families", "disability", "vendors"], watch: ["stigma", "night-safety"], measure: "How many listed places were actually open at the hours listed, checked on a hot weekend day.", links: [["/cities/", "City pages, with the open-map panel"]] }),
  I(2, "existing", "Schools as summer refuges", "In much of South Asia, school holidays fall in the hottest weeks, so classrooms, toilets and water sit idle at peak heat. Opening them to neighbours turns idle rooms into cool hours.",
    { serves: ["reach", "whole"], hours: "day", who: ["families", "older", "disability"], watch: ["running-out", "ac-heat"], measure: "Visits by hour, and indoor temperature at 3 pm against the street outside.", links: [["/solutions/", "Schoolyard greening and shade, in the Solutions library"]] }),
  I(3, "existing", "Night parks", "Selected parks stay open overnight in heat-alert weeks, with lighting, women-led safety staffing, toilets, water and raised sleeping platforms. It builds on the documented practice of sleeping on rooftops on hot nights.",
    { serves: ["night", "fair"], hours: "night", who: ["homeless", "older", "families"], watch: ["night-safety", "displacement"], measure: "Who came, who stayed home and why, and air temperature at 2 am in the park and in nearby homes.", links: [["/living-knowledge/faisalabad-rooftop-nights/", "Rooftop nights in Faisalabad"]] }),
  I(4, "existing", "Treat traditions as infrastructure", "Chalivendram water booths, langar halls and piyau are existing networks of trust and water. A city can add shade and a heat-alert link to them, rather than building something parallel.",
    { serves: ["reach", "fair", "running"], hours: "day", who: ["vendors", "outdoor", "older", "homeless"], watch: ["stigma"], measure: "Water served on alert days, and whether the people running the booth want the added shade and alerts.", links: [["/living-knowledge/chalivendram/", "Chalivendram, in Living Knowledge"]] }),
  I(5, "bring", "Cool buses", "Retired air-conditioned buses parked at markets, construction sites, labour chowks (roadside hiring points) and bus depots, for 20-minute rest rotations.",
    { serves: ["reach", "whole"], hours: "day", who: ["vendors", "outdoor"], watch: ["ac-heat", "power-out", "running-out"], measure: "Rest taken per worker per shift, and fuel or power used per hour of cooling.", links: [["/construction-heat/", "Heat on construction sites"]] }),
  I(6, "bring", "Shade-to-shade corridors", "Shaded walking routes that link homes to water, clinics and cool places, so the journey itself is protected.",
    { serves: ["reach", "humid"], hours: "both", who: ["older", "families", "disability", "vendors"], watch: ["displacement"], measure: "Share of the route in shade at noon, and surface temperature of the path in sun and in shade.", links: [["/living-knowledge/delga-shadow-to-shadow/", "Shadow to shadow, in Living Knowledge"]] }),
  I(7, "bring", "Bus shelters as micro-refuges", "Deep shade, water and a heat-alert panel at the places where older persons and workers already wait. Shade canopies in a Thai market trial cut air temperature by 1.6 to 2.3 °C, as the Solutions library records (a small trial, not a health result).",
    { serves: ["reach", "humid"], hours: "both", who: ["older", "outdoor", "disability", "families"], watch: ["running-out"], measure: "Waiting-time temperature under the shelter and in the open, at the hottest hour.", links: [["/solutions/#passive_public_shade_structures", "Public shade structures, in the Solutions library"]] }),
  I(8, "bring", "Bring the cool home", "For bedridden people, door-to-door kits (wet-towel routines, ice, a fan where it helps) through community health workers, with the cool space acting as the dispatch hub.",
    { serves: ["reach", "night", "whole"], hours: "both", who: ["older", "disability", "families"], watch: ["fans-limit"], measure: "Homes reached on alert days, indoor temperature at night, and what households say they used.", links: [["/care-through-heat/", "Care that continues through heat"]] }),
  I(9, "body", "Passive pavilions in parks", "Thick-walled, lime-washed, cross-ventilated shelters with no air conditioning to fail, drawing on lime coatings, courtyards and lanes and the malqaf (a traditional wind catcher).",
    { serves: ["power", "humid", "running"], hours: "both", who: ["older", "families", "vendors", "outdoor", "homeless"], watch: ["displacement"], measure: "Indoor and outdoor temperature by hour, through day and night, on the hottest week.", links: [["/living-knowledge/lime-coating/", "Lime coatings"], ["/living-knowledge/egypt-malqaf/", "The malqaf"]] }),
  I(10, "body", "Climate-aware water", "Foot and forearm soaking basins and shaded drinking water, with no mist in humid cities. Misting is kept for hot, dry places.",
    { serves: ["humid", "reach"], hours: "both", who: ["vendors", "outdoor", "older", "homeless", "families"], watch: ["mist-humid"], measure: "Water used per day, and whether basins stay clean and filled through the season.", climate: { humid: "In humid heat, leave out mist and fogging; use shade, air movement and water to soak skin.", dry: "In dry heat, misting can help where water allows; keep basins shaded and drinking water first." }, links: [["/wet-bulb-wall/", "The wet-bulb wall"]] }),
  I(11, "body", "Cool ground", "Planted, permeable ground in place of paving. In a modelled Singapore park, added vegetation made local pockets up to 3 °C cooler, as the Solutions library records: a model, not a park-wide result.",
    { serves: ["power", "fair"], hours: "both", who: ["families", "older", "vendors"], watch: ["displacement", "water-short"], measure: "Surface temperature of planted and paved ground at 3 pm, and how much water the planting needs.", links: [["/solutions/#passive_urban_parks", "Public parks with shade, in the Solutions library"]] }),
  I(12, "usable", "Rest without losing income", "A paid heat pause for vendors and gig workers at a shaded hub next to their stalls, with lockers or watched parking for carts and goods.",
    { serves: ["whole", "reach"], hours: "day", who: ["vendors", "outdoor"], watch: ["stigma"], measure: "Rest actually taken on alert days, income those days, and goods lost to spoilage.", links: [["/rest-without-losing-income/", "Rest without losing income"]] }),
  I(13, "usable", "Spaces for care", "A feeding corner, space for older persons, private toilets, room for a wheelchair, and somewhere for animals or bicycles. Each space can be audited with the accessibility check.",
    { serves: ["whole", "fair"], hours: "both", who: ["families", "older", "disability"], watch: ["night-safety"], measure: "Answers to the accessibility check before and after changes, and who used the care corner.", links: [["/heat-and-disability/check/", "Accessibility check for cooling places and warnings"]] }),
  I(14, "usable", "Run by trusted community actors", "Self-help groups, unions, residents' associations and health workers run the spaces and keep \"buddy lists\" of isolated older persons, so the space becomes a check-in hub.",
    { serves: ["running", "fair", "night"], hours: "both", who: ["older", "disability", "vendors", "families"], watch: ["running-out"], measure: "Check-ins made on alert days, and how many people on the list were reached within a day.", links: [["/together/", "Make it work together"]] }),
  I(15, "system", "Opening tied to heat alerts", "Hours extend automatically when an alert is issued. Before the season, El Niño outlooks inform readiness, and a pre-season \"cool commons drill\" tests the whole chain.",
    { serves: ["night", "running"], hours: "both", who: ["older", "families", "disability", "homeless", "vendors", "outdoor"], watch: ["running-out"], measure: "Minutes between an alert and the extended hours starting, checked during the drill.", links: [["/el-nino-and-cities/", "El Niño and smaller cities"]] }),
  I(16, "system", "Keep the power on", "Rooftop solar and batteries on refuges, so they keep working through the blackout that comes with peak demand.",
    { serves: ["power", "running"], hours: "both", who: ["older", "disability", "families", "homeless"], watch: ["running-out"], measure: "Hours the space stayed cool during power cuts, logged through the season.", links: [["/understand/cooling-trap/", "The cooling trap"]] }),
  I(17, "system", "A running budget, not a ribbon-cutting", "Each heat action plan names an operator and a yearly running cost. Where a parametric heat-insurance payout exists (one that pays out automatically when a heat trigger is reached), it can fund extended hours.",
    { serves: ["running"], hours: "both", who: ["older", "families", "disability", "homeless", "vendors", "outdoor"], watch: ["running-out"], measure: "Whether the space opens in its second and third summer, with the same hours.", links: [["/heat-economy/who-keeps-it-running/", "Who keeps it running"], ["/paying-when-heat-strikes/insurance/", "Heat insurance"]] }),
  I(18, "system", "Counts that protect privacy", "People are counted with a clicker, with no faces and no names, plus one question at the door: \"Was it cool enough?\" Learning comes from use, not from the opening ceremony.",
    { serves: ["running", "fair"], hours: "both", who: ["older", "families", "disability", "homeless", "vendors", "outdoor"], watch: [], measure: "Daily counts by hour and the share answering yes, with no personal details kept.", links: [] }),
  I(19, "bold", "A heat timetable for the city", "In peak weeks, markets, offices and schools shift to early mornings and evenings, and night markets replace midday ones. This changes the hours of exposure, not just the places.",
    { serves: ["whole", "reach"], hours: "day", who: ["vendors", "outdoor", "families"], watch: ["night-safety"], measure: "Customers and income in the shifted hours, compared with the usual midday trade.", links: [["/market-heat/", "Heat in markets and street vending"]] }),
  I(20, "bold", "Cool-lending libraries", "Fans, cooling towels and solar fans lent like books, from the same refuges.",
    { serves: ["reach", "night", "power"], hours: "night", who: ["older", "families", "disability"], watch: ["fans-limit"], measure: "Items lent and returned, and what borrowers say helped at night.", links: [] }),
  I(21, "bold", "Shops as registered refuges", "A shop opens its cooled lobby to the public in heat-alert hours, in exchange for civic recognition, listed on the same map.",
    { serves: ["reach"], hours: "day", who: ["older", "families", "disability", "vendors"], watch: ["stigma", "ac-heat"], measure: "Shops that kept their promise on alert days, checked by a visit.", links: [] }),
];

// counts come from the data, never typed
const WORD = n => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n);
PAGE.lede = `Cooling centres can stand empty while people nearby suffer through the heat. This guide starts from what goes wrong, sets out ${WORD(PRINCIPLES.length)} design principles and ${IDEAS.length} ideas to test, and lets you sketch an experiment of your own for parks, streets, markets and public buildings.`;
PAGE.desc = `A practical masterclass on community cooling spaces for extreme heat in South and Southeast Asia: why cool rooms stand empty, the night and daytime problems in checked evidence, ${WORD(PRINCIPLES.length)} design principles, ${IDEAS.length} ideas to test in public space, risks, two pilots to propose and a tool to design your own experiment.`;

// ---------- risks to design against ----------
const RISKS = [
  { id: "ac-heat", h: "Air conditioning heats the street", text: "It pushes heat outdoors and adds to power demand, the cooling trap.", links: [["/understand/cooling-trap/", "The cooling trap"]] },
  { id: "power-out", h: "The grid fails at the peak", text: "A space that relies on air conditioning alone can turn into a hot box in a power cut.", links: [["/a-city-under-strain/", "A city under strain"]] },
  { id: "night-safety", h: "Night spaces need safety from the start", text: "Especially for women, girls and anyone sleeping alone: lighting, staff people trust, private toilets and a place to lock belongings.", links: [] },
  { id: "stigma", h: "Stigma keeps people away", text: "\"A shelter for the poor\" is avoided. Civic places open to everyone tend to be used more.", links: [] },
  { id: "displacement", h: "Greening can displace", text: "New parks can raise rents and push out the people they were meant to cool.", links: [["/loops/#greendisplace", "Greening that displaces"]] },
  { id: "running-out", h: "Opened once, never run again", text: "Without a named operator and a running budget, spaces close after the first season.", links: [["/heat-economy/who-keeps-it-running/", "Who keeps it running"]] },
  { id: "mist-humid", h: "Mist in humid heat", text: "Adding moisture to humid air can make heat harder for the body to shed.", links: [["/wet-bulb-wall/", "The wet-bulb wall"]] },
  { id: "fans-limit", h: "Fans have limits", text: "In very hot air, a fan can add heat rather than remove it, and older bodies gain little from one.", links: [] },
  { id: "water-short", h: "Water runs short", text: "Planting and basins need water in the very weeks it is scarce.", links: [["/print/cooling-dry/", "Greening where water is short"]] },
  { id: "replace", h: "A cool space is not the whole answer", text: "It supports other protection rather than replacing it. Housing retrofits, labour protection and income support still matter.", links: [["/social-protection/", "Who could help a household"]] },
];

// ---------- the experiment designer ----------
const WHO = [
  { id: "older", label: "Older persons living alone", conditions: ["household", "information", "sanitation"] },
  { id: "vendors", label: "Street vendors and market workers", conditions: ["income", "rest", "sanitation", "tenure"] },
  { id: "outdoor", label: "Outdoor and construction workers", conditions: ["income", "rest", "sanitation", "clothing"] },
  { id: "homeless", label: "People without a home", conditions: ["sanitation", "tenure", "information"] },
  { id: "families", label: "Families with infants and young children", conditions: ["household", "sanitation", "information"] },
  { id: "disability", label: "Persons with disabilities", conditions: ["household", "information", "sanitation"] },
];
const WHEN = [{ id: "day", label: "The hottest hours of the day" }, { id: "night", label: "Hot nights" }, { id: "both", label: "Day and night" }];
const CLIMATE = [{ id: "dry", label: "Hot and dry" }, { id: "humid", label: "Hot and humid" }];
const CONDITIONS = { sanitation: "Water, toilets and privacy", income: "Income that does not stop when people protect themselves", rest: "Time and a place to rest at work", tenure: "Secure tenure, or changes a household can take with it", household: "Who does the household work and care", information: "Hearing about heat in time", clothing: "Clothing people are expected to wear" };
const ALWAYS_MEASURE = ["Count people by hour with a clicker, with no names or faces.", "Ask one question at the door: \"Was it cool enough?\"", "Log the temperature inside and outside at the hottest hour and at 2 am."];
const TOOL = {
  h: "Design a cool-hours experiment",
  lede: "Choose who you are designing for, when they need cool hours, your climate and up to four ideas. The designer shows which principles your mix touches, which it leaves open, what to watch and what to measure. It gives no score: it helps you think, then test.",
  max: 4,
  nightGap: "None of the ideas chosen reaches the night. Hot nights are when informal homes stay hottest.",
  dayGap: "None of the ideas chosen reaches the hottest hours of the day.",
  fitNote: "was not sketched with this group in mind. Check it with them before you test it.",
  open: "Principles your mix leaves open, with a question for each",
  touched: "Principles your mix touches",
  watch: "Risks to watch",
  conditions: "Conditions to check with the people you are designing for",
  measure: "What to measure",
  empty: "Choose at least one idea to see your experiment.",
  noscript: "This designer needs JavaScript. Every idea below lists the principles it serves, the risks to watch and what to measure.",
  print: "Print the experiment",
  copy: "Copy as text",
  copied: "Copied",
  copyFail: "Copy did not work. Select the text and copy it instead.",
  note: "Choices stay in this page's address, so you can share or bookmark your sketch. Nothing is sent anywhere.",
};

// ---------- two pilots to propose (proposals, not plans in place) ----------
const PILOTS = [
  { id: "night", h: "Cool nights in one ward", where: "A city with hot nights and existing shelters, such as Ahmedabad or Delhi.",
    steps: ["Cool the roof first: passive retrofits on night shelters and a sample of homes, starting with ventilation and reflective coatings.", "A staffed overnight refuge on alert nights, reached by referral from health workers, with a women's area and a place to lock belongings, on the pattern of Hong Kong and Seoul.", "A check-in list for older persons living alone, run from the refuge."],
    measure: "Indoor night temperature with simple loggers, who used the refuge and who stayed home and why, and next-day symptoms people report.", ideas: [3, 8, 14, 15] },
  { id: "day", h: "Shade where the work is", where: "One vending zone or labour hub, such as a Delhi market or a Bengaluru hiring point.",
    steps: ["A shaded rest point inside the market: ventilation, a ceiling fan, water, a toilet and watched storage for goods and carts.", "Rest rotations agreed with vendors' committees, on the rest, shade and water pattern.", "A small payment on alert days, so the pause does not cost a day's earnings, on the pattern of SEWA's heat payments."],
    measure: "Hours lost, rest actually taken, income on alert days, symptoms and spoilage.", ideas: [12, 5, 10, 17] },
];
const PILOT_NOTE = "Proposals for city teams and community organisations to consider, not plans in place. They draw on the evidence above; none has been tested in this form.";

const GAPS = [
  "No Asian cooling-centre programme with published health outcomes was found. Counts of places opened stand in for evaluation.",
  "Few cities publish who used a space, who did not, and why.",
  "Use of night refuges in Asia is barely published; the district figure above is self-reported.",
  "No study from Bangladesh on vendors or night refuges was found.",
  "The strongest outcome evidence on rest, shade and water comes from Central America, so it shows a pattern, not proof for Asian markets.",
];
const LIMITS = [
  "This guide draws on a targeted reading of evidence, not a systematic review. A line appears only where the source's own words were found.",
  "Figures stay in their source's frame: one city's season, one trial, one survey. None is added to another or read as a trend for the region.",
  "The principles, ideas, risks and pilots are Common Shade's own reading and proposals. They are not tested measures, and nothing here is medical advice.",
  "Cities and programmes are examples, not a ranking.",
];
const LINKS = [["/cooling-options/", "Cooling options by place"], ["/solutions/", "Solutions library"], ["/living-knowledge/", "Living Knowledge"], ["/plan/", "Plan a response"], ["/market-heat/", "Heat in markets and street vending"], ["/heat-and-disability/", "Disability and extreme heat"]];

const EVIDENCE = [
  { id: "open", h: "When cool places open, and when people need them", lede: "Most cooling centres keep the hours of the building they sit in. A few cities have started to open at night.", list: OPEN },
  { id: "night", h: "The night problem", lede: "Hot nights add deaths of their own, and informal homes hold their heat after dark. The night lever is mostly at home, with a staffed bed for people who have no home to cool.", list: NIGHT },
  { id: "day", h: "The daytime livelihood problem", lede: "A fixed centre asks workers for what they cannot give. Shade and rest brought to the work, and money for the pause, have stronger support.", list: DAY },
  { id: "public", h: "Public space as a network", lede: "Parks, temples, water points and camps can join indoor centres into a network of lighter refuges.", list: PUBLIC },
];
const ALL = () => [...RELIEF, ...EVIDENCE.flatMap(e => e.list)];
function heldBack() { return ALL().filter(c => !ok(c)).map(c => `${c.src[0]}: ${c.terms.join(" + ")}`); }
function termsBySource() { const o = {}; ALL().forEach(c => c.src.forEach(s => { (o[s] = o[s] || []).push(...c.terms); })); return o; }
// the data the experiment designer reads in the browser and in the check
function toolData() {
  return { principles: PRINCIPLES.map(({ id, h, ask }) => ({ id, h, ask })), ideas: IDEAS.map(({ n, id, fam, h, serves, hours, who, watch, measure, climate }) => ({ n, id, fam, h, serves, hours, who, watch, measure, climate: climate || null })),
    risks: RISKS.map(({ id, h, text }) => ({ id, h, text })), who: WHO, when: WHEN, climate: CLIMATE, conditions: CONDITIONS, always: ALWAYS_MEASURE, words: TOOL, families: FAMILIES };
}

function md(site = SITE) {
  const lines = l => gate(l).shown.map(c => `- ${c.text}`);
  const link = l => l.length ? ` See: ${l.map(([u, x]) => `${x} ${site}${u}`).join("; ")}` : "";
  return [`## ${PAGE.title}`, `${site}/${PAGE.slug}/`, PAGE.lede,
    "The question underneath:", QUESTION.obvious, QUESTION.real, ...lines(RELIEF), ...QUESTION.why.map(([t]) => `- ${t}`), QUESTION.target,
    ...EVIDENCE.flatMap(e => { const sh = lines(e.list); return sh.length ? [`${e.h}:`, e.lede, ...sh] : []; }),
    `${PRINCIPLES.length} design principles (Common Shade's reading):`, ...PRINCIPLES.map((p, i) => `${i + 1}. ${p.h}. ${p.text} Ask: ${p.ask}`),
    "Ideas to test (proposals, not proven measures):", ...FAMILIES.flatMap(f => [`${f.h}:`, ...IDEAS.filter(x => x.fam === f.id).map(x => `${x.n}. ${x.h}. ${x.text} Measure: ${x.measure}${link(x.links)}`)]),
    "Risks to design against:", ...RISKS.map(r => `- ${r.h}. ${r.text}`),
    `Two pilots to propose. ${PILOT_NOTE}`, ...PILOTS.map(p => `- ${p.h}. ${p.where} ${p.steps.join(" ")} Measure: ${p.measure}`),
    "What is not known yet:", ...GAPS.map(t => `- ${t}`), "Limits:", ...LIMITS.map(t => `- ${t}`)].join("\n");
}

module.exports = { WORD, PAGE, SOURCES, EARLIER, RELIEF, OPEN, NIGHT, DAY, PUBLIC, EVIDENCE, HOURS, QUESTION, PRINCIPLES, FAMILIES, IDEAS, RISKS, WHO, WHEN, CLIMATE, CONDITIONS, ALWAYS_MEASURE, TOOL, PILOTS, PILOT_NOTE, GAPS, LIMITS, LINKS, ALL, ok, via, gate, heldBack, termsBySource, toolData, md, SITE };
