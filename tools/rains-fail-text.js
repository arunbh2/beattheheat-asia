// The words and the registry behind /when-the-rains-fail/, its two child pages and five printed sheets
// (tools/build-rains-fail.js), shared with llms-full.txt. `ev` names a line in research/2026-12/rains-fail/claims.js; the
// builder drops a line whose words the source check did not find. Seasons, families and villages here are made up, and the
// pages say so. "Family", "household", "upper hamlet" and the ids (ex-*) are the same in every example.
"use strict";
const URL = "/when-the-rains-fail/";
const PAGE = {
  title: "When the rains fail", desc: "What changed first: the rain, the water, the crops, or what a family could afford? A guide to following a dry season without assuming that drought explains it all.",
  eyebrow: "Land, water and livelihoods", lede: "The rain has returned. Why is the family still selling animals?",
  open: "Rain can come back in a week. A crop takes a season, a herd takes years, and a loan has its own dates. So it helps to keep three questions apart, and to leave room for the answer to be something other than drought.",
  go: "Understand what changed", ask: "Ask a better question", field: "Plan a visit",
  know: "Already know the problem?", straight: [["/when-the-rains-fail/cluster-plan/", "Plan a village meeting"], ["/when-the-rains-fail/who-can-act/", "Money or feed is late"], ["/plan/will-it-work-here/", "Test a tank, store or pump"], ["/when-the-rains-fail/recovery/", "Check who still goes without"]]
};
// ---- three layers ----
const LAYERS = { h: "Three things that can change at different times", lede: "They often get one name: drought. Each has its own clock, and each is checked in a different way.", items: [
  { h: "The weather", t: "How much rain fell, when it fell, and how hot and dry the air was.", clock: "Days to months", look: "A rain gauge record by week, not only the season’s total.", ev: ["depart"] },
  { h: "Water and crops", t: "What stayed in the soil, the tank and the well, and what the crop and the grass did with it.", clock: "Weeks to years", look: "The field, the well level and the feed store, on a date you can name.", ev: ["krishna", "hydro"] },
  { h: "What the family could afford to do", t: "Whether they had savings, feed, paid work or a fair loan while they waited.", clock: "Months to years", look: "What was sold, spent or borrowed, told by the people who decided.", ev: ["milk", "jobs"] }
], then: "The first can be over while the third is still going on. That is one possible answer to the question at the top. A planned sale, a wedding, an illness or a better price is another." };
// ---- kinds of drought ----
const KINDS = { h: "Eight things people may mean by “drought”", lede: "Two people can both be right and still disagree, because they are looking at different things over different times.", cols: ["What it means", "What is looked at, and over how long", "What it can’t tell you alone"], rows: [
  ["dry-spell", "A dry spell", "Weekly rain against that week’s normal, three or four weeks in a row", "Whether the crop was at a stage where it mattered", ["spell"]],
  ["departure", "Less rain than normal", "Total rain against the normal for the same dates, from at least 30 years of records", "When the rain fell. Two seasons with the same total can be very different", ["depart", "imd"]],
  ["soil", "Dry soil at the wrong time", "Soil moisture and the look of the crop, week by week", "What the family earned, or whether they had irrigation", []],
  ["hydro", "Low rivers, tanks and reservoirs", "Water levels and flow, over months", "Who is allowed to draw the water that is left", ["hydro"]],
  ["ground", "Low groundwater", "Well depth on the same dates each year, over years", "Whether one family’s well works, or who can pay to pump", ["lag", "gwState"]],
  ["ecological", "Stress on grazing land, forest or wetland", "Plants, animals and water across a landscape, over seasons", "Which uses people have already given up", []],
  ["socio", "People going without", "Feed prices, wages, drinking water, meals, movement for work", "That the weather caused it. Prices and wages move for other reasons too", ["social", "impacts"]],
  ["official", "An official declaration", "A government order for named areas, with a date", "How one village is doing, whether help arrived, or that places left out are fine", ["validity"]]
], one: "One reading never settles it. A low season total, on its own, can’t say which villages are in difficulty or who qualifies for help.", heat: "Heat belongs in this picture. Hot, dry air takes more water from soil, ponds, plants and animals, so a normal amount of rain can stretch less far. How much of a loss in one place came from heat, and how much from late rain, takes measurements made there. This page doesn’t guess.", indices: ["indices", "slow"] };
// ---- two made-up seasons, the same total ----
const W = (weeks, x) => Object.assign({ from: "06-01", to: "09-27", unit: "mm a week", weeks }, x);
const NORMAL = W([20, 30, 40, 45, 50, 50, 50, 50, 45, 45, 40, 40, 35, 30, 25, 15, 10], { id: "ex-normal" });
const SEASONS = [
  W([15, 35, 45, 40, 55, 50, 45, 55, 40, 50, 45, 35, 40, 30, 20, 15, 5], { id: "ex-steady", name: "The steady season", say: "Rain arrives on time and keeps coming, a little each week." }),
  W([0, 5, 20, 60, 75, 70, 10, 5, 10, 5, 30, 85, 95, 70, 50, 20, 10], { id: "ex-broken", name: "The broken season", say: "Rain comes late, stops for four weeks while the crop is flowering, then pours at the end." })
];
const TIME = { h: "Same rain, two different years", lede: "Both seasons below are made up. Over the same 17 weeks they bring exactly the same amount of rain. Follow each one through the year and see where they part.",
  sum: "Each season adds up to {mm} mm, the same as the made-up normal. On paper, neither had a rain shortage.", spell: "In the broken season, weeks {from} to {to} each had less than half their normal rain. By the national manual’s description that is a dry spell, inside a season with a normal total.",
  not: "These numbers are here to teach. They don’t predict a harvest, and a real field depends on its soil, seed and water.",
  steps: [
    ["Before sowing", "April to May", "Seed and fertiliser are bought. Some of it is on credit.", "The same. Nobody knows yet how the year will go.", "What was bought, and what was borrowed for it?"],
    ["The rains arrive", "June", "Sowing is on time.", "Sowing waits, or the first seed dies and is bought again.", "Did anyone sow twice?"],
    ["The middle of the season", "July to August", "The crop flowers with damp soil under it.", "Four dry weeks. An irrigated field may come through. A field that relies on rain may not.", "What did the field look like in week 9, and was there water to give it?"],
    ["Harvest", "September to October", "An ordinary harvest, and straw to store.", "Heavy rain on a thin crop. The tank fills, but the straw is poor.", "What was the harvest, and who was hired to bring it in?"],
    ["The lean months", "February to May", "Straw and savings last, if prices hold.", "Feed runs short and costs more. An animal may be sold, though it is months since the dry weeks.", "What did feed cost in January, and compared with when?"],
    ["The next planting", "June", "Seed is bought from last year’s earnings.", "The rain may be good. The loan is still there, and so is the smaller herd.", "What is still owed, and what was sold that can’t be bought back?"]
  ],
  pickH: "Which one thing would you check?", pick: "Choose one. See whether it could tell these two years apart.", yes: "Yes, this could tell them apart.", no: "No, this looks the same in both.", part: "Only partly.",
  checks: [
    ["total", "The season’s total rain", "no", "Both years show {mm} mm. If this were the only record, nothing would seem to have happened."],
    ["weekly", "Rain week by week", "yes", "The four dry weeks show up at once. It still doesn’t show what they did to the crop."],
    ["soil", "The soil and the crop in week 9", "yes", "Damp and flowering in one year, dry and wilting in the other, unless the field was watered."],
    ["tank", "The tank in October", "no", "Late heavy rain can fill a tank as well as steady rain can. A full tank says little about the crop."],
    ["feed", "The price of feed in January", "part", "It may be higher after the broken season. Traders, transport and other districts’ harvests move it too."],
    ["owed", "What is owed at the next sowing", "part", "It may be more after the broken season. A wedding, an illness or a new pump can do the same."]
  ] };
