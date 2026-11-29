// Common Shade, Living Knowledge Wave 1 (India): links between the new records and the first edition's. Each is Common
// Shade's comparison of the two records' own fields and sources; none documents a practice moving between places.
"use strict";
module.exports = [
 { id: "ln-chalivendram-publicwater", kind: "analogue", a: "chalivendram", b: "public-water", family: "shared-water",
   matches: ["Both put drinking water within reach of people outdoors in the hot season, run by someone other than the people who drink it."],
   differs: ["Telangana's booths are organised by social organisations and named in a state plan for bus stations; in Rajasthan and West Bengal the sources describe village councils, scheme workers and public taps.", "Both rest on plan statements or reports of use; neither source measures coverage or water safety."],
   test_first: "Find out who refills the water, for how many weeks, and whether it is tested, before relying on volunteers in a new place." },
 { id: "ln-floorwetting-wetscreens", kind: "analogue", a: "floor-wetting", b: "wet-screens", family: "evaporative-cooling",
   matches: ["Both wet a surface inside or around the home so evaporation takes heat from the room."],
   differs: ["Floors in an urban resettlement colony in Delhi; sacks and cloths over doors and windows in villages in Jodhpur district.", "Delhi's summer turns humid in the monsoon; the Thar villages are dry, where evaporation works better.", "The Delhi homes already had damp problems; both effects are described, not measured."],
   test_first: "Check humidity and existing damp first; in humid weather or damp homes, wetting surfaces may add discomfort and mould." },
 { id: "ln-neighbour-sajag", kind: "analogue", a: "neighbour-warnings", b: "village-alert-group", family: "local-warning",
   matches: ["Both carry an official heat warning the last step to households through local relationships."],
   differs: ["Word of mouth among neighbours in Ahmedabad's slums, measured in a survey; a village council's phone group in Jodhpur district, described in interviews.", "The phone group misses people without smartphones; word of mouth can miss isolated or newly arrived households."],
   test_first: "Ask who in the place is not reached by either channel, such as older people living alone or households new to the area." },
 { id: "ln-lightroofs-limecoating", kind: "analogue", a: "plan-light-roofs", b: "lime-coating", family: "earth-lime-thatch",
   matches: ["Both use lime or a light coat on roofs to reflect sun and keep rooms cooler."],
   differs: ["Ahmedabad's lime wash was a municipal pilot on 3,000 low-income homes; in Jodhpur district households coat their own roofs and floors.", "Karnataka's plan names light roofs as traditional without saying where; the Rajasthan sources describe use in specific villages and old Bikaner.", "The Rajasthan sources report no measurement; in Ahmedabad, indoor temperature was measured under reflective paint in slum homes, not under the lime-washed pilot homes."],
   test_first: "Measure indoor temperature under treated and untreated roofs in the same street through a hot season, and note how quickly the coat wears." },
 { id: "ln-straw-lightroofs", kind: "contrast", a: "straw-roofs", b: "plan-light-roofs", family: "earth-lime-thatch",
   matches: ["Both try to keep the sun's heat from passing through a roof into the room below."],
   differs: ["In Bhubaneswar and Cuttack, slum households lay straw on tin or asbestos roofs themselves; light paint was used outside slums. Ahmedabad's lime wash was a municipal pilot aimed at low-income homes.", "Straw shades the roof; lime wash reflects sunlight. Straw burns and rots; lime wash fades.", "Indoor temperature was measured under reflective paint in Ahmedabad's slums; the effect of straw was not measured."],
   test_first: "Compare indoor temperature, fire risk and upkeep for straw, lime wash and paint on the same kind of roof before choosing between them." },
];
