#!/usr/bin/env node
// Wave 3 helper: before staging, refuse a source that repeats one already in an earlier batch (by DOI, PMC id or title)
// and list practice ids or titles that repeat earlier records. A study already staged is cited by its existing id.
"use strict";
const D = "../../living-knowledge/";
const earlier = ["sources.js", "sources-wave1-india.js", "sources-wave2.js"].flatMap(f => require(D + f));
const recs = ["records.js", "records-wave1-india.js", "records-wave2.js"].flatMap(f => require(D + f));
const mine = require(D + "sources-wave3.js"), myRecs = (() => { try { return require(D + "records-wave3.js"); } catch (e) { return []; } })();
const key = s => [s.doi && s.doi.toLowerCase(), s.pmcid, s.title.toLowerCase()].filter(Boolean);
const seen = new Map(); earlier.forEach(s => key(s).forEach(k => seen.set(k, s.id)));
let bad = 0;
mine.forEach(s => key(s).forEach(k => { if (seen.has(k)) { bad++; console.log(`DUPLICATE SOURCE ${s.id} = ${seen.get(k)} (${k})`); } }));
const ids = new Set(recs.map(r => r.id)), titles = new Set(recs.map(r => r.title.toLowerCase()));
myRecs.forEach(r => { if (ids.has(r.id) || titles.has(r.title.toLowerCase())) { bad++; console.log(`DUPLICATE PRACTICE ${r.id}`); } });
console.log(`${mine.length} wave 3 sources and ${myRecs.length} practices checked against ${earlier.length} sources and ${recs.length} practices: ${bad ? bad + " repeats" : "no repeats"}`);
process.exit(bad ? 1 : 0);
