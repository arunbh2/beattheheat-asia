// Common Shade: the words of /heat-and-disability/ ("Disability and extreme heat"), shared by the page
// (tools/build-disability-heat.js) and llms-full.txt, so the two never differ. Evidence comes from the disability and heat
// scan (research/2026-12/disability-heat/studies.js); a line shows only when tools/source-gate.js finds its source passed.
// Frame: the social model. Risk sits where an impairment meets a barrier, so most of what follows names barriers and
// who can remove them. Impairment types are kept apart where the sources allow; nothing here ranks groups or places;
// no personal medical advice; no single heat threshold for anyone.
"use strict";
const SLUG = "heat-and-disability";
const T = {
  title: "Disability and extreme heat",
  kicker: "Disability and heat",
  lede: "What has to be true for a disabled person to get through a heat wave, and who has to make it true.",
  desc: "How extreme heat reaches people with disabilities through the body, warnings, cool places, power, devices, homes, care and income, what the evidence shows and how far it travels, and what each institution can change.",
  why: [
    "Heat does not reach everyone in the same way. For many disabled people, the danger comes less from the impairment itself than from what surrounds it: a warning given only as a siren or only in an app, a cooling centre up a flight of stairs, a power cut that stops an oxygen concentrator, home support that stops when services close, or work that cannot be paused without losing a day's pay.",
    "That is the social model of disability, and it is how this page reads heat risk. Each barrier has someone who can change it: a warning service, a transport operator, a utility, a landlord, an employer, a care provider, a city plan. The sections below name the barrier first, then who holds it.",
    "Some bodies do carry more risk in heat. A high spinal cord injury can stop sweating below the injury; multiple sclerosis symptoms often worsen with warmth; some medicines affect how the body handles heat; dementia and some psychosocial disabilities are linked to higher heat deaths. Even then, whether that risk becomes harm depends on cooling, care, information and money."
  ],
  rights: "Rights frame the duty. The Convention on the Rights of Persons with Disabilities names situations of risk, including natural disasters, and accessibility of the environment, transport and information. A treaty duty is not proof that protection exists on the ground.",
  people: "Not one group. People with disabilities include people with physical and mobility impairments, spinal cord injury, blind and low-vision people, Deaf and hard of hearing people, people with intellectual and developmental disabilities, psychosocial disabilities, chronic illness, people who rely on power for medical or assistive devices, and people living with more than one. Each meets heat through different barriers, and gender, age, poverty, caste, migration, tenure and work shape them further. The order below follows the pathways, not any ranking.",
  outcome: "Heat can also cause lasting impairment, for example after heatstroke or through kidney disease, and one cohort in Japan linked repeated extreme heat with later dementia. This page keeps two questions apart: disability as a reason heat is more dangerous, and heat as a cause of disability.",
  paths: [
    { id: "body", h: "The body", what: "Some impairments change how the body sheds heat. People with a high spinal cord injury may sweat little or not at all below the injury; many people with multiple sclerosis find heat worsens fatigue and other symptoms; dementia and some psychosocial disabilities are linked to more heat illness and deaths; some common medicines affect temperature control or fluid balance.",
      who: "Spinal cord injury, multiple sclerosis and other neurological conditions; dementia; psychosocial disability; people taking medicines that affect heat tolerance.",
      change: [["Health workers and clinics", "Ask about heat at routine visits; review medicines with the person before the hot season, never stopping one without a clinician; plan cooling that does not depend on sweating, such as water sprays, cool drinks and shade."], ["Researchers", "Most physiology studies are small, from cool countries and on athletes; everyday heat at home and work in the region is unstudied."]],
      watch: "Advice built for people who sweat normally, such as 'drink water and rest in the shade', may not cool someone who cannot sweat." },
    { id: "warning", h: "Warnings people can perceive and act on", what: "A heat alert only protects people who receive it, understand it and can act on it. Sirens miss Deaf people; text-only or app-only alerts miss many blind people, people with intellectual disabilities and people without smartphones; information passed on by family members can arrive late or garbled.",
      who: "Deaf and hard of hearing people, blind and low-vision people, people with intellectual disabilities, people living alone, older disabled people.",
      change: [["Warning services and city disaster teams", "Send each alert through several channels at once (voice call, SMS, sign language video, easy-read, community radio) and test them with organisations of persons with disabilities."], ["Organisations of persons with disabilities", "Pass alerts through member networks and say what formats work."], ["Carers and neighbours", "Check that the person received the warning and has a plan."]],
      watch: "A warning sent is not a warning received, and a warning received is not protective action taken." },
    { id: "reach", h: "Reaching a cool place", what: "Cooling centres, shaded waiting areas and clinics help only people who can get there and use them: step-free entry, accessible toilets, seating, space for a carer or an assistance animal, transport that runs in heat and takes wheelchairs.",
      who: "People with mobility impairments, people who use wheelchairs, people who need a carer with them, people with incontinence, older disabled people.",
      change: [["City officials and service providers", "Check every cooling place against the accessibility questions below before the season; publish which places are accessible."], ["Transport operators", "Run accessible transport to cooling places on alert days."], ["Funders", "Pay for ramps, toilets and transport as part of the cooling budget, not as extras."]],
      watch: "'Stay indoors' and 'go to a cooling centre' both assume a person can move, and that home is cooler than outside." },
    { id: "power", h: "Power and devices", what: "Some people rely on electricity to breathe, move or stay well: oxygen concentrators, ventilators, powered wheelchairs, dialysis at home, refrigerated medicines such as insulin, fans and coolers. In the United States, most long outages studied coincided with extreme weather, including unusual heat; how often power fails during heat waves for disabled people in South and Southeast Asia was not counted in the sources read.",
      who: "People who use electricity-dependent medical or assistive devices, and the people who care for them.",
      change: [["Utilities and energy regulators", "Keep a voluntary register of people who rely on power for health, warn them before planned cuts and restore their supply first where possible."], ["Health services", "Help people plan for an outage: backup power, battery checks, where to go."], ["Researchers", "No count of power-dependent people was found for any country in the region in the sources read."]],
      watch: "Load shedding during a heat wave can turn a power-dependent person's home into the most dangerous place to be." },
    { id: "devices", h: "Assistive devices in heat", what: "Assistive devices can make heat harder to bear: prosthetic sockets and liners trap heat and sweat against the skin, wheelchair seats and frames heat up in the sun, and batteries lose performance in heat.",
      who: "Prosthesis and orthosis users, wheelchair users, people who rely on battery-powered devices.",
      change: [["Rehabilitation and assistive technology services", "Offer breathable liners, shaded storage and advice on skin care in hot months; plan spare devices for emergencies."], ["Researchers", "Few studies measure heat at the body and device interface, and none in the region's hot climates were found."]],
      watch: "A device that fits well in a cool clinic may not be wearable in a humid hot season." },
    { id: "home", h: "Homes, tenure and institutions", what: "People who cannot open a window, move to a cooler room or leave the building without help depend on others to keep them cool. In residential care, group homes and psychiatric facilities, the building and its staff decide how hot it gets.",
      who: "People living in institutions, people who rely on others to move, tenants who cannot change their home, people with limited mobility on upper floors.",
      change: [["Care providers and institutions", "Set indoor temperature limits, check residents on hot days and cool at least one room."], ["Landlords and housing programmes", "Make cooling changes accessible, and keep disabled tenants in their homes after improvements."], ["Regulators", "Count heat in inspections of care settings."]],
      watch: "An improved building can raise rents and push disabled tenants out." },
    { id: "care", h: "Care and carers", what: "When heat closes services, care moves into homes, mostly onto women and girls. Home visits may stop; therapy and school for disabled children may pause; carers may lose paid work or travel in the heat themselves. In floods and storms in Bangladesh, disabled people, especially women, limited toileting and cut down food and water because of privacy and reliance on carers, which makes 'drink more water' hard to follow in heat too.",
      who: "Disabled people who rely on support, their unpaid carers, paid care workers, families of disabled children.",
      change: [["Health and social services", "Treat home visits and checks as essential on alert days; plan cover for care workers."], ["Water and sanitation programmes", "Make toilets and water points accessible and private, so people do not have to drink less."], ["Funders", "Fund respite and carer support as part of heat plans."]],
      watch: "Closing a service to protect staff from heat can move the risk onto carers and the people they support." },
    { id: "income", h: "Work, income and support", what: "Where work is informal or paid by the day, a day not worked is a day not paid, and heat makes some days unworkable. Disability allowances and social protection can help a household through a hot season, but only if heat-linked support reaches disabled people and enrolment is accessible.",
      who: "Disabled informal workers, households caring for a disabled member, people on disability allowances.",
      change: [["Employers", "Offer reasonable accommodation in heat: rest, cooler tasks, flexible hours, without loss of pay."], ["Social protection agencies", "Check that heat-linked payments reach disabled people and that enrolment works for them."], ["Insurers", "Check that accessible enrolment exists and that disability is not an exclusion."]],
      watch: "Protection that requires a smartphone, a long queue or proof of work can exclude the people it names." }
  ],
  evidenceIntro: "What the scan found, and how far each result travels. Each line says what kind of evidence it is and what kind of result: a review, a measured result, an association, or what people reported. An association is not proof of cause; a temperature drop or a training score is not a health benefit.",
  transfer: { local: "Evidence from South or Southeast Asia", comparable: "Evidence from a comparable setting (other Asia or low- and middle-income countries)", global: "Global evidence that needs local assessment" },
  kind: { review: "A review's reading of other studies", measured: "Measured result", association: "Observational association, not proof of cause", reported: "What participants reported", guidance: "Treaty or standard" },
  thin: "Very little of this evidence comes from South and Southeast Asia. PMC searches limited to the region returned few studies combining heat and disability: one to a few dozen per theme, against hundreds globally. That describes what is published and open, not what disabled people in the region experience.",
  roles: [
    ["City officials and disaster managers", "Sense: which disabled residents live alone, rely on power or support, or live in institutions. Decide: name disabled people and their organisations in the heat plan, with measures. Act: accessible warnings and cooling places, transport on alert days. Sustain: a budget line and a yearly check with disabled people."],
    ["Health workers and clinics", "Sense: who has a condition or medicine that affects heat tolerance. Decide: who gets a call or visit on alert days. Act: medicine review before the season by a clinician; cooling that does not rely on sweating. Sustain: keep the list current."],
    ["Organisations of persons with disabilities", "Sense: what members say about warnings, places and power. Decide: which barriers to raise first. Act: pass alerts on, test cooling places, sit on heat planning committees. Sustain: ask for funding as partners, not volunteers."],
    ["Carers and families", "Sense: what makes heat dangerous for the person they support. Decide: a plan for alerts, outages and getting to a cool place. Act: check in during heat; keep water and toilets reachable. Sustain: ask services for respite in long heat waves."],
    ["Employers", "Sense: which workers need accommodation in heat. Decide: rest and task changes without loss of pay. Act: cooler tasks and accessible water and toilets. Sustain: write it into workplace heat rules."],
    ["Landlords, care homes and institutions", "Sense: indoor temperatures in residents' rooms. Decide: a maximum indoor temperature and a cool room. Act: shade, ventilation, checks. Sustain: maintenance and staff time in the budget."],
    ["Utilities", "Sense: who relies on power for health, through a voluntary register. Decide: priority warnings and restoration. Act: notice before planned cuts. Sustain: keep the register private and current."],
    ["Funders", "Sense: whether a proposal names disabled people and their organisations. Decide: fund accessibility as part of cooling, not an extra. Act: pay organisations of persons with disabilities for their time. Sustain: fund upkeep, not only installation."],
    ["Researchers", "Sense: which gaps block decisions (below). Decide: use the Washington Group questions so disability can be counted. Act: study disabled people in the region with their organisations. Sustain: publish openly, in accessible formats."]
  ],
  rolesNote: "Common Shade's suggestions, drawn from the barriers the sources describe. They are not tested interventions.",
  check: {
    h: "Accessibility check for cooling places and warnings",
    lede: "Questions a city, NGO or care provider can work through before a hot season. There is no score and passing it certifies nothing; it is a way to find barriers. Print it and check each place with disabled people who will use it.",
    groups: [
      ["Getting there", ["Is there transport that takes wheelchairs and runs on alert days?", "Is the route step-free, shaded and lit?", "Can a carer or assistance animal come too?"]],
      ["Getting in and staying", ["Is the entrance step-free, with a ramp of a usable slope?", "Is there an accessible toilet, with privacy, that works?", "Is there seating, including seating with arms and back, and space to lie down?", "Is drinking water reachable from a seated position?", "Is there a quieter space for people who find crowds and noise hard?", "Can a power-dependent device be charged here?"]],
      ["Knowing about it", ["Is the place listed in formats people can use: voice, SMS, sign language video, easy-read, large print?", "Do the alerts that send people here reach Deaf, blind and intellectually disabled people?", "Do staff know how to communicate with people with different impairments?"]],
      ["Who decided", ["Did disabled people or their organisations help choose and check this place?", "Is there a way to report a barrier, and does someone fix it?"]]
    ]
  },
  sheet: {
    h: "Before a hot season: questions to talk through",
    lede: "For a person who relies on power, devices or support, to talk through with a carer, a health worker or a clinician. These are questions, not medical advice.",
    qs: ["Does my condition or any medicine I take change how I handle heat? Ask a clinician; never stop a medicine on your own.", "How will I hear a heat alert, and who will check that I did?", "Where is the nearest cool place I can reach and use, and how will I get there?", "If the power goes off, what happens to my devices, and how long will their batteries last?", "Who will check on me during a heat wave, and how often?", "Can I reach water and a toilet without help, or who will help?", "If my usual care or support stops in a heat wave, who covers it?"]
  },
  easy: { h: "In short (easy read)", lines: ["Heat can be more dangerous for some disabled people.", "Often the danger comes from barriers, not the disability.", "Barriers can be: warnings you cannot hear or read, cool places you cannot reach, power cuts, care that stops.", "Many people can remove these barriers: cities, health workers, power companies, employers, landlords, carers.", "Disabled people and their organisations know which barriers matter most.", "Ask for help early, before the hot days start."] },
  gaps: {
    know: ["People with a high spinal cord injury and many people with multiple sclerosis handle heat less well.", "Dementia and some psychosocial disabilities are linked to more heat illness and deaths.", "In the United States, most long power outages studied coincided with extreme weather, and some people rely on power for health.", "Inaccessible warnings and transport are recurring barriers in disasters."],
    tested: ["Training for mental health teams raised staff knowledge about heat; it did not measure health outcomes.", "Cooling strategies for spinal cord injury were tested mainly in athletes exercising, not in everyday heat."],
    unsure: ["How many disabled people in South and Southeast Asia face heat without cooling, power or support: no count was found.", "Whether accessible warnings and transport on alert days change what disabled people do in a heat wave.", "Whether heat-linked social protection reaches disabled people in the region.", "How hot residential care and psychiatric facilities in the region get."],
    next: "Do accessible warnings, with help to travel, get disabled and housebound people to cool places and care during heat waves in the region?",
    measure: "Who received the warning and in what format, who reached a cool place, indoor temperatures for people who cannot move, outages for power-dependent people, care hours lost, and disability recorded with the Washington Group questions."
  },
  review: "How this page will be reviewed. AI helped prepare this page, and a person published it. No disabled reviewer or organisation of persons with disabilities has reviewed it yet. If you are disabled, care for someone who is, or work with an organisation of persons with disabilities, your corrections are welcome through the join form; reviews are credited in aggregate, with no names unless you ask. Nothing here claims partnership with or endorsement by any organisation.",
  across: [
    ["/who-is-at-risk/#disability", "Who heat hits hardest: people with disabilities or long-term illness", "the short profile, with what helps"],
    ["/care-through-heat/", "Care that continues through heat", "when home support and services close"],
    ["/home-is-also-the-workplace/", "When home is also the workplace", "heat indoors, power and recovery"],
    ["/rest-without-losing-income/", "Rest without losing income", "pay, permission and accommodation at work"],
    ["/evidence-map/#ev-clinic", "Evidence map", "the studies, with what each measured and how far it travels"],
    ["/plan/#plan-step-6", "Plan a response, step 6", "the equity and accommodation check"],
    ["/social-protection/", "Who could help a household", "allowances and support through a hot season"],
    ["/wet-bulb-wall/", "The wet-bulb wall", "why no single heat limit applies to everyone"]
  ],
  method: "From a targeted evidence scan of PMC and Frontiers (30 November 2026): 13 themes, logged searches and follow-ups, screening by one person with an AI assistant, every claim found in its source by the content check. Not a systematic review. The protocol, search log, studies and gaps are in research/2026-12/disability-heat/."
};
const md = (SITE, lines) => [`## ${T.title}`, "", T.lede, "", `${SITE}/${SLUG}/`, "", ...T.why, "", T.rights, "", T.people, "", T.outcome, "",
  ...T.paths.flatMap(p => [`### ${p.h}`, "", p.what, "", `Who: ${p.who}`, "", ...p.change.map(([r, c]) => `- ${r}: ${c}`), "", `Watch for: ${p.watch}`, "", ...(lines[p.id] || []).map(l => `- Evidence: ${l}`), ""]),
  T.thin, "", "### What people and institutions can do", "", T.rolesNote, "", ...T.roles.map(([r, c]) => `- ${r}: ${c}`), "",
  `### ${T.check.h}`, "", T.check.lede, "", ...T.check.groups.flatMap(([g, qs]) => [`${g}:`, ...qs.map(q => `- ${q}`)]), "",
  `### ${T.sheet.h}`, "", T.sheet.lede, "", ...T.sheet.qs.map(q => `- ${q}`), "",
  `### ${T.easy.h}`, "", ...T.easy.lines.map(l => `- ${l}`), "",
  "### What we know, and what we do not", "", ...T.gaps.know.map(x => `- Known: ${x}`), ...T.gaps.tested.map(x => `- Tested: ${x}`), ...T.gaps.unsure.map(x => `- Uncertain: ${x}`), `- Next question: ${T.gaps.next}`, "",
  T.review, "", T.method].join("\n");
module.exports = { SLUG, T, md };
