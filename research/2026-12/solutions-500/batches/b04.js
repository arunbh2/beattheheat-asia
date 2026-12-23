// sx500 batch 4: drought-response options read for "Will it work here?" (Release B, December 2026). Decisions only.
// The evidence is batch 2026-12-will-it-work (research/2026-12/will-it-work/claims.js). None of the new options has a
// source showing that it lowers heat or protects people from it, so none becomes a heat solution. Where a record already
// holds the same kind of measure, checked findings now stand beside it (BESIDE in tools/will-it-work-text.js).
"use strict";
const D = (n, cand, decision, reason, into) => Object.assign({ run: `7A.5-${String(n).padStart(2, "0")}`, cand, decision, reason, sources: [] }, into ? { into } : {});
module.exports = {
  batch: "b04", date: "2026-12-23", note: "Drought-response options screened against the library: findings set beside five records, no new heat solution.",
  sources: [], records: [],
  decisions: [
    D(1, "Repairing an existing village tank", "rejected", "A water-storage measure with no checked heat outcome. It is a full path on Will it work here?, with an audit that points the other way."),
    D(2, "Community fodder bank", "rejected", "A drought and livelihood measure. No source read tests it against heat. A full path on Will it work here?"),
    D(3, "Women-led food processing", "rejected", "An income measure. No source read ties it to protection from heat. A full path on Will it work here?"),
    D(4, "Solar pump for irrigation", "enriched", "Same mechanism as solar pumping with storage. Findings from Nepal, Gujarat, Haryana and Rajasthan now stand beside the record.", "system_water_power_resilience"),
    D(5, "Upkeep by users, with fees and a named repairer", "enriched", "Same mechanism. A study of water points, an official audit and a follow-up of groundwater groups now stand beside the record.", "nonphysical_community_maintenance"),
    D(6, "Straw or leaves over the soil", "enriched", "Already in the library. The review of trials, and the trade-off with animal feed, now stand beside the record.", "passive_organic_soil_mulch"),
    D(7, "Crop and weather insurance claims in Marathwada", "enriched", "The claim process bears on any insurance record. Interview findings now stand beside it.", "nonphysical_parametric_heat_insurance"),
    D(8, "Shared cold storage run by producer groups", "enriched", "The store is in the library. Findings on support after training and on selling through a group now stand beside it.", "active_solar_community_cold_room"),
    D(9, "Changing the crop or sowing again when rain is late", "rejected", "Drought contingency with no heat outcome in the sources read. Kept as a question on Will it work here?"),
    D(10, "Community seed bank", "rejected", "The case studies read concern seed access, not heat."),
    D(11, "Public works in a drought year", "rejected", "The study read measures children's weight, not heat, and work outdoors can add exposure."),
    D(12, "Forest produce sales and rights", "rejected", "A livelihood and rights question. The sources read do not speak of heat."),
    D(13, "Schooling, rations and care for families who move for work", "pending", "Evidence is thin and not about heat. It would need a study of services followed across a season."),
    D(14, "Animal health visits in the hottest month", "pending", "A heat link is plausible, but no source read measures one. The library already holds shade for animals.")
  ]
};
