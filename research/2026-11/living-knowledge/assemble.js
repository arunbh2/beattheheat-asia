#!/usr/bin/env node
// Common Shade, Living Knowledge: writes data/living-knowledge/practices.json, claims.json, sources.json, families.json and
// links.json from the hand-written records.js, sources.js, families.js, links.js and (for the first edition's records)
// practice-meta.js. Checks every reference first: a claim's source exists and its terms are staged for that source, ids are
// unique, every practice has one family, every link joins two practices and says what matches and differs, a Köppen class
// carries its source. Run after editing any of those files, then stage.js.   node research/2026-11/living-knowledge/assemble.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), OUT = path.join(ROOT, "data", "living-knowledge");
const CORE = require("../../../living-knowledge/lk-core.js");
const S = require("./sources.js"), R = require("./records.js"), F = require("./families.js"), L = require("./links.js"), META = require("./practice-meta.js");
// later waves add their own files here (records-<wave>.js, sources-<wave>.js, links-<wave>.js), each exporting an array
const extra = kind => fs.readdirSync(__dirname).filter(f => new RegExp(`^${kind}-[a-z0-9-]+\\.js$`).test(f) && f !== "practice-meta.js").flatMap(f => require(path.join(__dirname, f)));
const SRC = [...S, ...extra("sources")], REC = [...R, ...extra("records")], LNK = [...L, ...extra("links")];
const DEFAULT_BATCH = "2026-11-living-knowledge", bad = [];
const src = Object.fromEntries(SRC.map(s => [s.id, s])), fam = Object.fromEntries(F.map(f => [f.id, f])), ids = new Set();
const uniq = id => { if (ids.has(id)) bad.push(`duplicate id ${id}`); ids.add(id); };
SRC.forEach(s => uniq("src-" + s.id)); F.forEach(f => uniq("fam-" + f.id));
const HEAT = ["dry", "humid", "coastal-humid", "hot-nights", "compound"];
const claims = [];
const practices = REC.map(p0 => {
 const meta = META[p0.id] || {}, p = Object.assign({}, p0);
 uniq(p.id);
 p.family = p0.family || meta.family; p.heat_type = p0.heat_type || meta.heat_type || []; p.region = p0.region || meta.region || "Asia";
 if (!fam[p.family]) bad.push(`${p.id}: family ${p.family} not in families.js`);
 p.heat_type.forEach(h => { if (!HEAT.includes(h)) bad.push(`${p.id}: heat type ${h}`); });
 if (!["Asia", "Elsewhere"].includes(p.region)) bad.push(`${p.id}: region ${p.region}`);
 p.places = p0.places.map((pl, i) => Object.assign({}, pl, { area: pl.area !== undefined ? pl.area : ((meta.areas || [])[i] ?? null), coastal: pl.coastal !== undefined ? pl.coastal : null }));
 p.places.forEach(pl => { if (pl.koppen && !pl.koppen_source) bad.push(`${p.id}: Köppen class ${pl.koppen} needs koppen_source`); });
 // who can use it, as the sources show: each entry names a group and an effect and cites one of this practice's claims
 p.access = p0.access || meta.access || [];
 p.access.forEach(x => { if (!CORE.ACCESS[x.group]) bad.push(`${p.id}: access group ${x.group}`); if (!CORE.EFFECT[x.effect]) bad.push(`${p.id}: access effect ${x.effect}`);
  (x.needs || []).forEach(n => { if (!CORE.CONDITION[n]) bad.push(`${p.id}: access condition ${n}`); });
  if (x.emerging !== undefined && (!x.emerging || (x.needs || []).length || Object.values(CORE.CONDITION).some(c => c.label === x.emerging))) bad.push(`${p.id}: an emerging condition needs its own label and no established condition`);
  if (!x.text) bad.push(`${p.id}: access entry needs its text`); if (!(p0.claims || []).some(c => c.id === x.claim)) bad.push(`${p.id}: access entry cites ${x.claim}, not one of its claims`); });
 p.local_names = (p0.local_names || []).map(n => Object.assign({ script: "Latin script (romanised)", translation_status: (meta.names || {})[n.name] || "from the source" }, n));
 p.local_names.forEach(n => { if (!n.language) bad.push(`${p.id}: local name ${n.name} has no language`); });
 (p0.claims || []).forEach(cl => { uniq(cl.id);
  cl.terms.forEach(([sid, t]) => { if (!src[sid]) bad.push(`${cl.id}: source ${sid} not found`); else if (!(src[sid].expect || []).includes(t)) bad.push(`${cl.id}: term "${t}" not staged for ${sid}`); });
  claims.push(Object.assign({ practice: p.id, sources: [...new Set(cl.terms.map(t => t[0]))] }, cl)); });
 const review = p0.review || { by: "Common Shade editor (AI-assisted draft, reviewed against sources)", substantive: "2026-11-28", community: "Not reviewed by the communities described", expert: "Not reviewed by an external expert" };
 review.entries = review.entries || [{ type: "editorial", date: review.substantive, by: review.by, scope: "Every claim read against its source; AI-assisted draft. Not a second coder, community or expert review." }];
 return Object.assign(p, { claims: (p0.claims || []).map(c => c.id), status: p0.status || "published", review,
  rights: p0.rights || { summary: "Written in Common Shade's own words, with citation; no text, images or designs reproduced from sources.", reuse: "Common Shade's summary: CC BY 4.0. Underlying sources keep their own licences (see each source).", sensitive: false, contributions: "No community contributions in this edition." } });
});
const pids = new Set(practices.map(p => p.id));
const links = LNK.map(l => { uniq(l.id);
 if (!["documented-transfer", "analogue", "contrast"].includes(l.kind)) bad.push(`${l.id}: kind ${l.kind}`);
 [l.a, l.b].forEach(x => { if (!pids.has(x)) bad.push(`${l.id}: practice ${x} not found`); });
 if (!(l.matches || []).length || !(l.differs || []).length) bad.push(`${l.id}: a link names what matches and what differs`);
 if (l.kind === "documented-transfer" && !(l.sources || []).length) bad.push(`${l.id}: a documented transfer needs the source that documents it`);
 (l.sources || []).forEach(s => { if (!src[s]) bad.push(`${l.id}: source ${s} not found`); });
 const pa = practices.find(p => p.id === l.a), pb = practices.find(p => p.id === l.b);
 if (pa && pb && l.family && (pa.family !== l.family || pb.family !== l.family)) bad.push(`${l.id}: both practices belong to family ${l.family}`);
 return Object.assign({ basis: l.kind === "documented-transfer" ? "A source documents the transfer." : "Common Shade's comparison of the two records' own fields and sources." }, l); });
