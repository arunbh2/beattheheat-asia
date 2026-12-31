#!/usr/bin/env node
/* Common Shade: headlines about heat or El Niño that name a covered city, one file per city (feeds/cities/<id>.json).
   Run by .github/workflows/heat-news.yml after tools/fetch-news.js, every six hours. Sources, merged:
     1. the site's own heat news feed and its archive (feeds/news.json, feeds/archive.json), matched by city name;
     2. the GDELT Project's DOC 2.0 API (open data), asked once per run for one group of cities in turn, in any
        language GDELT reads: titles come back as published, in English or the city's own language, never translated.
   A headline is kept only when its title names the city (by name, older name or name in its own script, from
   tools/city-names.js) and speaks of heat or El Niño; headlines framed around politics or conflict are left out, as on
   /news/. Each file keeps about two weeks, at most MAX headlines, and names its sources. A file is written
   only when its headlines change, so the job commits nothing on a quiet run. If GDELT fails, the last
   headlines stay. Plain fetch, no key, no package.   node tools/fetch-city-news.js [--dry-run] */
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "feeds", "cities");
const { names } = require("./city-names.js");
const UA = "CommonShade-city-news/1.0 (+" + ORIGIN.SITE + "/news/)";
const KEEP_DAYS = 14, MAX = 12, GROUPS = 5;