// ---- from the weather to next season ----
const LINKS = { h: "From dry weather to next season, one link at a time", lede: "Each link below can hold, and each can break. If something on your list isn’t true here, choose it and the link goes. What comes after may still have happened, for another reason.",
  askH: "Is any of this true here?", clear: "Start again", states: { may: "This may follow", broken: "Not here, from what you chose", other: "If this happened, look for another reason too" },
  allGone: "Then a lack of rain may not be the reason. Start from what the family has seen, and leave drought out of the first question.",
  items: [
    { id: "rain-soil", from: "Less rain, or badly timed", to: "Dry soil", how: "Soil holds only so much. After some weeks without rain, roots can’t reach what is left. Hot, dry air empties it faster.", scope: "Fields that rely on rain, most of all on thin or sandy soil.", alt: "Fast run-off from bare ground, or a field that drains quickly.", ev: ["spell"], check: ["Which weeks were dry, and what was in the field then?", "The person who farms it"] },
    { id: "soil-crop", from: "Dry soil", to: "A smaller crop", how: "Many crops can lose most if they go dry while flowering or filling grain.", scope: "Depends on the crop, the variety and the week.", alt: "Pests, poor seed, hail, or not enough hands at the right time.", ev: ["later"], check: ["When was it sown, and at what stage did it go dry?", "The farmer, or the farm science centre for the district"] },
    { id: "crop-feed", from: "A smaller crop", to: "Less feed", how: "Straw and stalks are winter feed. A thin crop leaves less, and grazing land may be bare too.", scope: "Homes that feed animals from their own fields or shared grazing.", alt: "Residue sold, burnt or ploughed in, or grazing land closed or built on.", ev: ["later", "social"], check: ["How many months of feed were stored, and what does it cost to buy now?", "Whoever feeds the animals"] },
    { id: "feed-animals", from: "Less feed", to: "Animals sold", how: "Selling one animal can pay for feeding the others, or for food. When many sell at once, prices may drop.", scope: "Homes with animals and few other savings.", alt: "A planned sale, an old or sick animal, a festival price, or nobody at home to do the herding.", ev: ["milk", "impacts"], check: ["Was this sale planned? What did the money pay for?", "The people who decided, and whoever cared for the animal"] },
    { id: "animals-income", from: "Animals sold", to: "Less to live on later", how: "The sale brings cash once. Milk, dung, ploughing and calves may stop.", scope: "Homes where the animal earned something week to week.", alt: "Income may have dropped because wages or crop prices did.", ev: ["milk"], check: ["What did the animal bring in, in money or in kind?", "Whoever did the milking and selling"] },
    { id: "income-loan", from: "Less to live on later", to: "Borrowing", how: "Food, school costs, seed and treatment often can’t wait. Some homes borrow, some cut back, some go away to work.", scope: "Homes without savings or help from relatives. Terms differ a great deal.", alt: "Borrowing also rises in good years, to plant more. A loan isn’t proof of trouble.", ev: ["debt", "lenders"], check: ["What was the loan for, and did it start before the dry weeks?", "Only the borrower, and only if they want to say"] },
    { id: "loan-next", from: "Borrowing", to: "A harder next season", how: "Repayments may fall due at sowing, when seed is needed. Good rain doesn’t change the date.", scope: "Loans due before the next harvest, or tied to selling to the lender.", alt: "The next season may be hard for its own reasons: prices, illness, or new dry weeks.", ev: ["impacts", "jobs"], check: ["What falls due before the next harvest?", "The borrower, or a trusted adviser they choose"] }
  ],
  reasons: [
    { id: "rain", link: "rain-soil", t: "The rain was near normal, week by week" },
    { id: "irrigated", link: "rain-soil", t: "The field had water from a well or canal that kept working" },
    { id: "calendar", link: "soil-crop", t: "The crop was sown at another time, or needs little water" },
    { id: "bought", link: "crop-feed", t: "Feed comes from somewhere else" },
    { id: "planned", link: "feed-animals", t: "The sale was planned" },
    { id: "nocash", link: "animals-income", t: "The animal wasn’t earning" },
    { id: "noloan", link: "income-loan", t: "Nobody had to borrow" },
    { id: "terms", link: "loan-next", t: "Nothing is due before the next harvest" }
  ] };
