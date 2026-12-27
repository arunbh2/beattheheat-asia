#!/usr/bin/env node
// Common Shade: the study importer behind /ingest-study (.claude/commands/ingest-study.md).
//   node tools/ingest-study/ingest.js <file.pdf>            start, or carry on, the study in that file
//   node tools/ingest-study/ingest.js --resume <hash8>      carry on from the first unfinished step
//   options: --only identify,refs,reconcile,lookup,forward   --refresh lookup,unresolved,forward   --max-forward N
// Working files stay private, outside the checkout: $INGEST_STATE, or ../<repo>.phase61-62-state/ingest/<hash8>/.
// Steps: identify (file hash, DOI, publication record, corrections) · refs (list, markers, audit) · reconcile
// (existing staged records and their checks, reused) · lookup (only references with no passed check) · forward
// (works citing this one, paged, logged). Each step writes state.json when it ends; a finished step is skipped on a
// rerun, and lookups are cached by reference, so a rerun changes nothing. A metadata match is never evidence: a
// reference counts as confirmed only through verify-sources.yml, as everywhere else on the site.
"use strict";
const ORIGIN = require("../site-origin.js");
const fs = require("fs"), path = require("path"), crypto = require("crypto"), cp = require("child_process");
const C = require("./core.js");
const ROOT = path.join(__dirname, "..", "..");
const args = process.argv.slice(2), flag = f => { const i = args.indexOf(f); return i < 0 ? null : args[i + 1]; };
const BASE = process.env.INGEST_STATE || path.join(ROOT + ".phase61-62-state", "ingest");
const UA = "CommonShadeStudyImport/1.0 (+" + ORIGIN.SITE + "/for-ai/)";   // a named client, no person's details
const STEPS = ["identify", "refs", "reconcile", "lookup", "forward"];
const only = (flag("--only") || "").split(",").filter(Boolean), refresh = (flag("--refresh") || "").split(",").filter(Boolean);
const maxForward = Number(flag("--max-forward") || 10000);

