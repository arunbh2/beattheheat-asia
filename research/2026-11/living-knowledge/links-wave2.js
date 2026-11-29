// Common Shade, Living Knowledge Wave 2 (Bangladesh, Pakistan, Nepal and Sri Lanka): links between the new records and
// earlier ones. Each is Common Shade's comparison of the two records' own fields and sources; none documents a practice
// moving between places.
"use strict";
module.exports = [
 { id: "ln-chakaria-treesshade", kind: "analogue", a: "homestead-shade-chakaria", b: "trees-shade", family: "shared-shade",
   matches: ["Both keep sun off homes and outdoor resting places with trees that households or villages already have."],
   differs: ["Chakaria's homes are tin-roofed and coastal, and indoor heat was measured lower with shade; the earlier record rests on reports and observation in Rajasthan, West Bengal and Cambodia.", "In humid coastal Bangladesh, shade also raised indoor humidity; the drier places in the earlier record do not report this."],
   test_first: "Measure indoor heat index, not only temperature, under shaded and unshaded roofs, since shade can add humidity in coastal homes." },
 { id: "ln-rickshaw-sitewater", kind: "analogue", a: "rickshaw-wet-towels", b: "site-water-shade", family: "rest-breaks",
   matches: ["Both describe workers cooling themselves with water, head cover and shade during outdoor work, with little support from an employer."],
   differs: ["Chattogram's rickshaw pullers are self-employed and paid by the trip; the Gandhinagar workers were on one construction site with a rest room.", "Both rest on what workers report; neither measured the effect of these practices."],
   test_first: "Ask what a worker loses for each pause, before assuming shade or water points will be used." },
 { id: "ln-faisalabad-sleepingcool", kind: "analogue", a: "faisalabad-rooftop-nights", b: "sleeping-cool", family: "cool-sleeping",
   matches: ["Both move sleep out of hot rooms on summer nights, to rooftops, lawns, floors or outdoors."],
   differs: ["Faisalabad's low-income communities describe rooftops and lawns in a dry, hot city; the Indian records include a humid coastal city and a resettlement colony.", "Neither source reports who in the household can sleep outside, or the effect on sleep."],
   test_first: "Ask who sleeps outside and who stays in, and why, before treating outdoor sleeping as available to everyone." },
 { id: "ln-karachidrinks-plandrinks", kind: "analogue", a: "karachi-lemonade-lassi", b: "plan-homemade-drinks", family: "seasonal-food",
   matches: ["Both name lassi and lemon drinks for hot weather."],
   differs: ["In Karachi, residents of a squatter settlement describe the drinks themselves; in India, state and city plans recommend them.", "Karachi's residents also said plain water is enough when it is available, and water came only with electricity."],
   test_first: "Check whether households have safe water and electricity to make these drinks before repeating the advice." },
 { id: "ln-terai-worktiming", kind: "analogue", a: "terai-farm-hours", b: "work-timing", family: "shifting-time",
   matches: ["Both move outdoor work to early morning and evening on hot days."],
   differs: ["Terai farm households set their own hours and hire labourers; the earlier record includes employed and informal workers whose hours others set.", "Both rest on reports; neither measured heat exposure."],
   test_first: "Find out whether hired workers' hours change along with the owners' before counting shifted hours as protection for everyone." },
 { id: "ln-colombo-jaffna", kind: "contrast", a: "colombo-lightwells-privacy", b: "jaffna-courtyard", family: "courtyards-air-wells",
   matches: ["Both rely on an opening through the middle of a home to let warm air leave and light in."],
   differs: ["Jaffna's courtyard houses are vernacular and private; Colombo's light wells sit in a 14-storey resettlement block whose windows face shared corridors.", "In Colombo, privacy needs keep windows shut, so the openings work only when residents can leave them open."],
   test_first: "Check whether openings face private or shared space, and whether residents keep them open, before relying on light wells for cooling." },
 { id: "ln-drywater-workbottles", kind: "analogue", a: "lk-dryzone-water", b: "work-water-bottles", family: "keeping-hydrated",
   matches: ["Both find women drinking less than they need during hot work, and point to conditions beyond the water itself."],
   differs: ["In Tamil Nadu's salt pans, the sources link women's low intake to missing toilets; in Sri Lanka's dry zone the source does not say why women drank less, and cost and travel time limited safer water.", "The Sri Lankan studies sit within debated research on kidney disease."],
   test_first: "Ask women workers directly what stops them drinking at work: toilets, time, cost or distance to safe water." }
];
