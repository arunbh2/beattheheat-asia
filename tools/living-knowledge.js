#!/usr/bin/env node
// Common Shade: Living Knowledge, the model. Loads the build-only records in data/living-knowledge/ (practices, claims,
// sources), attaches the source check (data/inbox/2026-11-living-knowledge/: verify-sources.yml), and decides what may be
// public: a claim is confirmed only when every term it rests on was found on its source; a practice is public only when it
// is marked published and every one of its claims is confirmed. Everything else is held back and listed, never shown,
// exported, indexed or put in llms-full.txt. Also validates references and computes the country × domain coverage ledger.
// Read by tools/build-living-knowledge.js, tools/check-living-knowledge.js and the text twin. No network.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), DIR = path.join(ROOT, "data", "living-knowledge"), INBOX = path.join(ROOT, "data", "inbox", "2026-11-living-knowledge");
const read = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d;
const norm = s => String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s+/g, " ");
const CORE = require("../living-knowledge/lk-core.js");

// countries searched in this edition (every query family named them by region) and the domains searched
const REGIONS = require("../data/site/coverage.json").regions;
const codes = id => REGIONS.find(r => r.id === id).countries.map(c => c.iso2), SOUTH = codes("south-asia"), SOUTHEAST = codes("southeast-asia");

let _m;
function load(opts = {}) {
  if (_m && !opts.fresh) return _m;
  const P = read(path.join(DIR, "practices.json"), { records: [] }).records, CL = read(path.join(DIR, "claims.json"), { records: [] }).records, S = read(path.join(DIR, "sources.json"), { records: [] }).records;
  const FAM = read(path.join(DIR, "families.json"), { records: [] }).records, LNK = read(path.join(DIR, "links.json"), { records: [] }).records;
  // one inbox per batch (several waves); each source is checked against its own batch's results
  const inbox = {}; const box = b => { if (!inbox[b]) { const d = path.join(ROOT, "data", "inbox", b); inbox[b] = { LC: read(path.join(d, "link-check.json"), {}), X: read(path.join(d, "_excerpts.json"), {}), staged: read(path.join(d, "sources.json"), []) }; } return inbox[b]; };
  const src = Object.fromEntries(S.map(s => [s.id, s]));
  const B = sid => box((src[sid] || {}).batch || "2026-11-living-knowledge");
  const urlOf = sid => { const r = B(sid).staged.find(x => x.id === `src-lk-${sid}`); return r ? r.url : null; };
  // a term is found when the checker marked it found on that url, or it is in the stored excerpt text
  const found = (sid, term) => { const u = urlOf(sid); if (!u) return false; const b = B(sid), t = (b.LC._terms || {})[u] || {}; if (t[term]) return true;
    const x = b.X[`src-lk-${sid}`] || {}; return norm([x.title || "", ...(x.around || []), x.opening || ""].join(" ")).includes(norm(term)); };
  const ran = sid => { const u = urlOf(sid); return !!u && B(sid).LC[u] !== undefined; };
  const status = sid => { const u = urlOf(sid); return u ? String(B(sid).LC[u] || "not checked") : "not staged"; };
  const checked = sid => (B(sid).X[`src-lk-${sid}`] || {}).checked || null;
  const claims = CL.map(c => { const missing = c.terms.filter(([s, t]) => !found(s, t)).map(([s, t]) => `${s}: "${t}"`), notRun = [...new Set(c.terms.map(t => t[0]))].filter(s => !ran(s));
    return Object.assign({}, c, { confirmed: !missing.length && !notRun.length, missing, not_run: notRun }); });
  const byClaim = Object.fromEntries(claims.map(c => [c.id, c]));
  const practices = P.map(p => { const cs = p.claims.map(id => byClaim[id]).filter(Boolean), held = cs.filter(c => !c.confirmed);
    const pub = p.status === "published" && cs.length > 0 && !held.length && cs.length === p.claims.length;
    const srcIds = [...new Set(cs.flatMap(c => c.sources))];
    return Object.assign({}, p, { public: pub, held_claims: held.map(c => ({ id: c.id, missing: c.missing, not_run: c.not_run })), claim_records: cs, source_ids: srcIds,
      evidence: CORE.evidenceOf(cs), checked: srcIds.map(checked).filter(Boolean).sort()[0] || null }); });
  const sources = S.map(s => Object.assign({}, s, { check_status: status(s.id), checked: checked(s.id) }));
  const pub = new Set(practices.filter(p => p.public).map(p => p.id));
  // a link shows only when both practices are public; a family lists only public instances
  const links = LNK.map(l => Object.assign({}, l, { public: pub.has(l.a) && pub.has(l.b) }));
  const families = FAM.map(f => Object.assign({}, f, { instances: practices.filter(p => p.family === f.id && p.public).map(p => p.id) }));
  _m = { practices, public: practices.filter(p => p.public), held: practices.filter(p => !p.public), claims, byClaim, sources, src: Object.fromEntries(sources.map(s => [s.id, s])), families, links, publicLinks: links.filter(l => l.public), SOUTH, SOUTHEAST };
  return _m;
}