let file = args.find((a, i) => !a.startsWith("--") && !(i && args[i - 1].startsWith("--"))), h8 = flag("--resume");
if (!file && !h8) { console.error("usage: node tools/ingest-study/ingest.js <file.pdf> | --resume <hash8>"); process.exit(2); }
let sha = "";
if (file) { sha = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex"); h8 = sha.slice(0, 8); }
const DIR = path.join(BASE, h8); fs.mkdirSync(DIR, { recursive: true });
const SF = path.join(DIR, "state.json");
const st = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, "utf8")) : { hash: sha, steps: {}, log: [] };
if (file) { const dest = path.join(DIR, "source.pdf"); if (!fs.existsSync(dest)) fs.copyFileSync(file, dest); }
const PDF = path.join(DIR, "source.pdf");
if (!fs.existsSync(PDF)) { console.error(`no source.pdf in ${DIR}: run with the file first`); process.exit(2); }
const save = () => fs.writeFileSync(SF, JSON.stringify(st, null, 1) + "\n");
const today = () => new Date().toISOString().slice(0, 10);
const log = (step, o) => st.log.push(Object.assign({ step, on: today() }, o));
const writeJson = (n, o) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(o, null, 1) + "\n");
const readJson = (n, d) => { const f = path.join(DIR, n); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// fetch JSON with backoff on 429 and 5xx; null after the last try, and the caller logs it as not answered
async function getJson(url, tries = 4) {
  let last = 0;
  for (let i = 0; i < tries; i++) {
    try {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 30000);
      const r = await fetch(url, { signal: ctl.signal, headers: { "User-Agent": UA, Accept: "application/json" } });
      clearTimeout(t); last = r.status;
      if (r.ok) return { json: await r.json(), status: r.status };
      if (r.status !== 429 && r.status < 500) return { json: null, status: r.status };
    } catch (e) { last = "error"; }
    await sleep(1500 * 2 ** i);
  }
  return { json: null, status: last };
}
const EPMC = "https://www.ebi.ac.uk/europepmc/webservices/rest";
const OA = "https://api.openalex.org";
const doiIn = u => { const m = String(u || "").match(/10\.\d{4,9}\/[^\s"<>?#]+/i); return m ? decodeURIComponent(m[0]).replace(/[).]+$/, "").toLowerCase() : ""; };

async function identify() {
  const info = cp.spawnSync("pdfinfo", [PDF], { encoding: "utf8" }).stdout || "";
  const text = cp.spawnSync("python3", ["-I", path.join(__dirname, "columns.py"), PDF], { encoding: "utf8", maxBuffer: 1 << 27 }).stdout || "";
  if (!text.trim()) throw new Error("no text layer: run OCR first (ocrmypdf), then import the OCR copy");
  fs.writeFileSync(path.join(DIR, "text.txt"), text);
  const doi = doiIn(info) || C.doiOf(text.slice(0, 6000));
  const o = { hash: sha || st.hash, doi, title: (info.match(/^Title:\s*(.+)$/m) || [])[1] || "" };
  if (doi) {
    const w = await getJson(`${OA}/works/doi:${encodeURIComponent(doi).replace(/%2F/g, "/")}`);
    log("identify", { provider: "OpenAlex", query: `works/doi:${doi}`, status: w.status });
    if (w.json) Object.assign(o, { openalex: w.json.id.replace(/.*\//, ""), title: w.json.title || o.title, year: w.json.publication_year, type: w.json.type, date: w.json.publication_date, venue: (w.json.primary_location && w.json.primary_location.source || {}).display_name || "", authors: (w.json.authorships || []).length, retracted: !!w.json.is_retracted, cited_by: w.json.cited_by_count, open_access: w.json.open_access, licence: (w.json.primary_location || {}).license || "not stated" });
    const e = await getJson(`${EPMC}/search?query=DOI:%22${encodeURIComponent(doi)}%22&resultType=core&format=json`);
    log("identify", { provider: "Europe PMC", query: `DOI:"${doi}"`, status: e.status });
    const r = e.json && ((e.json.resultList || {}).result || [])[0];
    if (r) Object.assign(o, { pmid: r.pmid || "", epmc: `${r.source}/${r.id}`, comments: ((r.commentCorrectionList || {}).commentCorrection || []).map(c => ({ type: c.type, ref: c.reference || "", id: c.id || "" })), pubtypes: (r.pubTypeList || {}).pubType || [] });
  }
  writeJson("identity.json", o); st.identity = o;
}

function refsStep() {
  const t = fs.readFileSync(path.join(DIR, "text.txt"), "utf8"), r = C.refs(t), m = C.markers(t, r.audit.last);
  const out = r.refs.map(x => Object.assign({}, x, { occurrences: (m.at[x.n] || []).map(o => ({ marker: o.marker, context: o.context })) }));
  writeJson("refs.json", { audit: Object.assign({}, r.audit, { marker_occurrences: m.occurrences, without_marker: m.missing, unmatched_markers: m.unmatched }), refs: out });
  st.refs = { count: r.audit.count, occurrences: m.occurrences, without_marker: m.missing.length, unmatched: m.unmatched.length, duplicates: r.audit.duplicates.length };
}

function reconcileStep() {
  const G = require(path.join(ROOT, "tools", "source-gate.js"));
  const idx = G.all().filter(s => s.title).map(s => ({ id: s.id, title: s.title, year: Number(s.year) || null, url: s.url || "", doi: doiIn(s.url), ok: s.ok, opened: s.opened }));
  const R = readJson("refs.json", { refs: [] }).refs, out = [];
  for (const r of R) {
    const m = C.reconcile(r, idx), recs = m.ids.map(id => idx.find(s => s.id === id));
    const best = recs.find(s => s.ok) || recs.find(s => s.opened) || recs[0];
    out.push({ n: r.n, how: m.how, ids: m.ids, conflict: !!m.conflict, ambiguous: !!m.ambiguous, status: !best ? "new" : best.ok ? "relevant passage checked" : best.opened ? "opened, terms not found" : best.url ? "inaccessible" : "unresolved", use: best ? best.id : "" });
  }
  writeJson("reconcile.json", out);
  const c = {}; out.forEach(o => { c[o.status] = (c[o.status] || 0) + 1; }); st.reconcile = Object.assign(c, { ambiguous: out.filter(o => o.ambiguous).length });
}

// only references with no passed check are looked up; each answer is cached by reference number and hash of its text
async function lookupStep() {
  const R = readJson("refs.json", { refs: [] }).refs, rec = readJson("reconcile.json", []), cache = refresh.includes("lookup") ? {} : readJson("lookup.json", {});
  let done = 0; const queue = R.slice();
  const one = async r => {
    const k = rec.find(x => x.n === r.n) || {}; if (k.status === "relevant passage checked") return;
    const ck = `${r.n}:${crypto.createHash("sha1").update(r.cite).digest("hex").slice(0, 8)}`; if (cache[ck] && !(refresh.includes("unresolved") && /^(unresolved|not answered)$/.test(cache[ck].state))) return;
    const q = r.title.replace(/(\p{L})- (?=\p{Ll})/gu, "$1-").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(w => w.length > 3).slice(0, 9).join(" ")   /* short words match nothing in the title index */, hits = [];
    // the title as a phrase first; then its longer words, each required
    const phrase = r.title.replace(/(\p{L})- (?=\p{Ll})/gu, "$1-").replace(/["()]/g, " ").slice(0, 160).replace(/\s\S*$/, m => r.title.length > 160 ? "" : m);
    const ask = x => getJson(`${EPMC}/search?query=${encodeURIComponent(x)}&resultType=core&pageSize=8&format=json`);
    let e = await ask(`TITLE:"${phrase.trim()}"`);
    if (e.json && !(e.json.resultList || { result: [] }).result.length) e = await ask(`TITLE:(${q.split(" ").join(" AND ")})`);
    for (const x of (e.json && (e.json.resultList || {}).result) || []) if (C.same(x.title, r.title) || C.key(r.cite).includes(C.key(x.title)) && C.key(x.title).length > 24) hits.push({ via: "Europe PMC", title: x.title, year: x.pubYear, doi: (x.doi || "").toLowerCase(), pmcid: x.pmcid || "", oa: x.isOpenAccess === "Y", corrections: ((x.commentCorrectionList || {}).commentCorrection || []).filter(c => /correct|erratum|retract|concern/i.test(c.type)).map(c => `${c.type}: ${c.reference || c.id}`) });
    const a = await getJson(`${OA}/works?search=${encodeURIComponent(r.title.slice(0, 180))}&per-page=5&select=id,title,publication_year,doi,is_retracted,open_access,type`);
    for (const x of (a.json && a.json.results) || []) if (x.title && (C.same(x.title, r.title) || C.key(r.cite).includes(C.key(x.title)) && C.key(x.title).length > 24)) hits.push({ via: "OpenAlex", title: x.title, year: x.publication_year, doi: doiIn(x.doi), retracted: !!x.is_retracted, oa: !!(x.open_access || {}).is_oa, oa_url: (x.open_access || {}).oa_url || "" });
    const near = hits.filter(h => !r.year || !h.year || Math.abs(Number(h.year) - r.year) <= 1), dois = [...new Set(near.map(h => h.doi).filter(Boolean))];
    cache[ck] = { n: r.n, on: today(), statuses: { "Europe PMC": e.status, OpenAlex: a.status }, state: dois.length > 1 ? "ambiguous" : dois.length === 1 ? "metadata only" : near.length ? "metadata only, no identifier" : (e.json || a.json) ? "unresolved" : "not answered", doi: dois.length === 1 ? dois[0] : "", hits: near };
    log("lookup", { ref: r.n, provider: "Europe PMC, OpenAlex", status: `${e.status}, ${a.status}`, state: cache[ck].state });
    if (++done % 10 === 0) { writeJson("lookup.json", cache); save(); }
    await sleep(150);
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await one(queue.shift()); }));   // four at a time, politely
  writeJson("lookup.json", cache);
  const c = {}; Object.values(cache).forEach(x => { c[x.state] = (c[x.state] || 0) + 1; }); st.lookup = c;
}

// works citing the study: OpenAlex by cursor, then Europe PMC by page, merged by DOI, then title
async function forwardStep() {
  const id = st.identity || readJson("identity.json", {}), prev = refresh.includes("forward") ? { works: [] } : readJson("forward.json", { works: [] });
  // one work, one row: by DOI, then by title, since one index may print no DOI
  const by = new Map(), titles = new Map();
  const add = w => {
    const t = C.key(w.title), o = (w.doi && by.get(w.doi)) || (t && titles.get(t));
    if (o && (!w.doi || !o.doi || o.doi === w.doi)) { o.via = [...new Set([].concat(o.via, w.via))]; if (!o.doi && w.doi) { o.doi = w.doi; by.set(w.doi, o); } if (!o.abstract && w.abstract) o.abstract = w.abstract; return; }
    if (!w.doi && !t) return;
    by.set(w.doi || t, w); if (t && !titles.has(t)) titles.set(t, w);
  };
  prev.works.forEach(add);
  const cover = [];
  if (id.openalex) {
    // by page number: cursor paging needs a key, page numbers reach the first 10,000 without one
    let page = 1, n = 0, total = null, st2 = 200;
    while (n < maxForward && page <= 100) {
      const r = await getJson(`${OA}/works?filter=cites:${id.openalex}&per-page=100&page=${page}&select=id,doi,title,publication_year,publication_date,type,is_retracted,cited_by_count,authorships,abstract_inverted_index,primary_location`);
      st2 = r.status; if (!r.json) break;
      total = r.json.meta.count;
      for (const x of r.json.results) {
        const abs = x.abstract_inverted_index ? Object.entries(x.abstract_inverted_index).flatMap(([w, ps]) => ps.map(p => [p, w])).sort((a, b) => a[0] - b[0]).map(p => p[1]).join(" ") : "";
        add({ doi: doiIn(x.doi), title: x.title || "", year: x.publication_year, date: x.publication_date, type: x.type, venue: ((x.primary_location || {}).source || {}).display_name || "", cited_by: x.cited_by_count, retracted: !!x.is_retracted, countries: [...new Set((x.authorships || []).flatMap(a => a.countries || []))], abstract: abs, via: ["OpenAlex"] }); n++;
      }
      if (!r.json.results.length || n >= total) break; page++; await sleep(120);
    }
    cover.push({ provider: "OpenAlex", query: `cites:${id.openalex}`, total, read: n, status: st2, complete: total !== null && n >= total });
  }
  if (id.epmc) {
    let page = 1, total = null, n = 0, st2 = 200;
    while (page <= 40) {
      const r = await getJson(`${EPMC}/${id.epmc}/citations?page=${page}&pageSize=100&format=json`); st2 = r.status; if (!r.json) break;
      total = r.json.hitCount; const L = (r.json.citationList || {}).citation || []; if (!L.length) break;
      for (const x of L) { add({ doi: "", title: x.title || "", year: x.pubYear, type: x.citationType || "", venue: x.journalAbbreviation || "", abstract: "", via: ["Europe PMC"], epmc: `${x.source}/${x.id}` }); n++; }
      if (n >= total) break; page++; await sleep(200);
    }
    cover.push({ provider: "Europe PMC", query: `${id.epmc}/citations`, total, read: n, status: st2, complete: total !== null && n >= total });
  }
  cover.forEach(c => log("forward", c));
  const works = [...new Set(by.values())].map(w => Object.assign(w, { screen: screen(w) }));
  writeJson("forward.json", { on: today(), coverage: cover, works });
  const c = {}; works.forEach(w => { c[w.screen] = (c[w.screen] || 0) + 1; }); st.forward = Object.assign({ unique: works.length, coverage: cover.map(x => `${x.provider} ${x.read} of ${x.total}`) }, c);
}
// a first sort for close reading, never a finding: "region" names a covered country or its cities, "heat" is about heat and health
const REGION = /\b(india|indian|bangladesh|pakistan|nepal|sri lanka|south asia|southeast asia|thailand|vietnam|indonesia|philippines|singapore|malaysia|cambodia|myanmar|laos|delhi|mumbai|ahmedabad|kolkata|dhaka|karachi|kathmandu|colombo|bangkok|jakarta|manila|hanoi|tropical)\b/i;
const HEAT = /\b(heat|heatwaves?|hot weather|temperatures?|thermal|wet.?bulb|wbgt|hyperthermia)\b/i;
const HARM = /\b(health|mortality|death|morbidity|workers?|labou?r|pregnan|kidney|physiolog|tolerance|survivab|stress|illness)\b/i;
function screen(w) { const t = `${w.title} ${w.abstract || ""}`; if (!HEAT.test(t) || !HARM.test(t)) return "context"; return REGION.test(t) ? "region" : /physiolog|survivab|limit|threshold|wet.?bulb|tolerance|systematic review|meta-analysis|multi-?country/i.test(t) ? "method" : "heat"; }

(async () => {
  const run = { identify, refs: async () => refsStep(), reconcile: async () => reconcileStep(), lookup: lookupStep, forward: forwardStep };
  for (const s of STEPS) {
    if (only.length && !only.includes(s)) continue;
    if (st.steps[s] && !refresh.includes(s) && !only.includes(s)) { console.log(`${s}: done ${st.steps[s]}, kept`); continue; }
    await run[s](); st.steps[s] = today(); save();
    console.log(`${s}: ${JSON.stringify(s === "identify" ? st.identity : st[s])}`.slice(0, 1200));
  }
  save();
  console.log(`state: ${DIR}\nresume: node tools/ingest-study/ingest.js --resume ${h8}`);
})().catch(e => { save(); console.error(`stopped: ${e.message}\nresume: node tools/ingest-study/ingest.js --resume ${h8}`); process.exit(1); });
