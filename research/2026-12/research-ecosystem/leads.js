// Common Shade: leads from "Strengthening Common Shade: The Asian and Global Extreme Heat Research Ecosystem" (a research
// report the owner shared on 5 December 2026). The report is discovery only: nothing in it reaches a page unless the page
// named here opens on GitHub (verify-sources.yml, month 2026-12-research-ecosystem) and holds every term in `expect`.
// Leaders' names in the report stay out (the site names no individuals). What the report says that we did not use, and
// why, is in AUDIT.md.
//
// fix:  an existing heat network record. url/does replace the record's link and words only if the page passes;
//       facets go to research/2026-11/heat-network/facets-edits.json (with `why`) only if the page passes.
// add:  a new heat network record (role, name, levers, side and facets as in data/core). Added only if the page passes.
"use strict";
module.exports = [
  // ---- corrections the report pointed to, each re-checked against our own data on 5 December 2026 ----
  { fix: "brac", url: "https://resource.bracjpgsph.org/assets/front/pdf/resource/policy-brief/Policy-Brief-Tackling-Heat-Exposure-in-Dhaka.pdf",
    expect: ["Dhaka", "heat"],
    does: "Studies heat exposure in Dhaka, including where the city's hottest neighbourhoods are, and is part of a South Asian partnership assessing heat-health action across countries.",
    facets: { countries: ["BD"], why: "the checked policy brief is about heat exposure in Dhaka (the earlier India tag came from the domain of a partner's press release)" } },
  { fix: "agakhanuniversity", url: "https://www.aku.edu/cete/Pages/heat.aspx",
    expect: ["Heat Emergency Awareness and Treatment", "Karachi"],
    does: "Runs the Heat Emergency Awareness and Treatment project in Karachi, and develops heat education and locally led city heat action plans.",
    facets: { countries: ["PK"], why: "the checked project page places the work in Karachi" } },
  { fix: "nushrpc", url: "https://ghhin.org/southeastasia", keepUrl: true,
    expect: ["Indonesia", "Thailand", "Viet"],
    facets: { countries: ["BN", "KH", "ID", "LA", "MY", "MM", "PH", "SG", "TH", "TL", "VN"], scale: "regional", why: "it hosts the Southeast Asia hub, whose checked page lists these focus countries (the earlier Singapore-only tag came from the domain)" } },
  { fix: "icimod", url: "https://www.icimod.org/initiative/about-hi-aware/", keepUrl: true,
    expect: ["Hindu Kush Himalaya", "heat"],
    facets: { countries: [], scale: "regional", why: "the earlier India tag came from a news site's domain; ICIMOD's own checked page describes work across the Hindu Kush Himalaya" } },

  // ---- research bodies the report named that the list did not hold, with a page that shows Asian heat work ----
  { add: "wwa", role: "research", side: "supply", name: "World Weather Attribution",
    url: "https://www.worldweatherattribution.org/climate-change-exposes-hundreds-of-millions-to-longer-and-deadlier-pre-monsoon-heat-in-south-asia/",
    expect: ["South Asia", "pre-monsoon"],
    does: "Runs rapid studies of how far climate change altered particular heatwaves, including pre-monsoon heat in South Asia.",
    levers: ["countdeaths"], facets: { countries: [], scale: "regional", type: "research", why: "the checked study covers South Asia as a region" } },
  { add: "climatecentral", role: "research", side: "supply", name: "Climate Central",
    url: "https://www.climatecentral.org/report/csi-india-june-2023",
    expect: ["Climate Shift Index", "India"],
    does: "Publishes the Climate Shift Index, a daily estimate of how much climate change made local temperatures more likely, with reports on heat in India.",
    levers: ["anticipatory"], facets: { countries: ["IN"], type: "research", why: "the checked report is about heat in India" } },
  { add: "mccnetwork", role: "research", side: "supply", name: "Multi-Country Multi-City (MCC) Collaborative Research Network",
    url: "https://mccstudy.lshtm.ac.uk/",
    expect: ["Multi-Country Multi-City", "climate"],
    does: "An international research network that pools data on climate, environmental stressors and health from locations in many countries, used to study how heat affects health and deaths.",
    levers: ["countdeaths"], facets: { countries: [], scale: "global", type: "network", why: "a research network by its own name; its checked page describes locations in many countries" } },
  { add: "iitdelhi", role: "research", side: "supply", name: "Indian Institute of Technology Delhi (urban heat vulnerability research)",
    url: "https://web.iitd.ac.in/~jay/publications/Energise23_UHIE.pdf",
    expect: ["heat vulnerability"], link: "work",
    does: "Researchers set out a method for finding the zones of a city with the highest urban heat vulnerability, so cooling can be aimed where it is needed.",
    levers: ["greencity", "hap"], facets: { countries: ["IN"], type: "research", why: "an Indian institute; the checked paper studies an Indian city" } },
  { add: "iitkharagpur", role: "research", side: "supply", name: "Indian Institute of Technology Kharagpur",
    url: "https://wri-india.org/perspectives/when-heat-and-smog-team-up-indias-hidden-summer-air-crisis",
    expect: ["IIT Kharagpur", "ozone"], link: "third",
    does: "Research cited by WRI India links ground-level ozone during India's heatwaves to deaths from heart and lung disease, showing heat and air pollution working together.",
    levers: ["readyclinics"], facets: { countries: ["IN"], type: "research", why: "the checked page reports the study for India" } },
  { add: "iiscces", role: "research", side: "supply", name: "Indian Institute of Science, Centre for Ecological Sciences (energy and wetlands research)",
    url: "https://wgbis.ces.iisc.ac.in/energy/paper/Bangalore_heatisland",
    expect: ["heat island", "Bangalore"],
    does: "Researchers tracked how Bengaluru's built-up area grew while its vegetation and water bodies shrank, and how this shaped the city's heat islands.",
    levers: ["greencity", "keepgreen"], facets: { countries: ["IN"], scale: "city", type: "research", why: "the checked paper studies Bengaluru" } },
  { add: "adpc", role: "asia", side: "platform", name: "Asian Disaster Preparedness Center (ADPC)",
    url: "https://www.adpc.net/urbanheat",
    expect: ["heat"],
    does: "Works with Southeast Asian cities and governments on urban heat, including a flagship report on urban heat resilience linking science, policy and design.",
    levers: ["hap", "greencity"], facets: { countries: [], scale: "regional", type: "multilateral", why: "a regional centre; the checked page covers urban heat across the region" } },
  { add: "manilaobservatory", role: "research", side: "supply", name: "Manila Observatory",
    url: "https://www.mdpi.com/2073-4433/13/10/1658/htm",
    expect: ["Manila Observatory", "heat index"], link: "third",
    does: "Researchers modelled Metro Manila's urban heat island and heat index during a hot spell, showing where heat built up by day and stayed high at night.",
    levers: ["greencity", "coolnights"], facets: { countries: ["PH"], scale: "city", type: "research", why: "the checked paper studies Metro Manila" } },
  { add: "prayas", role: "research", side: "supply", name: "Prayas (Energy Group)",
    url: "https://energy.prayaspune.org/our-work/article-and-blog/space-conditioning-focus-on-fans-and-air-coolers-for-efficiency",
    expect: ["fans", "air coolers", "Uttar Pradesh"],
    does: "Surveyed how households in Uttar Pradesh and Maharashtra cool their homes, and argues for efficiency in the fans and air coolers most homes rely on.",
    levers: ["affordablecool", "cleancool"], facets: { countries: ["IN"], type: "research", why: "the checked survey is from two Indian states" } },
  { add: "cdri", role: "global", side: "platform", name: "Coalition for Disaster Resilient Infrastructure (CDRI)",
    url: "https://preventionweb.net/quick/92764",
    expect: ["extreme heat", "public transport"], link: "third",
    does: "Convenes a community of practice on managing extreme heat in public transport systems, treating urban heat as a question of infrastructure.",
    levers: ["coolbydesign"], facets: { countries: [], scale: "global", type: "network", why: "a coalition by its own name; no place is named for the listed work" } },
  { add: "elrha", role: "funders", side: "platform", name: "Elrha",
    url: "https://www.aku.edu/cete/Pages/heat.aspx",
    expect: ["Elrha", "Heat Emergency Awareness and Treatment", "Karachi"], link: "third",
    does: "Funded the Heat Emergency Awareness and Treatment project led by Aga Khan University in Karachi.",
    levers: [], facets: { countries: ["PK"], type: "funder", why: "the checked page names the Karachi project it funded" } }
];
