#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 1, second pass (the owner's choice, 28 November 2026): look harder for the conditions
// that let women, older people and slum households use a practice, and add states. Logged PMC (open access) and Europe PMC
// queries; appends one run to search-log.json. Leads only.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const P = require("../../living-knowledge/platforms.js"), LOG = path.join(__dirname, "search-log.json");
const HEAT = '(heat[tiab] OR heatwave[tiab] OR "heat wave"[tiab] OR "hot weather"[tiab] OR summer[tiab])';
const Q = [
 ["women", "women heat coping India", `${HEAT} AND (women[tiab] OR woman[tiab] OR female[tiab]) AND (coping[tiab] OR adaptation[tiab] OR practices[tiab] OR strategies[tiab]) AND India`],
 ["women", "pregnant women heat India qualitative", `${HEAT} AND (pregnant[tiab] OR pregnancy[tiab] OR antenatal[tiab]) AND (qualitative[tiab] OR interviews[tiab] OR "focus group"[tiab]) AND India`],
 ["women", "women workers heat India", `${HEAT} AND (women[tiab] OR female[tiab]) AND (workers[tiab] OR labourers[tiab] OR vendors[tiab] OR "brick"[tiab]) AND India`],
 ["older", "older people heat India", `${HEAT} AND (elderly[tiab] OR "older adults"[tiab] OR "older people"[tiab] OR aged[tiab]) AND (coping[tiab] OR adaptation[tiab] OR practices[tiab]) AND India`],
 ["slum", "slum heat India", `${HEAT} AND (slum[tiab] OR slums[tiab] OR "informal settlement"[tiab] OR "informal settlements"[tiab] OR "low-income"[tiab]) AND India`],
 ["slum", "housing heat low-income India", `${HEAT} AND (housing[tiab] OR roof[tiab] OR "tin"[tiab] OR "indoor temperature"[tiab]) AND (slum[tiab] OR "low-income"[tiab] OR "informal"[tiab]) AND India`],
 ["states", "Tamil Nadu heat women", `${HEAT} AND ("Tamil Nadu"[tiab] OR Chennai[tiab]) AND (women[tiab] OR coping[tiab] OR workers[tiab])`],
 ["states", "Kerala heat", `${HEAT} AND (Kerala[tiab]) AND (coping[tiab] OR workers[tiab] OR women[tiab] OR adaptation[tiab])`],
 ["states", "Bihar Uttar Pradesh heat", `${HEAT} AND (Bihar[tiab] OR "Uttar Pradesh"[tiab] OR Lucknow[tiab] OR Patna[tiab]) AND (coping[tiab] OR women[tiab] OR adaptation[tiab] OR workers[tiab])`],
 ["states", "Maharashtra Mumbai Nagpur heat", `${HEAT} AND (Maharashtra[tiab] OR Mumbai[tiab] OR Nagpur[tiab] OR Pune[tiab]) AND (coping[tiab] OR women[tiab] OR slum[tiab] OR workers[tiab])`],
 ["states", "Andhra Pradesh heat", `${HEAT} AND ("Andhra Pradesh"[tiab] OR Visakhapatnam[tiab] OR Vijayawada[tiab]) AND (coping[tiab] OR women[tiab] OR workers[tiab])`],
 ["states", "northeast heat", `${HEAT} AND (Assam[tiab] OR Tripura[tiab] OR Manipur[tiab] OR Meghalaya[tiab] OR Guwahati[tiab]) AND (coping[tiab] OR women[tiab] OR housing[tiab] OR workers[tiab])`],
 ["states", "Punjab Haryana heat", `${HEAT} AND (Punjab[tiab] OR Haryana[tiab] OR Chandigarh[tiab]) AND (coping[tiab] OR women[tiab] OR workers[tiab]) AND India`],
 ["states", "Madhya Pradesh Chhattisgarh Jharkhand heat", `${HEAT} AND ("Madhya Pradesh"[tiab] OR Chhattisgarh[tiab] OR Jharkhand[tiab]) AND (coping[tiab] OR women[tiab] OR workers[tiab] OR tribal[tiab])`],
 ["states", "brick kilns salt pans heat", `${HEAT} AND ("brick kiln"[tiab] OR "brick kilns"[tiab] OR "salt pan"[tiab] OR "salt pans"[tiab]) AND India`]
];
const log = JSON.parse(fs.readFileSync(LOG, "utf8"));
const run = { date: new Date().toISOString().slice(0, 10), source: "PMC (open access) and Frontiers: access and gap-state queries", queries: [] };
for (const [band, name, q] of Q) {
  const a = P.pmc(q, null, 25), b = P.frontiers(`heat ${name}`, null, 8);
  run.queries.push(Object.assign({ band, name }, a), Object.assign({ band, name }, b));
  console.log(String(a.hits).padStart(6), band, name);
}
log.runs.push(run); fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
