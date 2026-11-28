// Common Shade, Living Knowledge Wave 1 (India in depth, November 2026): practice and claim records written by a person
// from sources-wave1-india.js after reading each source in full. Same rules as records.js: each claim says what kind of
// statement it is and rests on exact words in its source; nothing is published until verify-sources.yml finds them.
// Schema v2 fields (family, heat_type, region, area, coastal) are written inline here.
"use strict";
const T = (src, ...terms) => terms.map(t => [src, t]);
const c = (id, text, status, outcome, terms, locator, extra = {}) => Object.assign({ id, text, status, outcome, terms, locator }, extra);

module.exports = [
 // ---------------- shared water: Telangana ----------------
 { id: "chalivendram", title: "Chalivendrams: summer drinking-water booths kept by social organisations", domain: "neighbourhood", category: "local", family: "shared-water", heat_type: ["dry"], region: "Asia",
   category_basis: "Named in Telangana's state heat wave plan as booths organised by social organisations in the summer season; the plan itself describes combining traditional and present technologies.",
   local_names: [{ name: "chalivendram", language: "Telugu", note: "a drinking-water booth, named in the Telangana plan" }, { name: "ranjan", language: "Telugu", note: "a large earthen water pot; the plan writes \"Ranjans\"" }],
   places: [{ country: "IN", place: "Bus stations and depots across Telangana (state plan)", precision: "state", area: "Telangana" }], climates: ["hot-dry"], settings: ["public", "work"],
   summary: "Telangana's heat wave plan relies on chalivendrams, drinking-water booths organised by social organisations in summer, alongside piped and purified water at bus stations, and asks for earthen pots at workplaces. It also names buttermilk for passengers in hot towns, through sponsors. The plan says what is to be done, not what was delivered.",
   description: "Among the measures for the state transport corporation, the plan lists safe drinking water for staff and passengers through purified water plants, municipal supply and chalivendrams organised by social organisations during summer; earthen pots and \"Ranjans\" at offices, workshops, depots and bus stations; and buttermilk at Adilabad, Nizamabad, Kothagudem and Badrachalam, through sponsors.",
   mechanism: "Drinking water within reach of people travelling or working outdoors; earthen pots cool water by evaporation through the clay.",
   benefits: "Uses an arrangement people already know, run partly by community and religious groups, at places where travellers wait in the heat.",
   uncertain: "How many booths run, for how long, and whether the water is safe are not reported in the plan.",
   fails_when: "Booths depend on volunteers and donors; supply can stop mid-season; unsafe water or unwashed glasses can spread illness; earthen pots cool less in humid weather.",
   contraindications: "Water safety checks; clean cups or glasses.",
   requires: { space: "A shaded spot at a bus station or roadside", tenure: "Permission from the site owner", materials: "Earthen pots, water, glasses", skills: "None", services: "A safe water source and someone to refill and clean" }, cost: null,
   labour: "Refilling and cleaning, usually by volunteers", water: "High", energy: "None",
   equity: "Free water helps people who cannot buy drinks; coverage depends on which places attract donors and volunteers.",
   who: { decides: "Social organisations, with the transport corporation at its sites", pays: "Donors and sponsors", maintains: "Volunteers", benefits: "Passengers, staff and people outdoors" },
   evaluation: ["Where do chalivendrams run, for how many weeks, and who refills them?", "Is the water tested?"], links: { solutions: [], pages: [["/plan/", "Plan a heat response"]] },
   fit: { humidity: "both", water: "high", control: "authority", setting: ["public", "work"] },
   claims: [
    c("c-chali-plan", "Telangana's plan lists drinking water for transport staff and passengers through chalivendrams organised by social organisations during summer.", "policy", "policy", T("telangana-hap", "chalivendram"), "Telangana State Heatwave Action Plan 2021, transport corporation measures, item 7"),
    c("c-chali-pots", "The plan asks for earthen pots and Ranjans at offices, workshops, depots and bus stations.", "policy", "policy", T("telangana-hap", "Ranjans"), "Telangana State Heatwave Action Plan 2021, transport corporation measures, item 8"),
    c("c-chali-buttermilk", "The plan names buttermilk for passengers at Adilabad, Nizamabad, Kothagudem and Badrachalam, provided through sponsors.", "policy", "policy", T("telangana-hap", "Adilabad, Nizamabad, Kothagudem and Badrachalam", "through sponsors"), "Telangana State Heatwave Action Plan 2021, transport corporation measures, item 11"),
    c("c-chali-trad", "The plan describes the state as incorporating both traditional and present technologies against heat waves.", "policy", "policy", T("telangana-hap", "traditional and present technologies"), "Telangana State Heatwave Action Plan 2021, foreword")
   ] },
 // ---------------- seasonal drinks named in state plans ----------------
 { id: "plan-homemade-drinks", title: "Homemade drinks named in state heat advice: lassi, torani, lemon water and buttermilk", domain: "food", category: "traditional", family: "seasonal-food", heat_type: ["dry", "humid"], region: "Asia",
   category_basis: "Familiar household drinks that four Indian state and city heat plans name in their public advice; the plans do not describe their history.",
   local_names: [{ name: "torani", language: "Not named in the plans", note: "the plans write \"torani (rice water)\"" }, { name: "lassi", language: "Hindi", note: "a yoghurt drink" }],
   places: [{ country: "IN", place: "Bhubaneswar, Odisha (city plan)", precision: "city", area: "Odisha" }, { country: "IN", place: "Telangana (state plan)", precision: "state", area: "Telangana" },
     { country: "IN", place: "Karnataka (state plan)", precision: "state", area: "Karnataka" }, { country: "IN", place: "West Bengal (state plan)", precision: "state", area: "West Bengal" }],
   climates: ["hot-humid", "hot-dry"], settings: ["home"],
   summary: "Heat plans for Bhubaneswar, Telangana, Karnataka and West Bengal advise using oral rehydration solution and homemade drinks such as lassi, torani (rice water), lemon water and buttermilk. This is official advice in the plans; it does not measure how many people use these drinks or what they do.",
   description: "The plans' lists of things to do in a heat wave include using oral rehydration solution and homemade drinks like lassi, torani (rice water), lemon water and buttermilk to rehydrate. The same wording recurs across the plans.",
   mechanism: "Fluids, with some salts in buttermilk and similar drinks, help replace what is lost in sweat. They are not a substitute for oral rehydration solution when someone is dehydrated.",
   benefits: "Familiar, low-cost drinks made at home.", uncertain: "No plan reports use or effect; the recipes and salt content vary between households.",
   fails_when: "Food spoils quickly in heat; drinks made with unsafe water can cause illness; cost and time to prepare fall on whoever cooks.",
   contraindications: "Not treatment for heat illness. For heat illness follow official health advice and seek care urgently for severe symptoms.",
   requires: { space: "None", tenure: "None", materials: "Curd, rice, lemons, safe water", skills: "Household cooking", services: "Safe water" }, cost: null,
   labour: "Preparation, usually by women in the household", water: "Moderate", energy: "Little or none",
   equity: "Depends on access to safe water and on the time and money to prepare drinks.",
   who: { decides: "Household", pays: "Household", maintains: "Whoever cooks", benefits: "Household" },
   evaluation: ["Do households in each state use these drinks in heat waves, and does the advice change fluid intake?"], links: { solutions: [], pages: [] },
   fit: { humidity: "both", water: "none", control: "household", setting: ["home"] },
   claims: [
    c("c-drinks-bbsr", "Bhubaneswar's heat plan advises homemade drinks such as torani (rice water), lemon water and buttermilk.", "guidance", "use", T("bhubaneswar-hap", "torani (rice water)", "lemon water, buttermilk"), "Bhubaneswar Heat Stress Action Plan, do's during a heat wave"),
    c("c-drinks-tg", "Telangana's state plan gives the same advice, naming torani (rice water).", "guidance", "use", T("telangana-hap", "torani (rice water)"), "Telangana State Heatwave Action Plan 2021, public advice"),
    c("c-drinks-ka", "Karnataka's state plan names torani among homemade drinks in its public advice.", "guidance", "use", T("karnataka-hap", "torani"), "Karnataka State Heat Wave Action Plan 2024-25, public advice"),
    c("c-drinks-wb", "West Bengal's state plan names torani (rice water) among homemade drinks.", "guidance", "use", T("westbengal-hap", "torani (rice water)"), "Heat Wave Action Plan, West Bengal, do's")
   ] },
 // ---------------- evaporative cooling: Delhi ----------------
 { id: "floor-wetting", title: "Wetting floors with water or mud in a Delhi resettlement colony", domain: "water", category: "local", family: "evaporative-cooling", heat_type: ["dry", "hot-nights"], region: "Asia",
   category_basis: "A household coping practice described by residents of a resettlement colony in Delhi.", local_names: [],
   places: [{ country: "IN", place: "Savda Ghevra resettlement colony, Delhi", precision: "neighbourhoods", area: "Delhi" }], climates: ["composite"], settings: ["home"],
   summary: "Households in a Delhi resettlement colony described applying water or mud to the floor to keep cool, along with bathing often, staying on the ground floor and using fans and coolers. It is what residents describe; its effect was not measured.",
   description: "In focus groups, residents of single-storey and multi-storey homes described heat that left them feeling dizzy; to keep cool they applied water or mud to the floor, among other measures.",
   mechanism: "Water evaporating from the floor takes heat from the room; a fresh mud layer can feel cooler underfoot. Evaporation adds humidity and works less in humid weather.",
   benefits: "Uses materials at hand.", uncertain: "Not measured; it may raise indoor humidity, and the study reports damp problems in these homes.",
   fails_when: "Humid monsoon weather; homes already damp; water scarce or costly.", contraindications: "Avoid where damp and mould are already a problem.",
   requires: { space: "None", tenure: "None", materials: "Water or mud", skills: "None", services: "Water supply" }, cost: null, labour: "Repeated through the day", water: "Moderate", energy: "None",
   equity: "Used by households in informal housing with little else; not a substitute for better housing.",
   who: { decides: "Household", pays: "Household", maintains: "Household", benefits: "Household" },
   evaluation: ["Does floor wetting lower indoor air temperature, and how much does it raise humidity?"], links: { solutions: [], pages: [] },
   fit: { humidity: "dry", water: "some", control: "household", setting: ["home"] },
   claims: [
    c("c-floor-delhi", "Residents of Savda Ghevra resettlement colony described applying water or mud to the floor to keep cool.", "reported", "use", T("delhi-resettlement", "applied water or mud to the floor", "Savda Ghevra", "resettlement colony"), "Results, thermal comfort")
   ] },
 // ---------------- sleeping where it is coolest ----------------
 { id: "sleeping-cool", title: "Sleeping on the floor or outdoors on hot nights", domain: "buildings", category: "local", family: "cool-sleeping", heat_type: ["hot-nights", "humid", "dry"], region: "Asia",
   category_basis: "Household practices described in Delhi and recorded in a survey in Kolkata and Angul.", local_names: [],
   places: [{ country: "IN", place: "Savda Ghevra resettlement colony, Delhi", precision: "neighbourhoods", area: "Delhi" },
     { country: "IN", place: "Kolkata", precision: "city", area: "West Bengal", coastal: true }, { country: "IN", place: "Angul", precision: "city", area: "Odisha" }],
   climates: ["composite", "hot-humid"], settings: ["home"],
   summary: "In a Delhi resettlement colony people slept directly on the ground or outdoors, on terraces or the street, and moved to cooler ground floor rooms. In a survey of 1,000 households in Kolkata and Angul, households that slept on the bare floor on hot nights were more likely to score lower on a heat vulnerability index. That is an association, not proof that sleeping on the floor protects.",
   description: "Delhi households described sleeping on the ground or outdoors and occupying cooler ground floor spaces. In Kolkata and Angul, the survey recorded where households slept (bed, bare floor, mattress on the floor, terrace) and modelled its link with an index of heat vulnerability.",
   mechanism: "Floors and ground keep cooler than the air near the ceiling, and outdoors at night can be cooler than a room that held the day's heat.",
   benefits: "No cost; relief at night, when bodies need to recover from daytime heat.", uncertain: "The Kolkata and Angul result is an association in one survey; other differences between households could explain it.",
   fails_when: "Privacy and safety outdoors, especially for women and girls; mosquitoes and the diseases they carry; rain; street noise and lights; floors that are damp.",
   contraindications: "Use a mosquito net where malaria or dengue occur.",
   requires: { space: "A floor, terrace or safe outdoor space", tenure: "Access to a roof or open space", materials: "Mat or sheet", skills: "None", services: "None" }, cost: null,
   labour: "Moving bedding each night", water: "None", energy: "None",
   equity: "Shows how little cooling some households have; who can sleep outdoors safely depends on gender, age and neighbourhood.",
   who: { decides: "Household", pays: "Household", maintains: "Household", benefits: "Household" },
   evaluation: ["Does sleeping on the floor or outdoors improve sleep and next-day heat strain?", "Who cannot use it safely?"], links: { solutions: [], pages: [] },
   fit: { humidity: "both", water: "none", control: "household", setting: ["home"] },
   claims: [
    c("c-sleep-delhi", "Delhi resettlement colony residents described sleeping directly on the ground or outdoors and occupying the cooler ground floor spaces.", "reported", "use", T("delhi-resettlement", "slept directly on the ground or outdoors", "occupied the cooler ground floor spaces"), "Results, thermal comfort"),
    c("c-sleep-kol", "In a 2020 survey of 500 households each in Angul and Kolkata, respondents who slept on the bare floor rather than a bed on hot nights were more likely to have lower heat vulnerability scores.", "modelled", "association",
      T("kolkata-angul", "sleep on the bare floor (as compared with a bed) during hot nights", "more likely to have lower heat vulnerability", "500 households (HHs) each in Angul and Kolkata", "In 2020"), "Discussion; Table 3", { restriction: "An association in a cross-sectional survey, not an effect." }),
    c("c-sleep-coastal", "The authors describe Kolkata as a coastal city and Angul as hilly.", "observed", "setting", T("kolkata-angul", "coastal (Kolkata)"), "Methods, study area")
   ] },
 // ---------------- seasonal food: Kolkata and Angul ----------------
 { id: "summer-meat-avoidance", title: "Avoiding meat during the hottest summers (Kolkata and Angul)", domain: "food", category: "local", family: "seasonal-food", heat_type: ["humid", "dry"], region: "Asia",
   category_basis: "A household dietary change recorded in a survey in two Indian cities.", local_names: [],
   places: [{ country: "IN", place: "Kolkata", precision: "city", area: "West Bengal", coastal: true }, { country: "IN", place: "Angul", precision: "city", area: "Odisha" }], climates: ["hot-humid"], settings: ["home"],
   summary: "In Kolkata and Angul, some households avoid meat and other non-vegetarian food during extreme summers. Those households were more likely to score lower on the study's heat vulnerability index. The study does not show that the diet change itself lowers risk.",
   description: "The survey asked whether households avoid non-vegetarian food during extreme summers and included it in a model of heat vulnerability.",
   mechanism: "Not established. The authors treat it as one of several behaviour changes in hot weather.", benefits: "Not established.", uncertain: "Association only; diet may reflect income, religion or other habits.",
   fails_when: "Cutting protein can harm people who already eat too little, including children and pregnant women.", contraindications: "Not dietary advice.",
   requires: { space: "None", tenure: "None", materials: "None", skills: "None", services: "None" }, cost: null, labour: "None", water: "None", energy: "None",
   equity: "Diet is shaped by income, faith and custom; no group is judged by it here.",
   who: { decides: "Household", pays: "Household", maintains: "Household", benefits: "Not established" },
   evaluation: ["Why do households change diet in summer, and does it affect hydration or illness?"], links: { solutions: [], pages: [] },
   fit: { humidity: "both", water: "none", control: "household", setting: ["home"] },
   claims: [
    c("c-meat-kol", "In Kolkata and Angul, households that avoid non-vegetarian food during hot summers were more likely to have lower heat vulnerability scores.", "modelled", "association", T("kolkata-angul", "avoid the consumption of nonvegetarian foods during hot summers", "more likely to have lower heat vulnerability"), "Discussion; Table 3", { restriction: "An association in a cross-sectional survey; not dietary advice." })
   ] },
 // ---------------- passing on warnings: Ahmedabad ----------------
 { id: "neighbour-warnings", title: "Hearing heat warnings through neighbours in Ahmedabad's slums", domain: "neighbourhood", category: "local", family: "local-warning", heat_type: ["dry"], region: "Asia",
   category_basis: "Social ties recorded in a household survey of slum communities in Ahmedabad.", local_names: [],
   places: [{ country: "IN", place: "Slum communities in sampled wards of Ahmedabad", precision: "city", area: "Gujarat" }], climates: ["hot-dry"], settings: ["home", "public"],
   summary: "In a survey of 300 slum households in Ahmedabad in summer 2011, most households heard heat warnings, and more heard them from other people than from the media. Nearly all said they would call on neighbours in an emergency, and most had done so. Word of mouth carried the city's warnings; the study does not show that it reduced illness.",
   description: "The survey measured how warnings reached households and how far households relied on neighbours, including neighbours checking on each other during heat waves.",
   mechanism: "Neighbours pass on warnings and can notice when someone is unwell.", benefits: "Reaches households without television or phones.",
   uncertain: "Whether word of mouth changed what people did, or protected anyone, was not measured.",
   fails_when: "People who are isolated, new to the area or excluded by neighbours are missed; warnings can change as they pass from person to person.", contraindications: "None.",
   requires: { space: "None", tenure: "None", materials: "None", skills: "None", services: "An official warning to pass on" }, cost: null, labour: "Neighbours' time", water: "None", energy: "None",
   equity: "Strong for connected households; isolated older people and newcomers may be left out.",
   who: { decides: "Neighbours", pays: "Nobody", maintains: "Neighbourhood relationships", benefits: "Households in the area" },
   evaluation: ["Do households who hear warnings from neighbours act on them as often as those who hear them from the media?"], links: { solutions: [], pages: [] },
   fit: { humidity: "both", water: "none", control: "none", setting: ["home", "public"] },
   claims: [
    c("c-neigh-warn", "Of households that heard heat warnings in 2011, 53.3% heard them through others and 46.7% through the media.", "reported", "reach", T("ahmedabad-slums", "53.3% heard them through others", "300 households"), "Results, section 3.5",
      { quant: { value: 53.3, unit: "% of households that heard warnings", comparator: "46.7% heard them through the media", period: "Summer 2011", setting: "300 slum households, Ahmedabad" } }),
    c("c-neigh-call", "98.3% of households said they would call on neighbours in an emergency, and 78.7% had done so.", "reported", "reach", T("ahmedabad-slums", "98.3% would call on neighbors during an emergency", "78.7% reported having done so in the past"), "Results, section 3.5",
      { quant: { value: 98.3, unit: "% of households", comparator: "78.7% had called on neighbours in the past", period: "Summer 2011", setting: "300 slum households, Ahmedabad" } }),
    c("c-neigh-check", "The survey's measure of social connectedness included neighbours checking on each other during heat waves.", "observed", "method", T("ahmedabad-slums", "neighbors checking on each other during heat waves"), "Methods and appendix, social connectedness")
   ] },
 // ---------------- rest and water at work: Gandhinagar ----------------
 { id: "site-water-shade", title: "Water on the face and rest in shade on a Gujarat building site", domain: "work", category: "local", family: "rest-breaks", heat_type: ["dry", "humid"], region: "Asia",
   category_basis: "Self-protective practices described by construction workers at one site in Gujarat.", local_names: [],
   places: [{ country: "IN", place: "A construction site in Gandhinagar, adjacent to Ahmedabad", precision: "city", area: "Gujarat" }], climates: ["hot-dry"], settings: ["work"],
   summary: "Construction workers at a site in Gandhinagar described drinking a lot of water, sprinkling water on their faces and resting in the shade to prevent heat illness. Measured heat at the site exceeded recommended limits in summer, and workers said the rest room had no fan, so these practices did not make the work safe on their own.",
   description: "In focus groups held in Gujarati and Hindi, workers described their prevention practices and the gaps on site; the study also measured heat stress through the working day in summer 2014 and the following winter.",
   mechanism: "Water evaporating from the skin and time out of the sun help the body shed heat.", benefits: "Immediate and free where water and shade exist.",
   uncertain: "How often workers can actually stop, and whether pay is lost, is not reported.",
   fails_when: "No shade or water on site; piece-rate pay that penalises stopping; supervisors who do not allow breaks; humid heat that limits evaporation.",
   contraindications: "Not a substitute for work-rest schedules, shade, water and rest areas provided by the employer.",
   requires: { space: "Shade on site", tenure: "Employer's site", materials: "Water", skills: "None", services: "Drinking water and a rest area" }, cost: null, labour: "None", water: "Moderate", energy: "None",
   equity: "Workers carry the effort; the conditions that make it possible belong to employers and contractors.",
   who: { decides: "Workers, within what supervisors allow", pays: "Employer for water and shade", maintains: "Employer", benefits: "Workers" },
   evaluation: ["How often can workers take shade breaks, and does pay change when they do?"], links: { solutions: [], pages: [["/rest-without-losing-income/", "Rest without losing income"]] },
   fit: { humidity: "both", water: "some", control: "employer", setting: ["work"] },
   claims: [
    c("c-site-practice", "Workers reported drinking a large amount of water, sprinkling their face with water and resting in the shade to prevent heat illness.", "reported", "use", T("gandhinagar-construction", "sprinkling their face with water, resting in the shade", "Gujarati"), "Results, awareness of preventive measures"),
    c("c-site-gap", "Workers said the rest room had no fan and was not enough for all workers; heat was measured on site in summer 2014.", "reported", "constraint", T("gandhinagar-construction", "Restroom has no fan", "summer 2014"), "Results, focus groups; methods")
   ] },
 // ---------------- light roofs in plans: Karnataka and Ahmedabad ----------------
 { id: "plan-light-roofs", title: "Light-coloured and lime-washed roofs in Karnataka's and Ahmedabad's heat plans", domain: "buildings", category: "traditional", family: "earth-lime-thatch", heat_type: ["dry", "humid"], region: "Asia",
   category_basis: "Karnataka's plan calls light-coloured roofs a traditional heat management technique in India; Ahmedabad's plan reports lime-wash pilots on low-income homes.", local_names: [],
   places: [{ country: "IN", place: "Karnataka (state plan)", precision: "state", area: "Karnataka" }, { country: "IN", place: "Low-income homes in Ahmedabad (city pilots)", precision: "city", area: "Gujarat" }],
   climates: ["hot-dry", "tropical"], settings: ["home"],
   summary: "Karnataka's heat plan describes light-coloured roofs as a traditional heat management technique in India and proposes collating local coping strategies and vernacular building materials. Ahmedabad's plan reports pilots in 2017 and 2018 that applied white lime wash to 3,000 low-income homes. Neither plan reports measured indoor temperatures for these homes.",
   description: "The Karnataka plan places light-coloured roofs among traditional techniques and asks the forest department to collate local coping strategies and vernacular building materials. The Ahmedabad plan describes cool roof pilots using white lime wash, with 500 homes in each city zone.",
   mechanism: "A light surface reflects more sunlight, so less heat passes through the roof into the room below.",
   benefits: "Low cost; lime is a familiar material.", uncertain: "Effect in these homes is not reported; the cooling figure in the Ahmedabad plan comes from other settings.",
   fails_when: "Lime wash fades and needs renewing; dust darkens roofs; the benefit is small under concrete roofs with heavy thermal mass or in homes with no ceiling insulation.",
   contraindications: "Lime is caustic; protect skin and eyes when applying.",
   requires: { space: "Roof access", tenure: "Permission to alter the roof", materials: "Lime or reflective coating", skills: "Basic", services: "A programme to renew coatings" }, cost: null,
   labour: "Applying and renewing", water: "Little", energy: "None",
   equity: "Ahmedabad's pilots targeted low-income homes; tenants need landlords' agreement.",
   who: { decides: "Households or the municipality's programme", pays: "Programme or household", maintains: "Household", benefits: "Occupants" },
   evaluation: ["Measure indoor temperatures under lime-washed and untreated roofs through a hot season, and track how long the wash lasts."], links: { solutions: [], pages: [["/plan/", "Plan a heat response"]] },
   fit: { humidity: "both", water: "none", control: "household", setting: ["home"] },
   claims: [
    c("c-roof-ka-trad", "Karnataka's plan states that light-coloured roofs have been used as traditional heat management techniques in India.", "policy", "policy", T("karnataka-hap", "Light-colored roofs have been used", "traditional heat management techniques"), "Karnataka State Heat Wave Action Plan 2024-25, cool roofs section"),
    c("c-roof-ka-collate", "The plan proposes involving the forest department to collate local coping and adaptation strategies and vernacular building materials.", "policy", "policy", T("karnataka-hap", "collate local coping and adaptation strategies", "vernacular building materials"), "Karnataka State Heat Wave Action Plan 2024-25, long-term measures"),
    c("c-roof-ahd", "Ahmedabad's plan reports cool roof pilots in 2017 and 2018 that applied white lime wash to 3,000 low-income homes.", "policy", "delivery", T("ahmedabad-hap", "white lime wash to 3,000 low-income homes", "2017 and 2018"), "Ahmedabad Heat Action Plan, cool roofs")
   ] }
];