if (bad.length) { console.error("assemble refused:\n  " + bad.join("\n  ")); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const w = (f, about, records) => fs.writeFileSync(path.join(OUT, f), JSON.stringify({ about, records }, null, 1) + "\n");
w("practices.json", "Living Knowledge practice records (build-only). Written from research/2026-11/living-knowledge/records*.js and practice-meta.js by assemble.js; edit there. A practice is shown only when every claim it rests on passed the source check (tools/living-knowledge.js).", practices);
w("claims.json", "Living Knowledge claims: each says what kind of statement it is (status), what it is about (outcome) and the exact words in a source it rests on (terms).", claims);
w("sources.json", "Living Knowledge sources and studies: one record per underlying study; other hosted copies listed under copies. batch names the verification inbox.", SRC.map(s => Object.assign({}, s, { batch: s.batch || DEFAULT_BATCH })));
w("families.json", "Living Knowledge practice families: shared ideas whose local instances are practice records. A family carries no evidence of its own.", F);
w("links.json", "Living Knowledge links between places: two practice records, what matches, what differs, and what to test first. Analogues and contrasts are Common Shade's comparisons; documented transfers rest on a source.", links);
console.log(`assembled ${practices.length} practices, ${claims.length} claims, ${SRC.length} sources, ${F.length} families, ${links.length} links`);