// ---- what is left when the rain is back ----
const LAST = { h: "When the rain comes back", lede: "Rain can end the dry weeks. These may still be there.", items: [
  { id: "sky", t: "Dry, cracked topsoil", lasts: false }, { id: "herd", t: "A smaller herd", lasts: true }, { id: "loan", t: "A loan, with dates of its own", lasts: true }, { id: "well", t: "A well that fills slowly, or only for some", lasts: true }, { id: "away", t: "Someone still away, working off an advance", lasts: true }, { id: "school", t: "School or a course that was dropped", lasts: true } ],
  p: "So “has it rained?” and “has the family recovered?” are two questions. Ask both, and write down the date of each answer." };
// ---- one made-up village ----
const VILLAGE = { h: "One made-up village, four moments", lede: "Two hamlets, one tank, animals and fields that both need it, day work nearby, and a group of women who dry and sell food. It isn’t a real place. See what each new fact changes.", rows: [
  ["ex-1", "Four dry weeks in August", "A family in the upper hamlet sells a goat early.", "“They are drought victims, so they qualify for help.”", "Ask what feed cost that month and whether the sale was planned. Who qualifies is for the scheme’s own office to say."],
  ["ex-2", "The tank is restored", "It holds water again by October.", "“The village has water now.”", "The pipe and the path reach only the lower hamlet. Ask who fills a pot there, who is turned away and who pays for repairs."],
  ["ex-3", "Good rain the next June", "Fields are green in both hamlets.", "“The drought is over, so things are back to normal.”", "Last year’s loan falls due at sowing. Ask what is still owed, if people want to say."],
  ["ex-4", "Orders for dried food go up", "The women’s group earns more.", "“The group has solved it.”", "The work is done at midday beside the driers, on top of fetching water. Ask who rests, who is paid, and who isn’t in the group."]
], cols: ["What happens", "What people see", "An easy conclusion", "What to find out first"] };
// ---- ask a better question (when the conversation page is off, these stay) ----
const ASK = { h: "Ask a better question", lede: "“Was there a drought?” often gets a yes, and little else. These get further. Anyone can say “I’d rather not answer”.", qs: [
  ["What did you notice first, and when?", "It leaves room for something other than rain."], ["What did you do that you wouldn’t do in an ordinary year?", "A planned sale and a forced one look the same from outside."], ["What has come back since the rain, and what hasn’t?", "It keeps the weather and the family’s position apart."], ["Who would tell this differently?", "The person who fetches the water may not be the person who answers the door."] ],
  wic: "Talking with one person about their own home?", wicL: "Use the short conversation guide", wicW: "Nothing from this page goes with you." };