// heat or El Niño, in English and in the covered cities' languages (words the main newspapers use in headlines)
const HEAT = new RegExp([
  "heat ?waves?", "extreme heat", "heat ?stroke", "heat stress", "heat index", "heat illness", "heat-related", "heat action plan", "hottest", "scorching", "sweltering", "mercury (rises|soars|touches|crosses|climbs)",
  "el ni[nñ]o", "\\b(record|severe|intense|soaring|searing|blistering|extreme) (heat|temperatures?)\\b", "\\bheat (alert|warning|deaths?|wave)\\b",
  "लू", "गर्मी", "हीटवेव", "उष्णतेची लाट", "उष्माघात", "उष्णता", "अल नीनो", "अल निनो", "एल निनो",
  "তাপপ্রবাহ", "দাবদাহ", "এল নিনো", "வெப்ப அலை", "எல் நினோ", "వడగాల్పులు", "ఎల్ నినో", "ಬಿಸಿಗಾಳಿ", "ଗ୍ରୀଷ୍ମ", "ગરમી", "હીટવેવ",
  "तातो हावा", "คลื่นความร้อน", "อากาศร้อน", "เอลนีโญ", "nắng nóng", "El Nino", "gelombang panas", "cuaca panas", "suhu panas", "matinding init", "alinsangan", "កម្តៅ", "උණුසුම",
].join("|"), "i");
const AVOID = /\b(election|elections|campaign|slams?|slammed|blames?|blamed|opposition|protests?|riots?|war|terror\w*|scandal|corrupt\w*|attacks?)\b/i;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// a Latin-script name must stand as a word; a name in another script is matched as written
const mentions = (title, ns) => ns.some(n => /^[\x00-\x7FÀ-ɏḀ-ỿ .]+$/.test(n) ? new RegExp(`(^|[^\\p{L}])${esc(n)}($|[^\\p{L}])`, "iu").test(title) : title.includes(n));
const keepable = (title, ns) => !!title && mentions(title, ns) && HEAT.test(title) && !AVOID.test(title);
const gdeltDate = s => { const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(s || ""); return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z` : null; };
const clean = s => String(s || "").replace(/\s+/g, " ").trim();
const key = u => String(u || "").toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[#?].*$/, "").replace(/\/$/, "");

function cities() { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", "LIVE_CITIES.json"), "utf8")); }
// which group of cities GDELT is asked about on this run (by the six-hour slot, so each group comes round in turn)
const groupOf = (list, now) => { const slot = Math.floor(now / (6 * 3600e3)) % GROUPS; return list.filter((c, i) => i % GROUPS === slot); };
function gdeltQuery(group) {
  const ns = group.flatMap(c => [c.name, ...(require("./city-names.js").ALIASES[c.id] || [])]).filter(n => !n.includes("-"));
  return `("heatwave" OR "heat wave" OR "extreme heat" OR "heatstroke" OR "heat stress" OR "El Nino") (${ns.map(n => n.includes(" ") ? `"${n}"` : n).join(" OR ")})`;
}
async function gdelt(group) {
  const url = "https://api.gdeltproject.org/api/v2/doc/doc?" + new URLSearchParams({ query: gdeltQuery(group), mode: "ArtList", maxrecords: "100", timespan: "14d", format: "json", sort: "DateDesc" });
  const r = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(25000) });
  const text = await r.text(); if (!r.ok) throw new Error(`HTTP ${r.status}`);
  let j; try { j = JSON.parse(text); } catch (e) { throw new Error("GDELT did not reply with data"); }
  return (j.articles || []).map(a => ({ title: clean(a.title), url: a.url, domain: a.domain || "", date: gdeltDate(a.seendate), lang: a.language || "", via: "GDELT" }));
}
function fromFeed() {
  const read = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "feeds", f), "utf8")).items || []; } catch (e) { return []; } };
  const arc = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "feeds", f), "utf8")).news || []; } catch (e) { return []; } };
  return [...read("news.json"), ...arc("archive.json")].map(x => ({ title: clean(x.title), url: x.url, domain: x.domain || "", date: x.date, lang: "English", via: x.via || "Common Shade's heat news feed" }));
}
// merge new headlines into a city's last file: keep two weeks, newest first, one per address, at most MAX
function merge(prev, found, c, now) {
  const ns = names(c), cut = now - KEEP_DAYS * 864e5, seen = new Set(), items = [];
  for (const x of [...found, ...(prev.items || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)))) {
    const k = key(x.url), t = Date.parse(x.date);
    if (!x.url || seen.has(k) || !Number.isFinite(t) || t < cut || t > now + 864e5 || !keepable(x.title, ns)) continue;
    seen.add(k); items.push({ title: x.title, url: x.url, domain: x.domain, date: x.date, lang: x.lang || "", via: x.via });
    if (items.length >= MAX) break;
  }
  return items;
}

async function run({ now = Date.now(), dry = false, gdeltFn = gdelt } = {}) {
  const list = cities(), group = groupOf(list, now), feed = fromFeed();
  let g = [], gStatus = "not asked this run";
  try { g = await gdeltFn(group); gStatus = `ok (${group.map(c => c.name).join(", ")})`; } catch (e) { gStatus = `failed: ${e.message}`; }
  const changed = [];
  for (const c of list) {
    const f = path.join(OUT, `${c.id}.json`);
    let prev = {}; try { prev = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { /* first run */ }
    const asked = group.some(x => x.id === c.id);
    const items = merge(prev, [...feed, ...(asked ? g : [])], c, now);
    const sources = { feed: "Common Shade's heat news feed and archive, matched by city name", gdelt: "The GDELT Project's DOC 2.0 API, asked about a group of cities in turn" };
    const rec = { id: c.id, name: c.name, country: c.country, names: names(c), keepDays: KEEP_DAYS, updated: new Date(now).toISOString(), sources, items };
    // a quiet run changes nothing: the file is written only when its headlines change (each source's outcome is in the job log)
    const same = Array.isArray(prev.items) && JSON.stringify(prev.items) === JSON.stringify(items);
    if (same) continue;
    changed.push(c.id);
    if (!dry) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(f, JSON.stringify(rec, null, 1) + "\n"); }
  }
  return { changed, gdelt: gStatus, group: group.map(c => c.id) };
}

module.exports = { HEAT, AVOID, mentions, keepable, merge, groupOf, gdeltQuery, run, KEEP_DAYS, MAX };
if (require.main === module) run({ dry: process.argv.includes("--dry-run") }).then(r => console.log(`city news: ${r.changed.length} files changed; GDELT ${r.gdelt}`)).catch(e => { console.error(e); process.exit(1); });
