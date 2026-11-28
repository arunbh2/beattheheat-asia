// Common Shade, Living Knowledge v2: links between places. Each link joins two practice records and says, field by field,
// what matches and what differs, and what to test before learning from one in the other's place.
//   kind: documented-transfer (a source says the practice moved from one place to the other; needs `sources`)
//         analogue (the same family in different conditions; Common Shade's comparison of the two records)
//         contrast (same family, opposite result, and why; needs the results in both records)
// Nothing is inferred to look neat: matches and differences come from the two records' own fields and sources.
"use strict";
module.exports = [
 { id: "ln-courtyard-airwell", kind: "analogue", a: "courtyards-lanes", b: "air-well-terrace", family: "courtyards-air-wells",
   matches: ["Both open the middle of a building or block to the sky so warm air can leave and light can enter."],
   differs: ["Dry heat in old Bikaner; humid heat in a Malaysian terrace.", "Bikaner's effect is described, not measured; the Malaysian air well was measured for six months.", "The Malaysian study found the minimum opening rule less effective than intended in humid, still air."],
   test_first: "Measure air movement and humidity in the place you are working; in humid heat, an opening without breeze may do little." },
 { id: "ln-trees-streetshade", kind: "analogue", a: "trees-shade", b: "street-shade", family: "shared-shade",
   matches: ["Both put people and surfaces in shade; shade mainly cuts radiant heat from sun and hot surfaces."],
   differs: ["Trees in Rajasthan and West Bengal are described by residents; Singapore's street shade was measured on one hot afternoon.", "Trees need water and years to grow; built shade needs construction and upkeep.", "The Angkor measurements describe sites, not people."],
   test_first: "Map where people actually wait, work and walk, and measure radiant heat there with and without shade." },
 { id: "ln-matka-livestock", kind: "analogue", a: "matka", b: "livestock-pot-water", family: "evaporative-cooling",
   matches: ["Both keep drinking water in unglazed earthen pots, cooled by evaporation."],
   differs: ["For people, use is observed and described; for animals, effects were measured in a chamber with sheep.", "Animal results do not show any effect for people."],
   test_first: "Measure water temperature and water safety in pots in use, in the dry and the humid season." },
 { id: "ln-kutcha-dhakamud", kind: "analogue", a: "kutcha-roofs", b: "double-height-mud-house", family: "earth-lime-thatch",
   matches: ["Both are earthen homes built from local materials, which residents describe as cooler than metal-roofed houses."],
   differs: ["Hot, dry Rajasthan versus humid Dhaka region.", "Rajasthan's account is recalled by older residents; the Dhaka study measured temperature, humidity and air speed.", "In Dhaka, a double-height room was more comfortable than a single-height one; height is part of the difference, not earth alone."],
   test_first: "Measure indoor temperatures day and night in earthen and metal-roofed homes on the same days, and check flood and rain damage to earth walls." },
 { id: "ln-palu-simalungun", kind: "analogue", a: "stilt-house", b: "simalungun-house", family: "raised-houses",
   matches: ["Both are traditional or vernacular raised timber houses in Indonesia, measured indoors and outdoors."],
   differs: ["Palu's study reports peak temperatures by room; the Simalungun abstract reports comfort without numbers.", "Central Sulawesi versus North Sumatra; climates and house forms differ."],
   test_first: "Compare upper and lower rooms, and roof forms, in the houses people live in now." }
];