const ROUTES = { h: "Where to go from here", items: [
  { t: "How a household makes a living", p: "When one source of income goes, what else can the family rely on?", u: URL + "making-a-living/" },
  { t: "Maharashtra: what can we establish about a place?", p: "Drought orders and local rule across eleven districts, with what each record leaves out.", u: URL + "maharashtra/" },
  { t: "Will it work here?", p: "A tank, a fodder bank, a women’s food business or a solar pump: what has to be true first?", u: "/plan/will-it-work-here/" },
  { t: "Can the money reach the right people in time?", p: "Follow a made-up family through two dry seasons, and see what one late payment does.", u: URL + "money-in-time/" },
  { t: "Who can act?", p: "Which part is missing, which office to ask, and what paper shows that help arrived.", u: URL + "who-can-act/" },
  { t: "What can we agree today?", p: "One village problem, one next step, and what to leave out of the plan for now.", u: URL + "cluster-plan/" },
  { t: "Who is still going without?", p: "The bill is paid and the work is done. Count again, hamlet by hamlet.", u: URL + "recovery/" },
  { t: "A farm between two rains", p: "Prepare a visit about one farm or a shared pond.", u: "/cities/land-water-and-heat/#farm-dry-spell" },
  { t: "Food, seeds and cold chains", p: "How heat moves from the field to the plate.", u: "/understand/food-and-agriculture/" } ] };
const EV = { h: "What this rests on", lede: "Each line gives where it was studied and what it can’t show. The seasons, village and families on this page are made up, and no source is about them.", limit: "Keep in mind",
  gapsH: "What we didn’t find", gaps: ["Studies that follow Indian families for several years after a drought to see when herds, savings and schooling recover.", "A checked figure for how much of a household’s loss came from heat and how much from missing rain.", "Accounts from landless families and people with disabilities about droughts in the areas on these pages."] };

