// Common Shade, Living Knowledge v2: fields added to the first edition's 25 records in Phase 0, kept apart so records.js
// stays as reviewed. New records from later waves write these fields inline (inline values win). assemble.js merges them.
//   family: one family id (families.js)
//   heat_type: dry | humid | coastal-humid | hot-nights | compound, from the source's own description of the setting
//   region: Asia | Elsewhere
//   areas: one per place, in order: the state, province, division or district the source names (null where none)
//   coastal: only where a source says the place is coastal (none in the first edition)
//   access: who can use it, as the sources show (group, effect, claim, text); each entry cites one of the record's claims
//   names: per local name, translation_status where it differs from "from the source"
"use strict";
const R = "Rajasthan (Thar Desert)";
module.exports = {
 "loose-cotton-clothing": { family: "light-clothing", heat_type: ["dry", "humid"], region: "Asia", areas: ["Rajasthan", null] },
 "rajasthani-garments": { family: "light-clothing", heat_type: ["dry"], region: "Asia", areas: ["Rajasthan"] },
 "kutcha-roofs": { family: "earth-lime-thatch", heat_type: ["dry"], region: "Asia", areas: [R] },
 "lime-coating": { family: "earth-lime-thatch", heat_type: ["dry"], region: "Asia", areas: [R, "Rajasthan"] },
 "wet-screens": { family: "evaporative-cooling", heat_type: ["dry"], region: "Asia", areas: [R] },
 "cooking-timing": { family: "shifting-time", heat_type: ["dry"], region: "Asia", areas: [R], access: [{ group: "women", effect: "limited", claim: "c-cook-who", needs: ["household"], text: "WHO notes that where women do most indoor cooking in hot weather, kitchen heat falls mainly on them." }, { group: "women", effect: "limited", claim: "c-cook-madhesh", needs: ["household"], text: "In Madhesh Province, Nepal, women spend about four hours a day at biomass stoves, and few Dalit households in the Terai use clean cooking fuels, as the article reports." }] },
 "courtyards-lanes": { family: "courtyards-air-wells", heat_type: ["dry"], region: "Asia", areas: [R] },
 "air-well-terrace": { family: "courtyards-air-wells", heat_type: ["humid"], region: "Asia", areas: [null] },
 "double-height-mud-house": { family: "earth-lime-thatch", heat_type: ["humid"], region: "Asia", areas: ["Dhaka Division"] },
 "stilt-house": { family: "raised-houses", heat_type: ["humid"], region: "Asia", areas: ["Central Sulawesi"], names: { "rumah panggung": "general term, not from the source" } },
 "simalungun-house": { family: "raised-houses", heat_type: ["humid"], region: "Asia", areas: ["North Sumatra"] },
 "jaffna-courtyard": { family: "courtyards-air-wells", heat_type: ["dry"], region: "Asia", areas: ["Northern Province"] },
 "matka": { family: "evaporative-cooling", heat_type: ["dry"], region: "Asia", areas: [R] },
 "wet-jute-bottle": { family: "evaporative-cooling", heat_type: ["dry"], region: "Asia", areas: [R] },
 "public-water": { family: "shared-water", heat_type: ["dry", "humid"], region: "Asia", areas: [R, "West Bengal"] },
 "summer-foods": { family: "seasonal-food", heat_type: ["dry"], region: "Asia", areas: [R] },
 "home-remedies": { family: "home-remedies", heat_type: ["dry"], region: "Asia", areas: [R] },
 "work-timing": { family: "shifting-time", heat_type: ["dry", "humid"], region: "Asia", areas: [R, null, null], access: [{ group: "workers", effect: "limited", claim: "c-work-wages", needs: ["income"], text: "Daily-wage workers described lost wages when heat kept them from work, so shifting hours costs them income." }, { group: "older", effect: "limited", claim: "c-work-dhaka", needs: ["income"], text: "Older informal workers in Dhaka shift their schedules, but the source found this largely insufficient given their economic constraints." }] },
 "rest-breaks": { family: "rest-breaks", heat_type: ["humid"], region: "Asia", areas: [null], access: [{ group: "workers", effect: "uses", claim: "c-breaks-bd", text: "Construction workers in Bangladesh were more likely than welders to report taking more regular breaks." }, { group: "workers", effect: "limited", claim: "c-breaks-welding", needs: ["rest"], text: "Welding work tied to fixed stations, equipment and safety gear leaves fewer chances to rest than building-site work, as the authors describe." }] },
 "village-alert-group": { family: "local-warning", heat_type: ["dry"], region: "Asia", areas: [R] },
 "trees-shade": { family: "shared-shade", heat_type: ["dry", "humid"], region: "Asia", areas: [R, "West Bengal", "Siem Reap"] },
 "street-shade": { family: "shared-shade", heat_type: ["humid"], region: "Asia", areas: ["Singapore"] },
 "infant-feeding-heat": { family: "infant-feeding", heat_type: ["dry", "humid"], region: "Asia", areas: [null] },
 "livestock-sheds": { family: "animal-shelter", heat_type: ["dry"], region: "Asia", areas: [R, null] },
 "livestock-pot-water": { family: "evaporative-cooling", heat_type: ["dry"], region: "Asia", areas: [null] }
};
