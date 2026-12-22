// Common Shade: what a kind of evidence about heat and health can support, and the readings it cannot (Phase 6.3C).
// Every line read from the health sources (phase "c" in research/2026-12/phase-63/claims.js) names its `basis` and what it
// `says`; tools/check-heat-health.js fails when a line says more than its basis supports.
//   refuse({ basis, says, place, for })  null when supported, else the reason in words
//   total(a, b)        refuses to add figures of different kinds, or figures from different studies
//   independent(list)  how many separate studies a list of records holds (several reports of one study count once)
"use strict";
const CAN = {
  "satellite-surface": ["surface-temperature"], forecast: ["forecast"], station: ["outdoor-observation"], alert: ["alert-issued"],
  guidance: ["recommendation"], "foreign-guidance": ["recommendation"], law: ["requirement", "recommendation"],
  plan: ["planned"], trigger: ["protocol-triggered"], delivery: ["delivered"], "air-temperature": ["cooler-air"],
  headcount: ["people-seen"], modelled: ["modelled-estimate"], reported: ["reported-count"],
  evaluation: ["association"], trial: ["measured-outcome", "association"], review: ["what-was-studied"],
};
const WHY = {
  "satellite-surface": "a satellite reads the surface it can see, not the air or a room people are in",
  forecast: "a forecast is neither a station's observation nor a health alert", station: "a station reads the air at the station", alert: "an alert was issued; who acted on it is another question",
  guidance: "guidance recommends; only a law or rule requires", "foreign-guidance": "guidance written for another region recommends there; a local instruction needs a local authority", law: "a rule says what is required, not what happened",
  plan: "an approved plan is not a record of action", trigger: "a protocol was triggered; receipt and avoided harm need their own records", delivery: "delivery is not an outcome",
  "air-temperature": "cooler air was measured, not better health", headcount: "a count of people at one moment is not waiting time or unique people",
  modelled: "a model's estimate is not a count", reported: "reported deaths depend on what was recorded", evaluation: "a comparison shows a link, with other reasons still open", trial: "a trial shows what it measured, where it measured it", review: "a review shows what has been studied",
};
function refuse(c) {
  if (!CAN[c.basis]) return `no kind of evidence named "${c.basis}"`;
  if (!CAN[c.basis].includes(c.says)) return WHY[c.basis];
  if (c.for && c.place && c.for !== c.place && ["foreign-guidance", "guidance", "law"].includes(c.basis) && c.threshold) return "a threshold set for one place is not an instruction in another";
  return null;
}
function total(a, b) {
  if (a.basis !== b.basis) return "figures of different kinds are not added together";
  return a.study === b.study ? "two reports of one study are one figure" : "estimates from different studies are not added together";
}
const independent = list => new Set(list.map(x => x.study)).size;
module.exports = { CAN, WHY, refuse, total, independent };