// the ledger: every country searched, every domain; documented (two or more public practices), preliminary (one),
// searched with no eligible evidence located (none). "None located" never means the practice does not exist.
function coverage() {
  const m = load(), rows = [];
  for (const [code, region] of REGIONS.flatMap(r => r.countries.map(c => [c.iso2, r.name]))) {
    const cells = {};
    for (const d of Object.keys(CORE.DOMAIN)) {
      const n = m.public.filter(p => p.domain === d && p.places.some(pl => pl.country === code)).length;
      cells[d] = n >= 2 ? "documented" : n === 1 ? "preliminary" : "searched-none";
    }
    rows.push({ code, region, cells, total: m.public.filter(p => p.places.some(pl => pl.country === code)).length });
  }
  return rows;
}

// sub-national coverage: for each country, the areas (state, province, division) with public practices, by domain
function areaCoverage(code) {
  const m = load(), out = {};
  m.public.forEach(p => p.places.filter(pl => pl.country === code).forEach(pl => { const a = (pl.area || "Area not stated").replace(/ \(.*\)$/, ""); (out[a] = out[a] || {})[p.domain] = ((out[a] || {})[p.domain] || 0) + 1; }));
  return out;
}
// the conditions page: every access entry on a public practice, under each condition its source names (CORE.CONDITION
// order), with the entries that name none kept apart. Only confirmed claims, since a public practice has no other kind.
function conditions(P) {
  const m = load(), tax = (() => { try { return require("./equity-taxonomy.js").T; } catch (e) { return null; } })();
  const taxLabel = id => { const v = tax && (tax.provisions || []).find(x => x.id === id); return v ? v.label : id; };
  const all = []; (P || m.public).forEach(p => (p.access || []).forEach(x => { const c = m.byClaim[x.claim] || {};
    all.push(Object.assign({}, x, { practice: p.id, claimText: c.text || x.claim, status: c.status, places: [...new Set(p.places.map(pl => CORE.COUNTRY[pl.country]))].join(", "), needs: x.needs || [] })); }));
  const list = Object.entries(CORE.CONDITION).map(([id, v]) => ({ id, label: v.label, tax: v.tax, taxLabel: v.tax ? taxLabel(v.tax) : null, entries: all.filter(x => x.needs.includes(id)) })).filter(c => c.entries.length);
  // a condition named in one place so far (the owner left it to judgement, November 2026): listed on coverage/ as a lead,
  // never as a heading or in the table, until a second source in another place names it
  const emerging = [...new Set(all.filter(x => x.emerging).map(x => x.emerging))].map(label => { const es = all.filter(x => x.emerging === label);
    return { label, entries: es, sources: [...new Set(es.flatMap(x => (m.byClaim[x.claim] || {}).sources || []))], places: [...new Set(es.map(x => x.places))] }; });
  return { list, named: all.filter(x => x.needs.length), unnamed: all.filter(x => !x.needs.length && !x.emerging), emerging, all };
}
// refuses broken references and unknown labels
function validate() {
  const m = load(), bad = [], ids = new Set();
  m.practices.forEach(p => {
    if (ids.has(p.id)) bad.push(`duplicate practice ${p.id}`); ids.add(p.id);
    if (!/^[a-z0-9-]+$/.test(p.id)) bad.push(`${p.id}: id must be lowercase letters, digits and hyphens`);
    ["title", "summary", "description", "mechanism", "domain", "category", "category_basis"].forEach(k => { if (!p[k]) bad.push(`${p.id}: ${k} missing`); });
    if (!CORE.DOMAIN[p.domain]) bad.push(`${p.id}: domain ${p.domain}`);
    if (!CORE.CATEGORY[p.category]) bad.push(`${p.id}: category ${p.category}`);
    (p.climates || []).forEach(c => { if (!CORE.CLIMATE[c]) bad.push(`${p.id}: climate ${c}`); });
    (p.places || []).forEach(pl => { if (!CORE.COUNTRY[pl.country]) bad.push(`${p.id}: country ${pl.country}`); if (/\d+\s+[A-Za-z]+ (street|road)|No\.? \d/i.test(pl.place)) bad.push(`${p.id}: a place looks like a household address`); });
    if (p.category === "indigenous" && !/identif/i.test(p.category_basis)) bad.push(`${p.id}: Indigenous only where a source identifies the knowledge holders`);
    p.claims.forEach(cid => { if (!m.byClaim[cid]) bad.push(`${p.id}: claim ${cid} missing`); });
    const SOL = new Set(read(path.join(ROOT, "research", "2026-10", "passive_solutions.json"), { passive_solutions: [] }).passive_solutions.map(x => x.id));
    (p.links.solutions || []).forEach(s => { if (!SOL.has(s)) bad.push(`${p.id}: solution ${s} not in the solutions library`); });
  });
  const FAMS = new Set(m.families.map(f => f.id));
  m.practices.forEach(p => { if (!FAMS.has(p.family)) bad.push(`${p.id}: family ${p.family} missing`); if (!["Asia", "Elsewhere"].includes(p.region)) bad.push(`${p.id}: region ${p.region}`);
    (p.heat_type || []).forEach(h => { if (!CORE.HEAT_TYPE[h]) bad.push(`${p.id}: heat type ${h}`); });
    (p.local_names || []).forEach(n => { if (!n.language || !n.translation_status) bad.push(`${p.id}: local name ${n.name} needs a language and translation status`); });
    (p.places || []).forEach(pl => { if (pl.koppen && !pl.koppen_source) bad.push(`${p.id}: Köppen class without its source`); });
    ((p.review || {}).entries || []).forEach(e => { if (!CORE.REVIEW[e.type]) bad.push(`${p.id}: review type ${e.type}`); });
    (p.access || []).forEach(x => { if (!CORE.ACCESS[x.group] || !CORE.EFFECT[x.effect] || !x.text) bad.push(`${p.id}: access entry ${x.group}/${x.effect}`); if (!p.claims.includes(x.claim)) bad.push(`${p.id}: access entry cites ${x.claim}, not one of its claims`); (x.needs || []).forEach(n => { if (!CORE.CONDITION[n]) bad.push(`${p.id}: access entry names condition ${n}`); }); if (x.emerging && (x.needs || []).length) bad.push(`${p.id}: an access entry is either emerging or under a condition, not both`); }); });
  m.links.forEach(l => { const pa = m.practices.find(p => p.id === l.a), pb = m.practices.find(p => p.id === l.b);
    if (!pa || !pb) bad.push(`${l.id}: practice missing`); if (!(l.matches || []).length || !(l.differs || []).length) bad.push(`${l.id}: matches and differs needed`);
    if (!CORE.LINK[l.kind]) bad.push(`${l.id}: kind ${l.kind}`); if (l.kind === "documented-transfer" && !(l.sources || []).length) bad.push(`${l.id}: a documented transfer needs a source`); });
  m.claims.forEach(c => {
    if (!CORE.STATUS[c.status]) bad.push(`${c.id}: status ${c.status}`);
    c.sources.forEach(s => { if (!m.src[s]) bad.push(`${c.id}: source ${s} missing`); });
    if (c.quant && (!c.quant.unit || !c.quant.comparator || !c.quant.setting)) bad.push(`${c.id}: a number needs its unit, comparator and setting`);
    if (!c.locator) bad.push(`${c.id}: no locator`);
  });
  return bad;
}
module.exports = { load, coverage, areaCoverage, conditions, validate, SOUTH, SOUTHEAST, ROOT, DIR, INBOX };