// ==== 7A.2 ====
const LIVING = {
  url: URL + "making-a-living/", title: "How a household makes a living", desc: "A seasonal calendar of cash, food, feed, credit, work and care for three made-up families, and what happens when two sources of income lean on the same thing.",
  eyebrow: "When the rains fail", lede: "When one source of income fails, what else can the family rely on?",
  open: "Most families put a living together from several things, and not all of them are money. Two sources that look separate may lean on the same well, the same buyer or the same person’s time. This page helps a group see that, without asking anyone to show what they earn.",
  not: "It isn’t a survey or a test for a scheme. Nothing you choose is kept, sent or added up, and it goes when you leave the page.",
  calH: "Three made-up families, one year", calLede: "Choose a family. The calendar can start in whichever month your year does.", start: "The year starts in", famL: "Family",
  notTold: "Not told", notToldP: "“Not told” is a full answer. It isn’t a zero, and the conversation can go on without it.",
  leanH: "What do these have in common?", leanLede: "Each line is a guess about this family. Did it really happen? If you say no, only that one goes.", yes: "Yes, it happened", no: "No", dk: "Not sure", undo: "Put them all back",
  leanHow: "leans on", none: "Nothing left in common, from what you chose. The sources may still go wrong one at a time.", two: "If this goes, these go together:", copy: "Copy what’s on screen", copied: "Copied", copyNo: "Copying didn’t work here. Printing the page will.", print: "Print",
  ownH: "Who owns it, who uses it, who decides?", ownLede: "The name on a paper is one answer. Ask about the other four as well.", ownCols: ["What", "On paper", "Who uses it", "Who decides", "Who does the work", "Who isn’t in the meeting"]
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// six two-month columns, June first; a reader's calendar can start with any of them
const COLS = [["Jun", "Jul"], ["Aug", "Sep"], ["Oct", "Nov"], ["Dec", "Jan"], ["Feb", "Mar"], ["Apr", "May"]];
const ROWS = [["cash", "Cash"], ["food", "Food"], ["feed", "Animal feed"], ["credit", "Borrowing"], ["work", "Paid and own work"], ["care", "Care and housework"]];
const NT = "Not told", D0 = "None spoken of";
const FAMILIES = [
  { id: "fam-field", name: "A small rain-fed farm with animals", who: "Two adults, a grandmother, two children, one cow and four goats.",
    cal: { cash: ["Milk", "Milk, day wages", "Crop sold", "Milk, a goat sold", "Milk", "Little"], food: ["Last year’s grain", "Bought, vegetables", "Own grain", "Own grain", "Own grain", "Bought"], feed: ["New grass", "Grass", "Straw stored", "Straw", "Straw runs low", "Bought, or animals walked further"], credit: ["Seed on credit", NT, "Seller paid back", D0, D0, NT], work: ["Sowing", "Weeding, neighbours’ fields", "Harvest", "Threshing, repairs", "Day wages", "Few days’ work"], care: ["Meals to the field", "A sick child, a clinic trip", "Long harvest days", "Firewood", "Water from further away", "Water twice a day, in the heat"] },
    sources: [{ id: "crop", t: "The crop" }, { id: "milk", t: "Milk and goats" }, { id: "wages", t: "Day wages on nearby farms" }, { id: "shop", t: "Goods on credit from the seed seller" }],
    deps: [{ id: "rain", t: "The same rains", on: ["crop", "milk", "wages"], ask: "Did the crop, the grass and the neighbours’ work all drop in the same season?" }, { id: "seller", t: "One seller, who also buys the crop", on: ["crop", "shop"], ask: "Could they sell to someone else while they owed money?" }, { id: "time", t: "One person’s time", on: ["milk", "wages"], ask: "When water took longer, who gave up paid work or the animals?" }],
    counter: "The goat in December may have been raised to be sold then. A yearly sale at a good price is a plan, not a sign of trouble.",
    own: [["Two acres of land", "The grandfather, who has died", "The couple", "Two accounts: he says both, she says his brother", "Both, and hired help at harvest", "She wasn’t told about the last one"], ["Cow and goats", "No paper", "The household", "She sells milk, he sells animals", "She and the older child", "The child who herds"]],
    miss: "The older child, who herds in the afternoon and wasn’t asked." },
  { id: "fam-forest", name: "Day wages and forest produce, no land", who: "Three adults and a baby. No land in anyone’s name.",
    cal: { cash: ["Farm wages", "Farm wages", "Harvest wages", "Building work", "Flowers and seeds from the forest", "Leaf season"], food: ["Ration, bought", "Ration, wild greens", "Paid partly in grain", "Ration, bought", "Ration, forest fruit", "Ration, bought"], feed: [D0, D0, D0, D0, D0, D0], credit: ["From the shop", "From the shop", "Part paid back", NT, D0, "Paid back after the leaf season"], work: ["Transplanting", "Weeding", "Harvest", "Away on a site", "Gathering before sunrise", "Picking and tying leaves, in the heat"], care: ["Baby carried to the field", "Baby left with a neighbour", "Long days", "One adult at home with everything", "Water and firewood", "Water, and a sick relative"] },
    sources: [{ id: "farm", t: "Farm wages" }, { id: "forest", t: "Forest produce" }, { id: "site", t: "Building work" }, { id: "grain", t: "Grain paid as wages" }],
    deps: [{ id: "farms", t: "The same few farms", on: ["farm", "grain"], ask: "When those farms hired fewer people, did the grain stop too?" }, { id: "heat", t: "Hours that are cool enough to work", on: ["forest", "site", "farm"], ask: "Were hours cut short by heat, or by something else?" }, { id: "access", t: "Being allowed into the forest", on: ["forest"], ask: "Who said yes, for which months, and is it written down?" }],
    counter: "The forest months may be this family’s best earnings, not a last resort. Ask before calling it coping.",
    own: [["Leaves and flowers", "Depends on local rules and titles", "Whoever gathers", NT, "Mostly the two women", "People away on the site"], ["The room they live in", "Someone else’s name", "The three adults", "The owner", "The adults", "Tenants weren’t invited"]],
    miss: "The adult away on the building site, and the neighbour who minds the baby." },
  { id: "fam-group", name: "A woman’s food business and seasonal migration", who: "A woman who dries and sells food with a group, her mother-in-law, and a husband away for part of the year.",
    cal: { cash: ["Sales, slow", "Festival orders", "Festival orders", "Money sent home", "Money sent home", "Best drying months"], food: ["Bought", "Bought, garden", "Bought", "Bought", "Garden", "Bought"], feed: [D0, D0, D0, D0, D0, D0], credit: ["Group loan", "Repaid weekly", "Husband’s advance", "Advance worked off", "Advance worked off", NT], work: ["Rain stops drying", "Packing", "Packing; he leaves", "He is away", "He is away", "Drying at midday; he returns"], care: ["Mother-in-law’s medicine", "School starts", "She does both jobs", "She does both jobs", "She does both jobs", "Water, and visitors"] },
    sources: [{ id: "food", t: "Dried food" }, { id: "sent", t: "Money sent home" }, { id: "loan", t: "The group’s loan" }, { id: "garden", t: "The kitchen garden" }],
    deps: [{ id: "water", t: "One tap", on: ["food", "garden"], ask: "On days without water, did both stop?" }, { id: "her", t: "Her hours", on: ["food", "garden", "loan"], ask: "Who does the work when she or her mother-in-law is ill?" }, { id: "buyer", t: "One buyer", on: ["food", "loan"], ask: "Is there another buyer if this one stops?" }],
    counter: "He may go every year, whatever the rain does, because the pay is better there. Going away isn’t always forced.",
    own: [["Driers and stock", "The group", "Eight members", "The group, by vote", "She and two others, most days", "Women who couldn’t pay the joining fee"], ["Money sent home", "His account", "The household", "Two accounts: he says she decides, she says they phone first", "He earns it, she budgets", "His mother"]],
    miss: "Women who wanted to join the group and couldn’t." }
];
const TALK = { h: "Talk it through together, in 20 minutes", lede: "For a group of about six to ten people who know the area. Use a made-up family, never one in the room.", mins: [
  [2, "Say what this is", "It’s for learning. It doesn’t decide who gets help, nobody writes down names, and anyone can pass or leave."],
  [4, "Fill in one season", "Pick the season people here remember best and use its local name. What came in, in cash or kind? Who did the unpaid work?"],
  [5, "Find what they share", "Point to two sources. What do both need? Ask “did that really happen here?” and cross it out if not."],
  [4, "Give the opposite case", "When was going away, or selling an animal, a good plan? Leave both stories on the paper."],
  [3, "Whose account is missing?", "Go through the list below and agree how to reach one person."],
  [2, "Choose one thing to find out", "Write the question, who could answer, and when you’ll look again."] ],
  missH: "Whose account is missing?", miss: ["Whoever fetches water or feeds the animals", "Someone with no land, or renting", "A person who is away for work", "An older person", "A person with a disability", "A young person who works or herds", "Someone who has argued with the people here"],
  altH: "For people who can’t come", alt: ["Visit at a time they choose, or phone.", "Ask the same questions one to one, away from anyone who might answer for them.", "Read the sheet aloud, or use stones and leaves on the ground in place of writing.", "Keep an interpreter or a carer’s words apart from the person’s own.", "If two people disagree, write both down. Don’t pick a winner."] };
const COMMONS = { h: "Shared land, forest and water", lede: "Here a family’s living rests on rules as well as rain. These are questions to take to the people who hold the rules. This page can’t say who has a right to what.", qs: [
  ["Is this a Scheduled Area?", "In parts of some districts village assemblies have particular powers under a law known as PESA. Ask the block office for the notification, and the assembly how it works in practice.", ["sched"]],
  ["Is there a forest title, and what does it cover?", "It can belong to a person or a community. Ask to hear what it covers, for which months and uses. Nobody needs to hand over a document.", ["fra", "fraNot"]],
  ["Is the community on the national list for particular support?", "It is an administrative list, and communities may use other names for themselves. Belonging to a tribe doesn’t show that someone is poor, or that they qualify for a scheme.", ["pvtg"]],
  ["Who makes the rules for the pond or grazing land?", "Ask who was there when they were made, who lost a use, and where a complaint goes.", []] ],
  care: "Don’t map or publish where a small community lives, gathers or keeps things. Ask whether they want to be written about at all." };
const LEV = { h: "What studies add", keys: ["milk", "jobs", "migrate", "planned", "advance", "debt", "lenders", "care", "ntfp", "tendu", "korchi"], gapsH: "Where the evidence is thin", gaps: ["Three studies here use national surveys, one of them from 2007-08. They can’t describe one village today.", "Unpaid care in drought years: one study of eight villages.", "People with disabilities and older people: nothing in these sources.", "Families without land who neither gather nor migrate: nothing in these sources."] };

// ==== 7A.3 ====
const MH = {
  url: URL + "maharashtra/", title: "Maharashtra: what can we establish about a place?", desc: "What public records say about drought orders and Scheduled Areas in the talukas of eleven districts, and what still has to be asked there.",
  eyebrow: "When the rains fail", lede: "Drought orders and local rule across eleven districts, with what each record leaves out.",
  open: "A taluka on a list isn’t a village in trouble, and a taluka that isn’t on it may still be in trouble. Records say which office wrote what, about which area, on which date. The rest is asked on the ground.",
  not: "This isn’t a list of places that qualify for anything. It is in alphabetical order and nothing is scored.",
  tabH: "Look up a taluka", tabLede: "The table shows what the orders read say on the date you choose.", asks: [["", "Everything here", ""], ["order", "Does a drought order name it?", "An order names a taluka. It doesn’t say which villages or families were affected."], ["area", "Is it a Scheduled Area?", "This is a legal area. It says which rules to ask about, not who needs help."]],
  f: { ask: "What do you want to know?", q: "Taluka or district", d: "District", all: "All eleven", date: "On this date", s: "Drought order", sAll: "Any", area: "Scheduled Area" },
  cols: ["Taluka", "Drought order, kharif 2026", "Scheduled Area"],
  st: { named: "Named, order of {date}", old: "Named on {date}, over six months earlier. Do not assume a past declaration remains active.", none: "Status not verified for this period.", date: "Enter a date" },
  stF: { named: "Named, within six months", old: "Named, over six months ago", none: "Not verified" }, area: { whole: "Whole taluka", part: "Part of it", none: "Not on the list" },
  count: "{n} of {all} talukas", empty: "No taluka matches. Try another spelling, or clear the search.", clear: "Clear",
  says: ["What records say", "What remains unknown", "Who could check"],
  gwH: "Groundwater: the state figure, and why talukas are blank", gwP: "The national report gives figures for each taluka, but its cover says “For Official Use Only”. We found no permission to copy them, so they aren’t here. You can read it where the state’s groundwater agency publishes it, or ask that agency about one well or taluka.", gwLink: '<a class="wtr-pdf" href="https://gsda.maharashtra.gov.in/wp-content/uploads/2025/11/Maharashtra-GWRE-2024.pdf" target="_blank" rel="noopener noreferrer">The report on the state agency’s own site (PDF)<span class="visually-hidden"> (opens in a new tab)</span></a>',
  ordH: "The orders behind it", ordLede: "The state names talukas by order, and later orders add to earlier ones. We read these five in full, in Marathi.", ordMiss: "They mention others, dated {list}, that we didn’t find. So a blank in the table means “Status not verified for this period.” It never means there was no drought.",
  ordNote: "An order opens a list of measures, such as relief on farm-loan recovery, power bills and exam fees, tankers and fodder. Whether each one reached a village is a question for that village.",
  same: { h: "Names that are easy to mix up", items: ["Akola, Nanded, Jalgaon, Nashik, Dhule, Amravati, Yavatmal, Nandurbar, Palghar, Chandrapur and Gadchiroli are each a district, a taluka and a town. The town’s water supply, the taluka’s wells and the district’s average are three different things.", "Nandgaon in Nashik isn’t Nandgaon Khandeshwar in Amravati. There is a Malegaon in Nashik and another in Washim.", "Jalgaon Jamod is in Buldhana district, not Jalgaon.", "Palghar became a district in 2014. Older figures for its talukas sit under Thane."] },
  relH: "Five maps that don’t line up", relLede: "Each of these divides the same ground in its own way. Write down which one a fact belongs to.", rel: [
    ["Administrative", "District, taluka, village", "Orders, census figures, most budgets", "A village can move to a new taluka or district"],
    ["Local government", "Gram Panchayat, and the village assembly", "Decisions, shared land, works", "One Panchayat may cover several hamlets, not equally"],
    ["Water", "Watershed and aquifer", "Where rain runs and where wells draw from", "Crosses taluka lines. Wells in one taluka may draw on two"],
    ["A thing", "This tank, this borewell", "Its owner, operator, repairs and running costs", "Being built isn’t the same as working"],
    ["A service", "Tanker route, ration shop, farm advice", "Who is reached, on which days", "Reaching a taluka isn’t reaching each hamlet. A city’s service may stop at its edge"] ], relCols: ["Map", "Its units", "What it is used for", "Where it slips"],
  traceH: "One landscape, read more closely", traceLede: "Akkalkuwa and Akrani, in the Satpura hills of Nandurbar. No village is named here, and people who live there haven’t reviewed this.",
  trace: [
    { h: "Drought order", says: "Both talukas are named in the order of 25 September 2026.", keys: ["grSep"], unk: "Which villages were short of what, and which of the listed measures arrived.", who: "The taluka office for the measures. Village assemblies for what arrived." },
    { h: "Groundwater", says: "Only a state average is openly published: just over half of what can be drawn in a year is drawn.", keys: ["gwState"], unk: "What the balance is in these two talukas, and whether a hill spring or a handpump gives water in May. A low share drawn can also mean that few can afford to draw.", who: "The people who fetch it, and the state’s groundwater agency for the nearest observation well." },
    { h: "A living", says: "In one survey of families who gather forest produce, it brought in just over half of the year’s cash.", keys: ["ntfp"], unk: "How it is for families who don’t gather, and what is eaten or exchanged without cash. Whether heat is changing the hours or the harvest.", who: "Gatherers themselves, the women among them asked separately." },
    { h: "Local rule", says: "Both talukas are fully inside the Scheduled Area.", keys: ["sched", "fra"], unk: "Which villages hold community forest titles, and whether assemblies’ decisions are followed.", who: "The village assembly first, then the tribal development project office." },
    { h: "Farm advice", says: "The district’s contingency plan lists steps for feed and water before, during and after a drought.", keys: ["crida"], unk: "The plan is from 2011. Whether a village fodder store exists today, and who runs it.", who: "The district’s farm science centre and the animal husbandry office." } ],
  second: { h: "And a contrast: Korchi, in Gadchiroli", p: "Korchi isn’t named in the orders we read, so its status is not verified for this period. It is fully inside the Scheduled Area, and communities there record and sell tendu leaves together. No order doesn’t mean no hardship, and an order wouldn’t describe this way of earning.", keys: ["korchi", "tendu"] },
  enqH: "Before you go", enq: ["Write the source and its date beside every fact you carry in.", "Ask who runs the tank, well or store, and who does it when they’re away.", "Ask people at the far end as well as beside it.", "Ask what it costs each year to keep going, and who paid last year.", "Ask to see it working, or for a date when it last did.", "Ask when it last stopped, for how long, and what people did."],
  dataH: "Take the table with you", dataP: "The download holds the order, its date and the Scheduled Area column, with a list of what each column means. The government’s village and taluka codes sit behind a check we didn’t pass, so that column reads “not recorded”.",
  keepH: "Keeping it current", keepP: "An order counts for six months from its date and then moves to “over six months earlier” by itself. The record stays. A new order adds a row, and a corrected or withdrawn one changes only the places it names."
};
const SHEETS = {
  season: { slug: "season-sheet", title: "One season, step by step", for: "A farmer group, field worker or teacher following one season", lede: "Six moments in one year. Write what was seen, on what date, and what else might explain it." },
  blank: { slug: "livelihood-calendar", title: "A year of making a living", for: "A group talking about a made-up family’s year", lede: "Use the season names people use here. Leave gaps where nobody wants to say." },
  example: { slug: "livelihood-calendar-example", title: "A year of making a living: a filled-in example", for: "Facilitators, to see the calendar in use", lede: "A made-up family, with gaps left as gaps." },
  talk: { slug: "livelihood-discussion", title: "What else can the family rely on? A 20-minute discussion", for: "Whoever leads the conversation", lede: "To read aloud. Nobody’s own income is asked for." },
  place: { slug: "place-enquiry", title: "What can we establish about this place?", for: "A team before and during a field visit", lede: "One sheet for one place and one asset. A blank is a finding too." }
};
module.exports = { URL, PAGE, LAYERS, KINDS, NORMAL, SEASONS, TIME, LINKS, LAST, VILLAGE, ASK, ROUTES, EV, LIVING, MONTHS, COLS, ROWS, FAMILIES, TALK, COMMONS, LEV, MH, SHEETS, NT, D0 };
