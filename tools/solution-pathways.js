// "Explore measures that work together" (Phase 5.25): editorial pathways that group solutions the library already
// publishes. A pathway is Common Shade's reading of how measures can sit side by side in one setting; it is never a new
// solution, never counted, and says plainly when no study has tested the measures together. Schools come first.
// Every id must be a published record (tools/check-solutions-scale.js fails otherwise, naming the id).
"use strict";
module.exports = {
 intro: "Some measures do more alongside others: a cooler roof makes a fan more useful, and a school plan decides when either is switched on. These pathways group solutions already in the library by what each one does in a setting. They are Common Shade's editorial reading, not new solutions, and they are not counted in the library.",
 untested: "Unless a measure's own page says otherwise, the studies behind each measure looked at it on its own. Combining measures has not been tested as a package in the sources read, and the effects of several measures are not added together here.",
 pathways: [
  { id: "schools", name: "Schools", lede: "Keeping classrooms cooler, keeping children safe in the hottest hours, and keeping learning going when heat closes a school.",
    layers: [
     { h: "Keep heat out of the building", why: "The roof and windows decide how much heat reaches a classroom before anything else is done.",
       ids: ["passive_cool_roof_coating", "passive_roof_bulk_insulation", "passive_fixed_window_overhangs"] },
     { h: "Shade and cool the grounds", why: "Children spend breaks, assemblies and the walk in outdoors; shade and planting change those hours.",
       ids: ["passive_schoolyard_greening", "passive_public_shade_structures"] },
     { h: "Move air in the classroom", why: "Air movement helps once less heat comes through the roof; ventilation also clears warm air after the day.",
       ids: ["active_bldc_ceiling_fan", "passive_cross_ventilation", "passive_night_flushing"] },
     { h: "Plan the school day around heat", why: "Timetables, water, monitoring and a clear escalation route decide how the building is used on the hottest days.",
       ids: ["nonphysical_school_heat_operations", "nonphysical_school_timetables", "system_indoor_heat_monitoring_action"] },
     { h: "Keep learning going", why: "When heat closes a school, learning continues only if materials and contact are arranged in advance.",
       ids: ["nonphysical_learning_continuity"] }
    ] }
 ]
};
