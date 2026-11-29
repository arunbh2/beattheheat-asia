// Common Shade, Living Knowledge Wave 5 (domains the first edition could not fill): links between the new records and
// earlier ones. Each is Common Shade's comparison of the two records' own fields and sources; none documents a practice
// moving between places.
"use strict";
module.exports = [
 { id: "ln-garmentline-workbottles", kind: "analogue", a: "garment-line-water", b: "work-water-bottles", family: "keeping-hydrated",
   matches: ["In both, water is close to the work, and something else decides whether workers drink it."],
   differs: ["In Bangladesh's garment factories, workers name quota pressure and supervisors; at Tamil Nadu's salt pans, women name the lack of toilets.", "The garment workers are employed indoors on production lines; the salt pan workers carry their own bottles outdoors."],
   test_first: "Ask what stops workers from drinking, time on the line or a toilet nearby, before adding more water points." },
 { id: "ln-kilnclothing-loosecotton", kind: "contrast", a: "kiln-clothing", b: "loose-cotton-clothing", family: "light-clothing",
   matches: ["Both concern what workers wear in humid heat in South Asia, with covering for sun as a reason."],
   differs: ["At the kilns, women's usual clothing was estimated at higher insulation than men's and the authors conclude it adds heat; the earlier record describes light, loose cotton as a way of keeping cool.", "The kiln figures are estimates from standard clothing values; the earlier record rests on reports."],
   test_first: "Ask which clothing women find acceptable at work before recommending lighter clothing, and measure heat strain in both." },
 { id: "ln-trafficpolice-sitewater", kind: "analogue", a: "traffic-police-rest", b: "site-water-shade", family: "rest-breaks",
   matches: ["Both describe workers resting and drinking to cope with heat at a hot workplace in Gujarat, with heat measured above recommended limits."],
   differs: ["Ahmedabad's traffic police work at open junctions with no extra heat-season breaks; the Gandhinagar workers were on a building site with a small rest room.", "The traffic police also drink lassi or buttermilk; the site workers splash water on their faces."],
   test_first: "Check who covers a post or task during a break, since traffic and building work do not stop on their own." },
 { id: "ln-satkhira-villageponds", kind: "analogue", a: "satkhira-water-summer", b: "village-ponds", family: null,
   matches: ["Both rely on ponds for bathing to get through hot weather, and both sources show that not everyone can."],
   differs: ["In Satkhira, ponds dry up in summer and groundwater is saline; in the villages south of Kolkata, ponds were used, more by older men than older women.", "Satkhira's source is interviews about women's health; the Kolkata source is a survey of older residents."],
   test_first: "Check whether ponds hold fresh water through the hottest months, and who is able to bathe in them, before counting on them." },
 { id: "ln-buffalo-livestocksheds", kind: "analogue", a: "buffalo-sprinkling", b: "livestock-sheds", family: "animal-shelter",
   matches: ["Both cool livestock with water sprayed on the animals in hot, dry summers."],
   differs: ["The Punjab trial measured milk yield and body temperature under hosing and sprinklers; the earlier record describes thatched sheds and spraying in India.", "The Punjab source notes sprinklers need investment and running costs."],
   test_first: "Check water and electricity supply in summer, and who does the hosing, before recommending more cooling sessions." },
 { id: "ln-sgcycles-restbreaks", kind: "contrast", a: "sg-work-rest-cycles", b: "rest-breaks", family: "rest-breaks",
   matches: ["Both concern regular rest during hard physical work in humid heat."],
   differs: ["Singapore's military sets rest by rule and enforces drinking; in the earlier record, Bangladeshi construction workers reported taking more breaks themselves, with pay during breaks not reported.", "The Singapore source is a history of policy with reported falls in heat injury; the Bangladesh source is a survey of workers."],
   test_first: "Find out who sets and protects the rest time, and whether pay continues, before treating breaks as available to every worker." }
];
